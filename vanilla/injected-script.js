/**
 * Injected Script - Runs in X.com's page context
 * 
 * This script intercepts X.com's network requests to detect when replies are sent.
 * It runs in the actual page context (not isolated like content scripts), allowing
 * it to intercept XMLHttpRequest and fetch calls made by X.com.
 */

(function() {
  'use strict';

  // ============================================================
  // HELPER FUNCTIONS
  // ============================================================

  /**
   * Check if we're currently viewing a specific tweet (reply context)
   * @returns {boolean} True if URL contains /status/
   */
  function isReplyContext() {
    return window.location.pathname.includes('/status/');
  }

  /**
   * Notify the content script that a reply was sent
   * Dispatches a custom event that the content script listens for
   */
  function notifyReply() {
    window.dispatchEvent(new CustomEvent('REPLY_COUNTER_REPLY_SENT', {
      detail: { timestamp: Date.now() }
    }));
  }


  // ============================================================
  // XMLHTTPREQUEST INTERCEPTION (PRIMARY - X.com uses this)
  // ============================================================

  const originalXHROpen = XMLHttpRequest.prototype.open;
  const originalXHRSend = XMLHttpRequest.prototype.send;

  // Override open() to capture the URL
  XMLHttpRequest.prototype.open = function(method, url, ...rest) {
    this._replyCounterUrl = url;
    return originalXHROpen.apply(this, [method, url, ...rest]);
  };

  // Override send() to detect CreateTweet requests
  XMLHttpRequest.prototype.send = function(body) {
    if (this._replyCounterUrl && this._replyCounterUrl.includes('/CreateTweet')) {
      let isReply = false;

      // Method 1: Check if we're on a /status/ page (most reliable)
      if (isReplyContext()) {
        isReply = true;
      } 
      // Method 2: Parse request body for reply indicators (backup)
      else if (body) {
        try {
          const parsedBody = typeof body === 'string' ? JSON.parse(body) : body;
          if (parsedBody.variables) {
            const vars = parsedBody.variables;
            if (vars.reply || vars.in_reply_to_status_id || vars.reply_to_status_id) {
              isReply = true;
            }
          }
        } catch (e) {
          // Ignore parse errors
        }
      }

      // Only count successful replies
      if (isReply) {
        const originalOnReadyStateChange = this.onreadystatechange;

        this.onreadystatechange = function() {
          if (this.readyState === 4) {
            if (this.status >= 200 && this.status < 300) {
              notifyReply();
            }
          }

          if (originalOnReadyStateChange) {
            originalOnReadyStateChange.apply(this, arguments);
          }
        };
      }
    }

    return originalXHRSend.apply(this, [body]);
  };


  // ============================================================
  // FETCH INTERCEPTION (BACKUP - X.com doesn't use this for tweets)
  // ============================================================

  const originalFetch = window.fetch;

  window.fetch = async function(...args) {
    const [url, options] = args;

    if (typeof url === 'string' && url.includes('/CreateTweet')) {
      let isReply = false;

      // Method 1: Check URL context
      if (isReplyContext()) {
        isReply = true;
      } 
      // Method 2: Check request body
      else if (options && options.body) {
        try {
          const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body;
          if (body.variables) {
            const vars = body.variables;
            if (vars.reply || vars.in_reply_to_status_id || vars.reply_to_status_id) {
              isReply = true;
            }
          }
        } catch (e) {
          // Ignore parse errors
        }
      }

      try {
        const response = await originalFetch.apply(this, args);

        if (isReply && response.ok) {
          notifyReply();
        }

        return response;
      } catch (error) {
        throw error;
      }
    }

    return originalFetch.apply(this, args);
  };

})();

(function() {
  'use strict';

  function isReplyContext() {
    return window.location.pathname.includes('/status/');
  }

  function notifyReply() {
    window.dispatchEvent(new CustomEvent('REPLY_COUNTER_REPLY_SENT', {
      detail: { timestamp: Date.now() }
    }));
  }

  // XMLHttpRequest interception
  const originalXHROpen = XMLHttpRequest.prototype.open;
  const originalXHRSend = XMLHttpRequest.prototype.send;

  XMLHttpRequest.prototype.open = function(method, url, ...rest) {
    this._replyCounterUrl = url;
    return originalXHROpen.apply(this, [method, url, ...rest]);
  };

  XMLHttpRequest.prototype.send = function(body) {
    if (this._replyCounterUrl && this._replyCounterUrl.includes('/CreateTweet')) {
      let isReply = false;

      if (isReplyContext()) {
        isReply = true;
      } else if (body) {
        try {
          const parsedBody = typeof body === 'string' ? JSON.parse(body) : body;
          if (parsedBody.variables) {
            const vars = parsedBody.variables;
            if (vars.reply || vars.in_reply_to_status_id || vars.reply_to_status_id) {
              isReply = true;
            }
          }
        } catch (e) {}
      }

      if (isReply) {
        const originalOnReadyStateChange = this.onreadystatechange;

        this.onreadystatechange = function() {
          if (this.readyState === 4 && this.status >= 200 && this.status < 300) {
            notifyReply();
          }

          if (originalOnReadyStateChange) {
            originalOnReadyStateChange.apply(this, arguments);
          }
        };
      }
    }

    return originalXHRSend.apply(this, [body]);
  };

  // Fetch interception (backup)
  const originalFetch = window.fetch;

  window.fetch = async function(...args) {
    const [url, options] = args;

    if (typeof url === 'string' && url.includes('/CreateTweet')) {
      let isReply = false;

      if (isReplyContext()) {
        isReply = true;
      } else if (options && options.body) {
        try {
          const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body;
          if (body.variables) {
            const vars = body.variables;
            if (vars.reply || vars.in_reply_to_status_id || vars.reply_to_status_id) {
              isReply = true;
            }
          }
        } catch (e) {}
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

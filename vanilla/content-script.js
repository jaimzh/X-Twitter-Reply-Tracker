/**
 * Content Script - Bridge between page and extension
 * 
 * Runs in an isolated context, separate from the page's JavaScript.
 * Injects the page-context script and relays messages to the background script.
 */

'use strict';

// ============================================================
// SCRIPT INJECTION
// ============================================================

/**
 * Inject our script into the page context
 * This allows the script to intercept X.com's network requests
 */
function injectScript() {
  const script = document.createElement('script');
  script.src = chrome.runtime.getURL('injected-script.js');
  script.onload = function() {
    this.remove(); // Clean up after injection
  };
  (document.head || document.documentElement).appendChild(script);
}


// ============================================================
// EVENT LISTENER
// ============================================================

/**
 * Listen for reply events from the injected script
 * Relay them to the background script via Chrome messaging API
 */
window.addEventListener('REPLY_COUNTER_REPLY_SENT', (event) => {
  chrome.runtime.sendMessage({ type: 'REPLY_SENT' }, (response) => {
    if (chrome.runtime.lastError) {
      console.error('[ReplyCounter] Error:', chrome.runtime.lastError);
    }
  });
});


// ============================================================
// INITIALIZATION
// ============================================================

// Inject when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectScript);
} else {
  injectScript();
}

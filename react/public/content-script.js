'use strict';

function injectScript() {
  const script = document.createElement('script');
  script.src = chrome.runtime.getURL('injected-script.js');
  script.onload = function() {
    this.remove();
  };
  (document.head || document.documentElement).appendChild(script);
}

window.addEventListener('REPLY_COUNTER_REPLY_SENT', (event) => {
  chrome.runtime.sendMessage({ type: 'REPLY_SENT' }, (response) => {
    if (chrome.runtime.lastError) {
      console.error('[ReplyCounter] Error:', chrome.runtime.lastError);
    }
  });
});

// Inject when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectScript);
} else {
  injectScript();
}

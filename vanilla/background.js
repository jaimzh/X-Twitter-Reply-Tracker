/**
 * Background Service Worker
 * 
 * Manages reply counting and storage.
 * Listens for messages from content scripts and updates daily counts.
 */

'use strict';

// ============================================================
// CONFIGURATION
// ============================================================

const DAILY_TARGET = 100;


// ============================================================
// HELPER FUNCTIONS
// ============================================================

/**
 * Get today's date as a key for storage
 * @returns {string} Date in YYYY-MM-DD format
 */
function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Increment today's reply count
 * Reads from storage, increments, and saves back
 */
function incrementTodayCount() {
  const today = getTodayKey();

  chrome.storage.sync.get(['daily'], (data) => {
    const daily = data.daily || {};
    const oldCount = daily[today] || 0;
    daily[today] = oldCount + 1;

    chrome.storage.sync.set({ daily });
  });
}


// ============================================================
// MESSAGE LISTENER
// ============================================================

/**
 * Listen for REPLY_SENT messages from content scripts
 * Increment the count when a reply is detected
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'REPLY_SENT') {
    incrementTodayCount();
    sendResponse({ success: true });
  }
  return true; // Keep message channel open for async response
});
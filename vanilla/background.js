'use strict';

const DAILY_TARGET = 100;

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function incrementTodayCount() {
  const today = getTodayKey();

  chrome.storage.sync.get(['daily'], (data) => {
    const daily = data.daily || {};
    const oldCount = daily[today] || 0;
    daily[today] = oldCount + 1;

    chrome.storage.sync.set({ daily });
  });
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'REPLY_SENT') {
    incrementTodayCount();
    sendResponse({ success: true });
  }
  return true;
});
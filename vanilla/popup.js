/**
 * Popup Script
 * 
 * Displays today's reply count and daily target.
 * Reads from chrome.storage and updates the UI.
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
 * Format a date string for display
 * @param {string} dateStr - Date in YYYY-MM-DD format
 * @returns {string} Formatted date string
 */
function formatDateForDisplay(dateStr) {
  const [year, month, day] = dateStr.split('-');
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}


// ============================================================
// UI UPDATE
// ============================================================

/**
 * Update the popup UI with today's count
 */
document.addEventListener('DOMContentLoaded', () => {
  const countEl = document.getElementById('count');
  const targetEl = document.getElementById('target');
  const dateEl = document.getElementById('date');

  const todayKey = getTodayKey();

  chrome.storage.sync.get(['daily'], (data) => {
    const daily = data.daily || {};
    const todayCount = daily[todayKey] || 0;

    countEl.textContent = `${todayCount} / ${DAILY_TARGET}`;
    targetEl.textContent = `Daily target: ${DAILY_TARGET} replies`;
    dateEl.textContent = `Date: ${formatDateForDisplay(todayKey)}`;
  });
});

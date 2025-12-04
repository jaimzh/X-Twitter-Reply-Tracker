'use strict';

const DAILY_TARGET = 100;

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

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

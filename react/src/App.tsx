import { useState, useEffect } from 'react'
import './App.css'

const DAILY_TARGET = 100;

interface DailyData {
  [date: string]: number;
}

function App() {
  const [todayCount, setTodayCount] = useState(0);
  const [todayKey, setTodayKey] = useState('');

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    setTodayKey(today);

    chrome.storage.sync.get(['daily'], (data) => {
      const daily = (data.daily as DailyData) || {};
      const count = daily[today] || 0;
      setTodayCount(count);
    });

    // Listen for storage changes
    const handleStorageChange = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes.daily) {
        const daily = (changes.daily.newValue as DailyData) || {};
        const count = daily[today] || 0;
        setTodayCount(count);
      }
    };

    chrome.storage.onChanged.addListener(handleStorageChange);

    return () => {
      chrome.storage.onChanged.removeListener(handleStorageChange);
    };
  }, []);

  const formatDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-');
    const date = new Date(Number(year), Number(month) - 1, Number(day));
    return date.toLocaleDateString(undefined, {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const percentage = Math.min((todayCount / DAILY_TARGET) * 100, 100);

  return (
    <div className="container">
      <h1>Reply Counter</h1>
      
      <div className="count-display">
        <div className="count">{todayCount}</div>
        <div className="target">/ {DAILY_TARGET}</div>
      </div>

      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${percentage}%` }}></div>
      </div>

      <div className="info">
        <p className="date">{formatDate(todayKey)}</p>
        <p className="status">
          {todayCount >= DAILY_TARGET 
            ? '🎉 Goal achieved!' 
            : `${DAILY_TARGET - todayCount} more to go`}
        </p>
      </div>
    </div>
  )
}

export default App


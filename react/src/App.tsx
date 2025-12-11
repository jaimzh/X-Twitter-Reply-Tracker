import { useState, useEffect } from "react";
import { RotateCcw } from "lucide-react";
import Header from "./components/Header";
import StatusMessage from "./components/StatusMessage";
import BottomStatusBar from "./components/BottomStatusBar";

const DAILY_TARGET = 100;

interface DailyData {
  [date: string]: number;
}

function App() {
  const [todayCount, setTodayCount] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  // Linear Progress Calculations
  const percentage = Math.min(100, Math.max(0, (todayCount / DAILY_TARGET) * 100));

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);

    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.sync) {
      // Initial Load
      chrome.storage.sync.get(["daily"], (data) => {
        const daily = (data.daily as DailyData) || {};
        const count = daily[today] || 0;
        setTodayCount(count);
      });

      // Listen for Changes
      const handleStorageChange = (changes: {
        [key: string]: chrome.storage.StorageChange;
      }) => {
        if (changes.daily) {
          const daily = (changes.daily.newValue as DailyData) || {};
          const count = daily[today] || 0;

          if (count !== todayCount) {
            setIsAnimating(true);
            setTimeout(() => setIsAnimating(false), 300);
          }

          setTodayCount(count);
        }
      };

      chrome.storage.onChanged.addListener(handleStorageChange);

      return () => {
        chrome.storage.onChanged.removeListener(handleStorageChange);
      };
    }
  }, [todayCount]);

  const handleReset = () => {
    const today = new Date().toISOString().slice(0, 10);
    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.get(["daily"], (data) => {
        const daily = (data.daily as DailyData) || {};
        daily[today] = 0;
        chrome.storage.sync.set({ daily });
        setTodayCount(0);
      });
    } else {
      setTodayCount(0);
    }
  };

  return (
    <div className="tracker-card">
      {/* Background Ambient Glow */}
      <div className="ambient-glow" />

      {/* Header */}
      <Header />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center justify-center relative z-10 px-8 gap-8">
        
        {/* Count Display */}
        <div className={`count-display ${isAnimating ? "scale-110" : "scale-100"}`}>
          <div className="flex items-baseline gap-2">
            <span className="count-text">
              {todayCount}
            </span>
            <span className="target-text">
              / {DAILY_TARGET}
            </span>
          </div>
        </div>

        {/* Linear Progress Bar */}
        <div className="w-full space-y-2">
          <div className="progress-track">
            <div 
              className="progress-fill"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-zinc-500 px-1">
            <span>0</span>
            {/* <span>{percentage.toFixed(0)}%</span> */}
            <span>{DAILY_TARGET}</span>
          </div>
        </div>

        {/* Status Message */}
        <StatusMessage todayCount={todayCount} DAILY_TARGET={DAILY_TARGET} />

        {/* Reset Button */}
        <button
          onClick={handleReset}
          className="reset-btn"
        >
          <RotateCcw size={16} />
          Reset Counter
        </button>

      </main>

      {/* Bottom Status Bar */}
      <BottomStatusBar />
    </div>
  );
}

export default App;

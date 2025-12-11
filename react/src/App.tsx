import { useState, useEffect } from "react";
import { Flame, RefreshCw } from "lucide-react";
import Card from "./components/Card";
import Header from "./components/Header";
import CircleTracker from "./components/CircleTracker";
import StatusMessage from "./components/StatusMessage";
import BottomStatusBar from "./components/BottomStatusBar";

const DAILY_TARGET = 100;

interface DailyData {
  [date: string]: number;
}

function App() {
  const [todayCount, setTodayCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeUntilReset, setTimeUntilReset] = useState("");
  const [isAnimating, setIsAnimating] = useState(false);

  // Progress Ring Calculations
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(100, Math.max(0, (todayCount / DAILY_TARGET) * 100));
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const calculateStreak = (daily: DailyData, today: string) => {
    let currentStreak = 0;
    
    // Check yesterday backwards
    let tempDate = new Date(today);
    tempDate.setDate(tempDate.getDate() - 1);
    
    while (true) {
      const dStr = tempDate.toISOString().slice(0, 10);
      if (daily[dStr] && daily[dStr] > 0) {
        currentStreak++;
        tempDate.setDate(tempDate.getDate() - 1);
      } else {
        break;
      }
    }
    
    // Add today if active
    if (daily[today] && daily[today] > 0) {
      currentStreak++;
    }
    
    setStreak(currentStreak);
  };

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);

    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.get(["daily"], (data) => {
        const daily = (data.daily as DailyData) || {};
        const count = daily[today] || 0;
        setTodayCount(count);
        calculateStreak(daily, today);
      });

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
          calculateStreak(daily, today);
        }
      };

      chrome.storage.onChanged.addListener(handleStorageChange);

      return () => {
        chrome.storage.onChanged.removeListener(handleStorageChange);
      };
    }
  }, [todayCount]);

  // Update time until reset every minute
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);

      const diff = tomorrow.getTime() - now.getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      setTimeUntilReset(`${hours}h ${minutes}m`);
    };

    updateTime();
    const interval = setInterval(updateTime, 60000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-[400px] h-[600px] bg-zinc-950 text-white overflow-hidden flex flex-col border border-zinc-800 relative shadow-2xl">
      {/* Background Ambient Glow */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-blue-900/20 to-transparent pointer-events-none" />

      {/* Header */}
      <Header />

      {/* Main Content Area */}
      <main className="flex-1 flex t flex-col items-center justify-center relative z-10 px-8">
        {/* Progress Ring Container */}
        <CircleTracker
          percentage={percentage}
          radius={radius}
          circumference={circumference}
          strokeDashoffset={strokeDashoffset}
          todayCount={todayCount}
          DAILY_TARGET={DAILY_TARGET}
          isAnimating={isAnimating}
        />

        {/* Status Message */}
        <StatusMessage todayCount={todayCount} DAILY_TARGET={DAILY_TARGET} />
      </main>

      {/* Stats Footer */}
      <div className="bg-zinc-900/50 backdrop-blur-md border-t border-zinc-800 p-8 grid grid-cols-2 gap-6">
        {/* Streak Card */}
        <Card
          title="Streak"
          icon={<Flame size={14} className={`text-orange-500 ${streak > 0 ? "fill-orange-500" : ""}`} />}
          content={<span className="text-xl font-bold text-white group-hover:text-orange-400 transition-colors">{streak}</span>}
          className="w-28 h-20 p-2"
        />

        {/* Reset Timer Card */}
        <Card
          title="Reset In"
          icon={<RefreshCw size={14} className="text-blue-500" />}
          content={<span className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">{timeUntilReset}</span>}
          className="w-28 h-20 p-2"
          hoverVariant="blue"
        />
      </div>

      {/* Bottom Status Bar */}
      <BottomStatusBar />
    </div>
  );
}

export default App;

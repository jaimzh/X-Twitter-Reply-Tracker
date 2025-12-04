import { useState, useEffect } from 'react'
import { Flame, Twitter, RefreshCw, CheckCircle2 } from 'lucide-react'

const DAILY_TARGET = 100;

interface DailyData {
  [date: string]: number;
}

function App() {
  const [todayCount, setTodayCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeUntilReset, setTimeUntilReset] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);

    chrome.storage.sync.get(['daily'], (data) => {
      const daily = (data.daily as DailyData) || {};
      const count = daily[today] || 0;
      setTodayCount(count);
      
      // Calculate streak
      calculateStreak(daily, today);
    });

    // Listen for storage changes
    const handleStorageChange = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes.daily) {
        const daily = (changes.daily.newValue as DailyData) || {};
        const count = daily[today] || 0;
        
        // Trigger animation on count change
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

  const calculateStreak = (daily: DailyData, today: string) => {
    let currentStreak = 0;
    const todayDate = new Date(today);
    
    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(todayDate);
      checkDate.setDate(checkDate.getDate() - i);
      const dateKey = checkDate.toISOString().slice(0, 10);
      
      if (daily[dateKey] && daily[dateKey] >= DAILY_TARGET) {
        currentStreak++;
      } else {
        break;
      }
    }
    
    setStreak(currentStreak);
  };

  const percentage = Math.min((todayCount / DAILY_TARGET) * 100, 100);
  const radius = 72; // Reduced slightly for better spacing
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="w-[400px] h-[600px] bg-zinc-950 text-white overflow-hidden flex flex-col border border-zinc-800 relative shadow-2xl">
      
      {/* Background Ambient Glow */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-gradient-to-b from-blue-900/20 to-transparent pointer-events-none" />

      {/* Header */}
      <header className="flex justify-between items-center px-8 py-6 z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Twitter size={16} className="text-white fill-white" />
          </div>
          <span className="font-bold text-base tracking-wide text-zinc-100">ReplyGrind</span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center justify-center relative z-10 px-8">
        
        {/* Progress Ring Container */}
        <div className="relative w-64 h-64 flex items-center justify-center mb-6">
          {/* SVG Ring */}
          <svg className="transform -rotate-90 w-full h-full drop-shadow-2xl">
            {/* Background Circle */}
            <circle
              cx="128"
              cy="128"
              r={radius}
              stroke="currentColor"
              strokeWidth="14"
              fill="transparent"
              className="text-zinc-900"
            />
            {/* Progress Circle */}
            <circle
              cx="128"
              cy="128"
              r={radius}
              stroke="currentColor"
              strokeWidth="14"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className={`transition-all duration-700 ease-out ${
                percentage >= 100 ? 'text-emerald-500' : 'text-blue-500'
              }`}
            />
          </svg>

          {/* Center Content */}
          <div className="absolute flex flex-col items-center">
            <span className="text-zinc-400 text-xs uppercase tracking-widest font-bold mb-2">
              Today
            </span>
            <div className="flex items-baseline">
              <span className={`text-7xl font-black tracking-tighter transition-all duration-300 ${
                percentage >= 100 ? 'text-emerald-400' : 'text-white'
              } ${isAnimating ? 'scale-110' : 'scale-100'}`}>
                {todayCount}
              </span>
              <span className="text-2xl text-zinc-600 font-medium ml-1">
                /{DAILY_TARGET}
              </span>
            </div>
          </div>
        </div>

        {/* Status Message */}
        <div className="h-14 flex items-center justify-center w-full">
          {todayCount >= DAILY_TARGET ? (
            <div className="flex flex-col items-center animate-in fade-in duration-500">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-lg bg-emerald-500/10 px-4 py-1.5 rounded-full border border-emerald-500/20">
                <CheckCircle2 size={18} />
                <span>Goal Crushed!</span>
              </div>
            </div>
          ) : (
            <p className="text-sm font-medium text-zinc-400 bg-zinc-900/50 px-4 py-2 rounded-full border border-zinc-800/50">
              {DAILY_TARGET - todayCount} more to go. Keep pushing.
            </p>
          )}
        </div>
      </main>

      {/* Stats Footer */}
      <div className="bg-zinc-900/50 backdrop-blur-md border-t border-zinc-800 p-8 grid grid-cols-2 gap-6">
        
        {/* Streak Card */}
        <div className="bg-zinc-900/80 rounded-xl p-4 border border-zinc-800/50 flex items-center justify-between group hover:border-orange-500/30 transition-all hover:bg-zinc-800/50">
          <div className="flex flex-col gap-1">
            <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider">Current Streak</span>
            <span className="text-2xl font-bold text-white group-hover:text-orange-400 transition-colors">{streak}</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center group-hover:bg-orange-500/20 transition-colors ring-1 ring-orange-500/20">
            <Flame size={20} className={`text-orange-500 ${streak > 0 ? 'fill-orange-500' : ''}`} />
          </div>
        </div>

        {/* Reset Timer Card */}
        <div className="bg-zinc-900/80 rounded-xl p-4 border border-zinc-800/50 flex items-center justify-between group hover:border-blue-500/30 transition-all hover:bg-zinc-800/50">
          <div className="flex flex-col gap-1">
            <span className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider">Reset In</span>
            <span className="text-2xl font-bold text-white">{timeUntilReset}</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center ring-1 ring-blue-500/20">
            <RefreshCw size={20} className="text-blue-500" />
          </div>
        </div>
      </div>

      {/* Bottom Status Bar */}
      <div className="px-8 py-4 bg-zinc-950 border-t border-zinc-900 flex justify-between items-center text-[10px] text-zinc-600 font-medium">
        <div className="flex items-center gap-2">
          <div className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </div>
          <span className="tracking-wide">SYSTEM ACTIVE</span>
        </div>
        <span className="opacity-50">v1.0.0</span>
      </div>

    </div>
  )
}

export default App




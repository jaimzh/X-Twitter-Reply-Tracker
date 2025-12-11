# Detailed Breakdown of `App.tsx`

This document provides a line-by-line and section-by-section explanation of the `App.tsx` file, which is the main component of your React application.

## 1. Imports (Lines 1-7)

```typescript
import { useState, useEffect } from "react";
import { Flame, RefreshCw } from "lucide-react";
import Card from "./components/Card";
import Header from "./components/Header";
import CircleTracker from "./components/CircleTracker";
import StatusMessage from "./components/StatusMessage";
import BottomStatusBar from "./components/BottomStatusBar";
```

*   **`useState`, `useEffect`**: Hooks from React. `useState` allows you to add state to functional components, and `useEffect` lets you perform side effects (like data fetching or setting up subscriptions).
*   **`Flame`, `RefreshCw`**: Icons imported from the `lucide-react` library. `Flame` is used for the streak, and `RefreshCw` (Refresh Clockwise) is used for the reset timer.
*   **Components**: Custom components (`Card`, `Header`, `CircleTracker`, `StatusMessage`, `BottomStatusBar`) are imported from the local `./components` directory. These break down the UI into smaller, reusable pieces.

## 2. Constants and Interfaces (Lines 9-13)

```typescript
const DAILY_TARGET = 100;

interface DailyData {
  [date: string]: number;
}
```

*   **`DAILY_TARGET`**: A constant set to `100`. This represents the goal for the number of replies per day.
*   **`DailyData`**: A TypeScript interface defining the shape of the data stored for daily counts. It's an object where keys are date strings (e.g., "2023-10-27") and values are numbers (the reply count for that day).

## 3. App Component Setup (Lines 15-20)

```typescript
function App() {
  const [todayCount, setTodayCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeUntilReset, setTimeUntilReset] = useState("");
  const [isAnimating, setIsAnimating] = useState(false);
```

*   **`todayCount`**: State to track how many replies have been made today. Initialized to `0`.
*   **`streak`**: State to track the current streak of days with activity. Initialized to `0`.
*   **`timeUntilReset`**: State to store the string displaying time left until the next day (e.g., "4h 30m").
*   **`isAnimating`**: State to trigger animations when the count updates.

## 4. Progress Ring Calculations (Lines 22-25)

```typescript
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(100, Math.max(0, (todayCount / DAILY_TARGET) * 100));
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
```

*   These calculations are for the SVG circle progress bar.
*   **`radius`**: The radius of the circle.
*   **`circumference`**: The total length of the circle's edge ($2 * \pi * r$).
*   **`percentage`**: Calculates how much of the daily target has been met, clamped between 0 and 100.
*   **`strokeDashoffset`**: Determines where the stroke (the colored part of the ring) ends based on the percentage.

## 5. Streak Calculation Logic (Lines 27-50)

```typescript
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
```

*   This function calculates the user's streak.
*   It starts by checking **yesterday** and moving backwards day by day.
*   If a day has activity (`daily[dStr] > 0`), it increments the streak.
*   If it finds a day with no activity, the loop breaks.
*   Finally, it checks **today**. If there's activity today, it adds 1 to the streak.

## 6. Chrome Storage Effect (Lines 52-86)

```typescript
  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);

    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.sync) {
      // Initial Load
      chrome.storage.sync.get(["daily"], (data) => {
        const daily = (data.daily as DailyData) || {};
        const count = daily[today] || 0;
        setTodayCount(count);
        calculateStreak(daily, today);
      });

      // Listen for Changes
      const handleStorageChange = (changes: { [key: string]: chrome.storage.StorageChange; }) => {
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
```

*   This `useEffect` handles data synchronization with Chrome's storage (used in extensions).
*   **Initial Load**: It fetches the `daily` data from `chrome.storage.sync`. It sets `todayCount` and calculates the streak based on the fetched data.
*   **Change Listener**: It sets up a listener (`chrome.storage.onChanged`) to react to changes in storage (e.g., if the background script updates the count).
    *   If `daily` data changes, it updates `todayCount` and recalculates the streak.
    *   It also triggers a brief animation (`setIsAnimating`) if the count has changed.
*   **Cleanup**: The return function removes the listener when the component unmounts to prevent memory leaks.

## 7. Reset Timer Effect (Lines 89-107)

```typescript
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
```

*   This effect calculates the time remaining until midnight (when the daily count presumably resets).
*   **`updateTime`**:
    *   Gets the current time (`now`).
    *   Calculates the time for "tomorrow at 00:00:00".
    *   Finds the difference (`diff`) in milliseconds.
    *   Converts the difference to hours and minutes.
    *   Updates the `timeUntilReset` state.
*   **Interval**: It runs `updateTime` immediately and then sets an interval to run it every 60,000 milliseconds (1 minute).
*   **Cleanup**: Clears the interval when the component unmounts.

## 8. JSX Rendering (Lines 109-158)

```tsx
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
```

*   **Main Container**: A fixed-size `div` (400x600px) styled with Tailwind CSS to look like a dark-mode card or mobile screen.
*   **Ambient Glow**: A decorative gradient at the top.
*   **`Header`**: The top navigation or title bar.
*   **`main`**: The central area containing:
    *   **`CircleTracker`**: Displays the circular progress bar and the current count.
    *   **`StatusMessage`**: Displays a message encouraging the user based on their progress.
*   **Stats Footer**: A section at the bottom containing two `Card` components:
    *   **Streak**: Shows the current streak with a flame icon.
    *   **Reset In**: Shows the countdown timer with a refresh icon.
*   **`BottomStatusBar`**: A footer bar, likely for additional status or version info.

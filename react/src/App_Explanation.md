# How `App.tsx` Works (Beginner's Guide)

This document explains your application code in simple terms. We'll start with the big picture and then look at the details.

## 🌟 High-Level Overview

Imagine this app is like a digital tally counter you hold in your hand.
1.  **It Remembers**: It talks to your browser (Chrome) to save your count, so you don't lose it when you close the window.
2.  **It Calculates**: It automatically figures out what percentage of your daily goal (100 replies) you've hit.
3.  **It Shows**: It displays the number and a blue bar that fills up as you go.
4.  **It Resets**: It has a button to wipe the slate clean for the day.

---

## 🔍 Line-by-Line Breakdown

### 1. The Setup (Imports)
```typescript
import { useState, useEffect } from "react";
import Header from "./components/Header";
import StatusMessage from "./components/StatusMessage";
import BottomStatusBar from "./components/BottomStatusBar";
```
*   **`useState`**: Think of this as the app's "short-term memory." It remembers things like the current number on the screen.
*   **`useEffect`**: This is for "side jobs." It tells the app to go do something outside of just showing the screen—like fetching saved data from Chrome.
*   **Components**: We import other parts of the app (like the Header) so we don't have to write all that code in one big file. It's like using pre-made lego bricks.

### 2. The Goal
```typescript
const DAILY_TARGET = 100;
```
*   This is a constant rule. Our goal is always 100. If you want to change the difficulty later, you just change this one number.

### 3. The App's "Brain" (State)
```typescript
function App() {
  const [todayCount, setTodayCount] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
```
*   **`todayCount`**: This is the actual number shown on screen. It starts at `0`.
*   **`setTodayCount`**: This is the tool we use to change that number.
*   **`isAnimating`**: A simple switch (True/False). When the number changes, we flip this to `True` for a split second to make the text pop/zoom, then flip it back.

### 4. The Math (Percentage)
```typescript
  const percentage = Math.min(100, Math.max(0, (todayCount / DAILY_TARGET) * 100));
```
*   This calculates how full the bar should be.
*   **`Math.max(0, ...)`**: Ensures the bar never goes below 0% (even if something weird happens).
*   **`Math.min(100, ...)`**: Ensures the bar never goes past 100% (so it doesn't break the layout).

### 5. Talking to Chrome (The Effect)
```typescript
  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);

    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.sync) {
      // ... code to load data ...
```
*   **`useEffect`**: This runs right when the app starts.
*   **`if (typeof chrome ...)`**: This is a safety check. It asks, "Am I running inside a Chrome Extension?" If yes, it proceeds. If we are just testing on a regular website, it skips this so the app doesn't crash.

#### Loading & Listening
```typescript
      // 1. Get saved data
      chrome.storage.sync.get(["daily"], (data) => { ... });

      // 2. Listen for updates
      const handleStorageChange = (changes) => { ... };
      chrome.storage.onChanged.addListener(handleStorageChange);
```
*   **Get saved data**: "Hey Chrome, do we have a count for today?" If yes, update the screen.
*   **Listen for updates**: This is like setting up a security camera. If the background script (the part of the extension counting replies automatically) changes the number, this listener sees it and updates the screen immediately.

### 6. The Reset Button Logic
```typescript
  const handleReset = () => {
    const today = new Date().toISOString().slice(0, 10);
    // ... chrome checks ...
        daily[today] = 0;
        chrome.storage.sync.set({ daily });
        setTodayCount(0);
    // ...
  };
```
*   When you click "Reset":
    1.  It finds today's date.
    2.  It tells Chrome: "Set the count for this date to 0."
    3.  **Optimistic Update**: It runs `setTodayCount(0)` *immediately*. It doesn't wait for Chrome to say "Okay, done." It just updates the screen instantly so the button feels fast.

### 7. The Look (The Return Statement)
This part is the HTML (JSX) that draws the app. We use the custom classes we made in `index.css`.

```tsx
  return (
    <div className="tracker-card">
      {/* ... */}
```
*   **`tracker-card`**: The main box of the app.
*   **`ambient-glow`**: The cool blue light effect at the top.

```tsx
        {/* Count Display */}
        <div className={`count-display ...`}>
            <span className="count-text">{todayCount}</span>
            <span className="target-text">/ {DAILY_TARGET}</span>
        </div>
```
*   This shows the big number. The `{todayCount}` part is dynamic—it changes whenever the state changes.

```tsx
        {/* Linear Progress Bar */}
        <div className="progress-track">
            <div 
              className="progress-fill"
              style={{ width: `${percentage}%` }}
            />
        </div>
```
*   **`progress-track`**: The dark gray empty bar background.
*   **`progress-fill`**: The blue bar inside.
*   **`style={{ width: ... }}`**: This is where the magic happens. We directly tell the blue bar to be `X%` wide based on our math earlier.

```tsx
        <button onClick={handleReset} className="reset-btn">
          Reset Counter
        </button>
```
*   The button that runs the `handleReset` function when clicked.

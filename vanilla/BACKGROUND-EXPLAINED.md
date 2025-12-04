# 💾 background.js - The Counter

## 🎯 What Does This File Do?

This script receives messages when you send a reply, counts them, and saves the count to storage.

## 🔍 Key Parts Explained

### 1. Get Today's Date (Lines 5-7)
```javascript
function getTodayKey(){
    return new Date().toISOString().slice(0, 10);
}
```
- Returns today's date as `"2025-12-04"`
- Used as a key in storage

### 2. Increment Count (Lines 10-27)
```javascript
function incrementTodayCount(){
    const today = getTodayKey(); // "2025-12-04"
    
    chrome.storage.sync.get(["daily"], (data)=>{
        const daily = data.daily || {}; // Get existing data
        const oldCount = daily[today] || 0; // Get today's count
        daily[today] = oldCount + 1; // Add 1
        
        chrome.storage.sync.set({daily}); // Save it
    })
}
```

**What happens:**
1. Get today's date
2. Read current count from storage (e.g., 5)
3. Add 1 (now 6)
4. Save back to storage

### 3. Listen for Messages (Lines 29-39)
```javascript
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "REPLY_SENT") {
        incrementTodayCount(); // Add 1 to count
        sendResponse({ success: true });
    }
    return true;
});
```

**What happens:**
- Waits for messages from content script
- When "REPLY_SENT" arrives, increments the count

## 🎬 Example Flow

1. Content script sends: `{ type: "REPLY_SENT" }`
2. Background receives it
3. Reads storage: `{ daily: { "2025-12-04": 5 } }`
4. Increments: `5 + 1 = 6`
5. Saves: `{ daily: { "2025-12-04": 6 } }`

## 🔑 Storage Structure

```javascript
{
  daily: {
    "2025-12-04": 6,  // Today: 6 replies
    "2025-12-03": 12, // Yesterday: 12 replies
    "2025-12-02": 8   // Day before: 8 replies
  }
}
```

Each day has its own count, stored by date.

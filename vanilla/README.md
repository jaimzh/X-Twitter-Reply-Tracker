# ReplyCounter - X Reply Tracker Extension

## 🎯 What Does This Extension Do?

This Chrome extension counts how many replies you send on X (Twitter) each day. It helps you track your engagement and hit your daily reply goals.

---

## 🧠 How It Works - The Big Picture

Think of this extension as having **3 different parts** that work together like a relay race:

```
┌─────────────────────────────────────────────────────────────┐
│                    THE FLOW OF DATA                          │
└─────────────────────────────────────────────────────────────┘

1. 📡 INJECTED-SCRIPT.JS (The Spy)
   └─> Runs inside X.com's page
   └─> Watches for when X sends a tweet to their servers
   └─> Detects: "Hey! A reply was just sent!"
         │
         │ (Shouts via custom event)
         ↓
2. 🌉 CONTENT-SCRIPT.JS (The Bridge)
   └─> Hears the shout from injected-script
   └─> Passes the message to the extension
         │
         │ (Sends chrome message)
         ↓
3. 💾 BACKGROUND.JS (The Counter)
   └─> Receives the message
   └─> Increments today's count
   └─> Saves it to storage
         │
         │ (User clicks extension icon)
         ↓
4. 🎨 POPUP.HTML + POPUP.JS (The Display)
   └─> Reads the count from storage
   └─> Shows you: "5 / 100 replies today"
```

---

## 🔍 Why Do We Need 3 Scripts?

### The Problem:
Chrome extensions have **security restrictions**. A normal content script can't "spy" on what X.com is doing because they run in separate worlds.

### The Solution:
We use a **3-layer architecture**:

1. **Injected Script** - Lives in X.com's world, can see everything X does
2. **Content Script** - Lives in the middle, bridges communication
3. **Background Script** - Lives in the extension, stores data

---

## 📁 File Breakdown

### Core Files:

| File | Purpose | Runs Where? |
|------|---------|-------------|
| `injected-script.js` | Detects when you send a reply | Inside X.com's page |
| `content-script.js` | Bridges page ↔ extension | Isolated layer |
| `background.js` | Counts and stores replies | Extension background |
| `popup.html` | UI for the extension popup | Extension popup |
| `popup.js` | Displays your count | Extension popup |
| `manifest.json` | Extension configuration | N/A |

---

## 🎬 Step-by-Step: What Happens When You Reply?

Let's walk through **exactly** what happens when you send a reply on X:

### Step 1: You Type and Click "Reply"
```
You: *types reply* → *clicks Reply button*
```

### Step 2: X.com Sends the Reply to Their Server
```
X.com's code: fetch('https://x.com/i/api/graphql/.../CreateTweet', {
  method: 'POST',
  body: JSON.stringify({ your reply data... })
})
```

### Step 3: Our Injected Script Intercepts It! 🎯
```javascript
// injected-script.js is watching ALL fetch calls
window.fetch = async function(...args) {
  const [url, options] = args;
  
  // AHA! This URL contains "CreateTweet"!
  if (url.includes('/CreateTweet')) {
    // Are we on a /status/... page? (viewing a specific tweet)
    if (window.location.pathname.includes("/status/")) {
      // YES! This is a reply!
      notifyReply(); // 👈 Trigger the event!
    }
  }
  
  // Let X.com continue with their request
  return originalFetch.apply(this, args);
}
```

### Step 4: Injected Script Shouts "REPLY SENT!"
```javascript
// Dispatch a custom event that content-script can hear
window.dispatchEvent(new CustomEvent('REPLY_COUNTER_REPLY_SENT'));
```

### Step 5: Content Script Hears It
```javascript
// content-script.js is listening for this event
window.addEventListener('REPLY_COUNTER_REPLY_SENT', (event) => {
  // Pass it to the background script
  chrome.runtime.sendMessage({ type: "REPLY_SENT" });
});
```

### Step 6: Background Script Counts It
```javascript
// background.js receives the message
chrome.runtime.onMessage.addListener((message) => {
  if (message.type === "REPLY_SENT") {
    incrementTodayCount(); // Add 1 to today's count
  }
});
```

### Step 7: Background Script Saves It
```javascript
function incrementTodayCount() {
  const today = "2025-12-04"; // Today's date
  
  // Get current count
  chrome.storage.sync.get(["daily"], (data) => {
    const daily = data.daily || {};
    daily[today] = (daily[today] || 0) + 1; // Add 1
    
    // Save it back
    chrome.storage.sync.set({daily});
  });
}
```

### Step 8: You Click the Extension Icon
```javascript
// popup.js runs when you click the icon
chrome.storage.sync.get(["daily"], (data) => {
  const todayCount = data.daily["2025-12-04"] || 0;
  // Display: "5 / 100"
  document.getElementById("count").textContent = `${todayCount} / 100`;
});
```

---

## 🔑 Key Concepts Explained

### 1. **Why "Inject" a Script?**

**The Problem:**
```
Content Script World          X.com's World
┌──────────────┐             ┌──────────────┐
│ Can't see    │             │ X's fetch()  │
│ X's fetch()  │   ❌ ❌ ❌  │ calls happen │
│ calls        │             │ here         │
└──────────────┘             └──────────────┘
```

**The Solution:**
```
Content Script World          X.com's World
┌──────────────┐             ┌──────────────┐
│              │             │ injected.js  │
│ Listens for  │ ← events ← │ CAN see      │
│ events       │             │ fetch calls! │
└──────────────┘             └──────────────┘
```

We **inject** a script into X.com's world so it can see everything X does.

### 2. **What is `fetch()` and Why Do We Intercept It?**

**What is fetch?**
- `fetch()` is how websites send data to servers
- When you post a tweet, X.com uses `fetch()` to send it to their server

**Why intercept it?**
- Instead of trying to find buttons (which change all the time)
- We watch for the **actual API call** that sends the tweet
- Much more reliable!

**How we intercept:**
```javascript
// Save the original fetch function
const originalFetch = window.fetch;

// Replace it with our own version
window.fetch = async function(...args) {
  // Our code: check if it's a CreateTweet call
  if (args[0].includes('/CreateTweet')) {
    console.log("Tweet being sent!");
  }
  
  // Call the original fetch so X.com still works
  return originalFetch.apply(this, args);
}
```

### 3. **What is a "Custom Event"?**

Think of it like **shouting across a room**:

```javascript
// injected-script.js (Person A)
// Shouts: "REPLY SENT!"
window.dispatchEvent(new CustomEvent('REPLY_COUNTER_REPLY_SENT'));

// content-script.js (Person B)
// Hears the shout
window.addEventListener('REPLY_COUNTER_REPLY_SENT', () => {
  console.log("I heard you!");
});
```

This is how the injected script and content script communicate.

### 4. **What is `chrome.storage.sync`?**

It's like a **database for your extension**:

```javascript
// Save data
chrome.storage.sync.set({ 
  daily: { "2025-12-04": 5 } 
});

// Read data later
chrome.storage.sync.get(["daily"], (data) => {
  console.log(data.daily); // { "2025-12-04": 5 }
});
```

- Data is saved **per day** (key = date, value = count)
- Syncs across your Chrome browsers
- Persists even if you close Chrome

---

## 🎓 Learning Resources

If you want to understand more:

1. **Fetch API**: How websites send data
   - [MDN: Using Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)

2. **Chrome Extensions**: How extensions work
   - [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/)

3. **Content Scripts vs Injected Scripts**:
   - [Content Script Isolated Worlds](https://developer.chrome.com/docs/extensions/mv3/content_scripts/#isolated_world)

---

## 🐛 Debugging Tips

### Check if it's working:

1. **Open X.com**
2. **Open Console** (F12 → Console tab)
3. **Look for these messages:**
   ```
   [ReplyCounter Content] Content script loaded
   [ReplyCounter Injected] Script loaded in page context
   [ReplyCounter Injected] Network interception active
   ```

4. **Send a reply**
5. **Look for:**
   ```
   [ReplyCounter Injected] CreateTweet detected via fetch
   [ReplyCounter Injected] In reply context - counting as reply
   [ReplyCounter Content] Reply event received from page
   ```

6. **Check background script:**
   - Go to `chrome://extensions/`
   - Click "service worker" under your extension
   - Look for increment logs

---

## 📊 Data Structure

Here's how your data is stored:

```javascript
{
  daily: {
    "2025-12-04": 5,    // 5 replies on Dec 4
    "2025-12-03": 12,   // 12 replies on Dec 3
    "2025-12-02": 8     // 8 replies on Dec 2
  }
}
```

Each day gets its own count, stored by date (YYYY-MM-DD format).

---

## 🚀 Installation

1. Go to `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `vanilla` folder
5. Go to X.com and start replying!

---

## 📝 Summary

**In the simplest terms:**

1. When you send a reply on X, X.com calls their server with `fetch()`
2. We intercept that `fetch()` call to detect the reply
3. We pass that info through 3 layers (injected → content → background)
4. The background script adds 1 to today's count
5. When you click the extension icon, it shows your count

**The magic:** We don't rely on buttons or UI elements (which change). We watch the **actual network request** that sends the tweet. Much more reliable! 🎯

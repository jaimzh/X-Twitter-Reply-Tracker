# 🌉 content-script.js - The Bridge

## 🎯 What Does This File Do?

This script is **the messenger** that connects the injected script (running in X.com's world) to the background script (running in the extension).

---

## 🌍 Where Does It Run?

**In an isolated content script world** - separate from both X.com's page and the extension background.

Think of it as a **neutral zone** between two countries:
- Can't directly access X.com's JavaScript ❌
- Can't directly access extension APIs from the page ❌
- **But** can communicate with both via events and messages ✅

---

## 🔍 Line-by-Line Breakdown

### Lines 1-3: Startup
```javascript
// content-script.js
// This runs in an isolated context and bridges between the page and the extension

console.log("[ReplyCounter Content] Content script loaded");
```

**What's happening:**
- This log confirms the content script loaded
- You'll see this in the page console (F12) when you visit X.com

**Think of it as:** The bridge announcing "I'm open for traffic!"

---

### Lines 5-15: Inject the Spy Script

```javascript
function injectScript() {
  const script = document.createElement('script');
  script.src = chrome.runtime.getURL('injected-script.js');
  script.onload = function() {
    console.log("[ReplyCounter Content] Injected script loaded");
    this.remove();
  };
  (document.head || document.documentElement).appendChild(script);
}
```

**What's happening - Step by step:**

#### Line 6: Create a script element
```javascript
const script = document.createElement('script');
```
- Creates a `<script>` tag (like `<script src="..."></script>`)
- This will be added to X.com's page

**Think of it as:** Creating a package to send

---

#### Line 7: Get the script URL
```javascript
script.src = chrome.runtime.getURL('injected-script.js');
```

**What's happening:**
- `chrome.runtime.getURL()` - Gets the full URL to a file in our extension
- `'injected-script.js'` - The file we want to inject
- Returns something like: `chrome-extension://abc123.../injected-script.js`

**Why we need this:**
- We can't just use `script.src = 'injected-script.js'`
- The browser needs the full extension URL
- This is why we added `web_accessible_resources` in manifest.json

**Think of it as:** Getting the full mailing address for the package

---

#### Lines 8-11: Handle when it loads
```javascript
script.onload = function() {
  console.log("[ReplyCounter Content] Injected script loaded");
  this.remove();
};
```

**What's happening:**
- `onload` - Runs when the script finishes loading
- `this.remove()` - Removes the `<script>` tag from the page
- We don't need the tag anymore once the script has run

**Why remove it?**
- Keeps the page clean
- The injected code is already running
- The `<script>` tag was just the delivery vehicle

**Think of it as:** Throwing away the envelope after reading the letter

---

#### Line 12: Add it to the page
```javascript
(document.head || document.documentElement).appendChild(script);
```

**What's happening:**
- `appendChild()` - Adds the script tag to the page
- `document.head` - Try to add to `<head>` first
- `|| document.documentElement` - If no head, add to `<html>`
- Once added, the browser loads and runs the script

**Think of it as:** Mailing the package

**The result:**
X.com's page now has our injected-script.js running in its world!

---

### Lines 17-30: Listen for the Bell

```javascript
window.addEventListener('REPLY_COUNTER_REPLY_SENT', (event) => {
  console.log("[ReplyCounter Content] Reply event received from page:", event.detail);
  
  chrome.runtime.sendMessage({ type: "REPLY_SENT" }, (response) => {
    if (chrome.runtime.lastError) {
      console.error("[ReplyCounter Content] Error sending message:", chrome.runtime.lastError);
    } else {
      console.log("[ReplyCounter Content] Reply logged:", response);
    }
  });
});
```

**What's happening - Step by step:**

#### Line 17: Listen for the custom event
```javascript
window.addEventListener('REPLY_COUNTER_REPLY_SENT', (event) => {
```

**What's happening:**
- `window.addEventListener` - Listen for events on the window
- `'REPLY_COUNTER_REPLY_SENT'` - The custom event name (from injected-script.js)
- When the injected script rings the bell, this hears it!

**Think of it as:** Waiting by the phone for a call

**The connection:**
```javascript
// injected-script.js (rings the bell)
window.dispatchEvent(new CustomEvent('REPLY_COUNTER_REPLY_SENT'));

// content-script.js (hears the bell)
window.addEventListener('REPLY_COUNTER_REPLY_SENT', ...);
```

---

#### Line 18: Log the event
```javascript
console.log("[ReplyCounter Content] Reply event received from page:", event.detail);
```

**What's happening:**
- Confirms we heard the event
- `event.detail` - Extra data from the event (timestamp, etc.)

---

#### Line 20: Send message to background
```javascript
chrome.runtime.sendMessage({ type: "REPLY_SENT" }, (response) => {
```

**What's happening:**
- `chrome.runtime.sendMessage()` - Extension API to send messages
- `{ type: "REPLY_SENT" }` - The message we're sending
- `(response) => {...}` - Callback when background responds

**This is the KEY line:**
- Content scripts CAN use `chrome.runtime` API
- Injected scripts CANNOT
- That's why we need this bridge!

**Think of it as:** Calling the extension's headquarters

---

#### Lines 21-25: Error handling
```javascript
if (chrome.runtime.lastError) {
  console.error("[ReplyCounter Content] Error sending message:", chrome.runtime.lastError);
} else {
  console.log("[ReplyCounter Content] Reply logged:", response);
}
```

**What's happening:**
- Check if the message failed to send
- If error, log it
- If success, log the response from background script

**Common errors:**
- Extension was reloaded (need to refresh page)
- Background script isn't running
- Message listener not set up

---

### Lines 32-37: Start Everything

```javascript
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectScript);
} else {
  injectScript();
}

console.log("[ReplyCounter Content] Setup complete");
```

**What's happening:**

#### Check if page is still loading
```javascript
if (document.readyState === 'loading') {
```
- `document.readyState` - Current state of the page
- `'loading'` - Page is still loading
- `'interactive'` - DOM is ready but resources still loading
- `'complete'` - Everything loaded

---

#### Wait or inject immediately
```javascript
document.addEventListener('DOMContentLoaded', injectScript);
```
- If page is still loading, wait for DOM to be ready
- `DOMContentLoaded` - Event when DOM is ready

```javascript
} else {
  injectScript();
}
```
- If page already loaded, inject immediately

**Why this matters:**
- We need `document.head` to exist before injecting
- If we try too early, there's no `<head>` to append to

**Think of it as:** Making sure the mailbox exists before mailing a letter

---

## 🎬 The Complete Flow

Let's trace a reply from start to finish:

### 1. Page Loads
```
X.com loads → content-script.js runs
```

### 2. Content Script Injects
```javascript
// content-script.js
injectScript(); // Adds <script> tag to page
```

### 3. Injected Script Loads
```
<script src="chrome-extension://.../injected-script.js"></script>
↓
injected-script.js runs in page context
↓
Sets up fetch interception
```

### 4. You Send a Reply
```
You click "Reply" → X calls fetch('/CreateTweet')
```

### 5. Injected Script Detects It
```javascript
// injected-script.js
window.fetch = function(url) {
  if (url.includes('/CreateTweet')) {
    window.dispatchEvent(new CustomEvent('REPLY_COUNTER_REPLY_SENT'));
  }
}
```

### 6. Content Script Hears It
```javascript
// content-script.js
window.addEventListener('REPLY_COUNTER_REPLY_SENT', () => {
  chrome.runtime.sendMessage({ type: "REPLY_SENT" });
});
```

### 7. Background Script Receives It
```javascript
// background.js
chrome.runtime.onMessage.addListener((message) => {
  if (message.type === "REPLY_SENT") {
    incrementTodayCount();
  }
});
```

---

## 🔑 Key Concepts

### 1. **Why Can't Injected Script Use Chrome APIs?**

**The Security Model:**
```
┌─────────────────────────────────────┐
│  X.com's Page Context               │
│  - injected-script.js runs here     │
│  - Can see X's fetch() calls ✅     │
│  - Can NOT use chrome.runtime ❌    │
└─────────────────────────────────────┘
         ↕ (custom events only)
┌─────────────────────────────────────┐
│  Content Script Isolated World      │
│  - content-script.js runs here      │
│  - Can use chrome.runtime ✅        │
│  - Can NOT see X's fetch() ❌       │
└─────────────────────────────────────┘
```

**Why?**
- Security: X.com's code shouldn't access your extension
- Isolation: Extension code shouldn't interfere with X.com
- Content scripts are the safe bridge between them

---

### 2. **Custom Events as Communication**

Think of `window` as a **bulletin board** that both scripts can access:

```javascript
// Script A (injected)
window.dispatchEvent(new CustomEvent('MY_EVENT', {
  detail: { message: "Hello!" }
}));

// Script B (content)
window.addEventListener('MY_EVENT', (event) => {
  console.log(event.detail.message); // "Hello!"
});
```

Both scripts can read/write to `window`, so we use it to pass messages.

---

### 3. **The Injection Technique**

**What we're doing:**
```html
<!-- Before injection -->
<html>
  <head>
    <!-- X's scripts -->
  </head>
</html>

<!-- After injection -->
<html>
  <head>
    <!-- X's scripts -->
    <script src="chrome-extension://.../injected-script.js"></script>
  </head>
</html>
```

**Why it works:**
- Scripts added to `<head>` run in page context
- They have full access to the page's JavaScript
- This is how we "break into" X.com's world

---

## 🐛 Debugging

### Check if content script loaded:
1. Open X.com
2. Open Console (F12)
3. Look for:
```
[ReplyCounter Content] Content script loaded
[ReplyCounter Content] Setup complete
```

### Check if injection worked:
```
[ReplyCounter Content] Injected script loaded
[ReplyCounter Injected] Script loaded in page context
```

### Check if events are working:
Send a reply and look for:
```
[ReplyCounter Injected] Reply detected and event dispatched!
[ReplyCounter Content] Reply event received from page: {...}
[ReplyCounter Content] Reply logged: {success: true}
```

### Common issues:

**"Injected script loaded" never appears:**
- Check manifest.json has `web_accessible_resources`
- Make sure injected-script.js exists

**"Reply event received" never appears:**
- Event name mismatch
- Injected script not detecting replies
- Check injected script console logs

**"Reply logged" never appears:**
- Background script not running
- Message listener not set up
- Check background console (chrome://extensions → service worker)

---

## 📚 Summary

**In simple terms:**

1. Content script runs when X.com loads
2. It injects another script into X.com's page
3. It listens for custom events from that injected script
4. When it hears an event, it passes it to the background script
5. It's literally a bridge: Page ← Content Script → Extension

**The role:** Messenger between two worlds that can't directly talk to each other! 📬

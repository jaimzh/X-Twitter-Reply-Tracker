# 📡 injected-script.js - The Spy

## 🎯 What Does This File Do?

This script is **the detective** that watches X.com and detects when you send a reply.

---

## 🌍 Where Does It Run?

**Inside X.com's page context** - the same world where X's own JavaScript runs.

This is important because:
- It can see **everything** X.com does
- It can intercept X's network requests
- It has access to the real `window.fetch` function that X uses

---

## 🔍 Line-by-Line Breakdown

### Lines 1-3: Setup
```javascript
(function() {
  console.log("[ReplyCounter Injected] Script loaded in page context");
```

**What's happening:**
- `(function() { ... })()` - This is an **IIFE** (Immediately Invoked Function Expression)
- It wraps our code so it doesn't pollute X.com's global variables
- The console.log confirms the script loaded

**Think of it as:** Putting on a disguise before entering X.com's world

---

### Lines 5-7: Check If We're Replying
```javascript
function isReplyContext() {
  return window.location.pathname.includes("/status/");
}
```

**What's happening:**
- `window.location.pathname` = the URL path (e.g., `/elonmusk/status/123456`)
- If it contains `/status/`, you're viewing a specific tweet
- If you're viewing a tweet and you send a tweet, it's a reply!

**Examples:**
- ✅ `https://x.com/user/status/123456` → Reply context (viewing a tweet)
- ❌ `https://x.com/home` → Not reply context (just the timeline)
- ❌ `https://x.com/compose/tweet` → Not reply context (new tweet)

**Think of it as:** Checking if you're in a conversation vs. shouting into the void

---

### Lines 9-14: Notify When Reply Detected
```javascript
function notifyReply() {
  window.dispatchEvent(new CustomEvent('REPLY_COUNTER_REPLY_SENT', {
    detail: { timestamp: Date.now() }
  }));
  console.log("[ReplyCounter Injected] Reply detected and event dispatched!");
}
```

**What's happening:**
- `window.dispatchEvent()` - Shouts an event that other scripts can hear
- `CustomEvent` - A custom message we create (not a built-in browser event)
- `'REPLY_COUNTER_REPLY_SENT'` - The name of our event
- `detail: { timestamp: ... }` - Extra data we attach (when it happened)

**Think of it as:** Ringing a bell to alert the content script

**Why we need this:**
- The injected script and content script can't directly talk to each other
- But they can both access `window` events
- So we use events as a "message board" between them

---

### Lines 16-50: The Magic - Intercepting Fetch

This is **the most important part** of the entire extension!

```javascript
const originalFetch = window.fetch;
```

**What's happening:**
- Save a reference to the **real** `fetch` function
- We need this so we can call it later after we inspect the request

**Think of it as:** Making a copy of the original recipe before we modify it

---

```javascript
window.fetch = async function(...args) {
  const [url, options] = args;
```

**What's happening:**
- **Replace** the global `fetch` function with our own version
- Now when X.com calls `fetch()`, it calls OUR function first!
- `...args` - Captures all arguments (URL, options, etc.)
- `const [url, options]` - Destructure the first two arguments

**Think of it as:** Intercepting all mail before it gets sent

**Real example:**
When X.com does this:
```javascript
fetch('https://x.com/i/api/graphql/abc123/CreateTweet', {
  method: 'POST',
  body: JSON.stringify({ text: "Great tweet!" })
})
```

Our function intercepts it and sees:
- `url` = `'https://x.com/i/api/graphql/abc123/CreateTweet'`
- `options` = `{ method: 'POST', body: '...' }`

---

```javascript
if (typeof url === 'string' && url.includes('/CreateTweet')) {
  console.log("[ReplyCounter Injected] CreateTweet detected via fetch");
```

**What's happening:**
- Check if the URL is a string (it could be a Request object)
- Check if it contains `/CreateTweet`
- This is X's API endpoint for posting tweets!

**Think of it as:** Checking if the mail is going to the "Post Office" address

**Why `/CreateTweet`?**
- X.com uses GraphQL for their API
- All tweet posting goes through an endpoint with "CreateTweet" in the URL
- Example: `https://x.com/i/api/graphql/abc123/CreateTweet`

---

```javascript
if (isReplyContext()) {
  console.log("[ReplyCounter Injected] In reply context - counting as reply");
  notifyReply();
}
```

**What's happening:**
- We detected a CreateTweet request
- Check: Are we on a `/status/...` page?
- If YES → It's a reply! Ring the bell!

**Think of it as:** 
- Mail is going to Post Office ✅
- We're in a conversation ✅
- Therefore: This is a reply! ✅

---

```javascript
else if (options && options.body) {
  try {
    const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body;
    if (body.variables) {
      const vars = body.variables;
      if (vars.reply || vars.in_reply_to_status_id || vars.reply_to_status_id) {
        console.log("[ReplyCounter Injected] Reply detected in request body");
        notifyReply();
      }
    }
  } catch (e) {
    console.log("[ReplyCounter Injected] Could not parse body:", e);
  }
}
```

**What's happening:**
- Backup detection method
- Look inside the request body for reply indicators
- X includes fields like `reply` or `in_reply_to_status_id` when it's a reply

**Think of it as:** Opening the envelope to check if it says "Re:" (reply)

**Why do we need this?**
- Sometimes you might reply from a different page
- The body parsing is a backup to catch those cases
- But the URL check (`isReplyContext()`) works 99% of the time

---

```javascript
return originalFetch.apply(this, args);
```

**What's happening:**
- After we inspect the request, **let it continue**
- Call the original `fetch` function we saved earlier
- X.com's request goes through normally

**Think of it as:** After inspecting the mail, we still send it to the post office

**This is critical:**
- If we don't call `originalFetch`, X.com breaks!
- We're just "peeking" at requests, not blocking them

---

### NEW: Try-Catch for Network Errors (Lines 53-72)

```javascript
try {
  const response = await originalFetch.apply(this, args);
  
  if (isReply && response.ok) {
    notifyReply(); // Count it!
  }
  
  return response;
} catch (error) {
  // Network error - don't count!
  console.log("[ReplyCounter Injected] Network error - NOT counting:", error.message);
  throw error;
}
```

**What's happening:**
- Wrap the fetch call in `try-catch`
- If network is offline, `fetch()` throws an exception
- We catch it and DON'T count the reply
- Re-throw the error so X.com can show its error message

**Why we need this:**

When you have no internet, `fetch()` doesn't return a response - it **throws an error**:

```javascript
// No internet
await fetch('/api')
// ❌ Throws: TypeError: Failed to fetch
// Never returns a response!
```

Without the try-catch, we'd crash. With it, we gracefully handle the error and don't count failed replies.

**Two types of failures:**
1. **HTTP errors** (response.ok = false) - Server says no (rate limit, etc.)
2. **Network errors** (exception thrown) - Can't reach server (no internet)

We handle both!

---

### Lines 52-83: XMLHttpRequest Interception

This is the **same concept** as fetch interception, but for the older `XMLHttpRequest` API.

```javascript
const originalXHROpen = XMLHttpRequest.prototype.open;
const originalXHRSend = XMLHttpRequest.prototype.send;
```

**What's happening:**
- Some parts of X might use `XMLHttpRequest` instead of `fetch`
- We intercept both to be safe

**Think of it as:** Watching both the front door and back door

---

### Line 85: Confirmation
```javascript
console.log("[ReplyCounter Injected] Network interception active");
```

**What's happening:**
- Final confirmation that our interception is set up
- You'll see this in the console when the script loads

---

## 🎬 Real-World Example

Let's trace what happens when you reply to a tweet:

### 1. You're on this page:
```
https://x.com/elonmusk/status/123456789
```

### 2. You type a reply and click "Reply"

### 3. X.com's code runs:
```javascript
fetch('https://x.com/i/api/graphql/abc123/CreateTweet', {
  method: 'POST',
  headers: { ... },
  body: JSON.stringify({
    variables: {
      tweet_text: "Great point!",
      reply_to_status_id: "123456789"
    }
  })
})
```

### 4. Our intercepted fetch runs:
```javascript
// Our function is called instead!
window.fetch = async function(url, options) {
  // url = 'https://x.com/i/api/graphql/abc123/CreateTweet'
  
  // Check 1: Is this a CreateTweet?
  if (url.includes('/CreateTweet')) { // ✅ YES
    
    // Check 2: Are we on a /status/ page?
    if (window.location.pathname.includes("/status/")) { // ✅ YES
      
      // 🎉 IT'S A REPLY!
      notifyReply(); // Ring the bell!
    }
  }
  
  // Let X.com continue
  return originalFetch(url, options);
}
```

### 5. Event is dispatched:
```javascript
window.dispatchEvent(new CustomEvent('REPLY_COUNTER_REPLY_SENT'));
```

### 6. Content script hears it:
```javascript
// In content-script.js
window.addEventListener('REPLY_COUNTER_REPLY_SENT', () => {
  // Pass to background script...
});
```

---

## 🔑 Key Concepts

### 1. **Function Interception**

**Before:**
```javascript
window.fetch → [Original fetch function]
```

**After:**
```javascript
window.fetch → [Our function] → [Original fetch function]
                    ↓
              (we inspect here)
```

### 2. **Why This Works**

JavaScript lets you **replace** built-in functions:

```javascript
// Original
const sayHello = () => console.log("Hello");

// Replace it
const originalSayHello = sayHello;
sayHello = () => {
  console.log("Before hello");
  originalSayHello(); // Call original
  console.log("After hello");
}

sayHello();
// Output:
// Before hello
// Hello
// After hello
```

We do the same with `fetch`!

### 3. **Why Not Just Listen for Button Clicks?**

**Problem with buttons:**
- X changes their HTML all the time
- Button selectors break
- Hard to maintain

**Advantage of network interception:**
- X will ALWAYS call `/CreateTweet` to post tweets
- API endpoints rarely change
- Much more reliable!

---

## 🐛 Debugging

### Check if interception is working:

1. Open X.com
2. Open Console (F12)
3. Type:
```javascript
fetch('https://x.com/test/CreateTweet', { method: 'POST' })
```
4. You should see:
```
[ReplyCounter Injected] CreateTweet detected via fetch
```

### Check if reply detection works:

1. Go to any tweet (URL should have `/status/`)
2. Check console:
```javascript
window.location.pathname.includes("/status/")
// Should return: true
```

---

## 📚 Summary

**In simple terms:**

1. This script runs inside X.com's world
2. It replaces the `fetch` function with our own version
3. When X tries to send a tweet, we intercept it
4. We check: "Is this a reply?" (by looking at the URL)
5. If yes, we ring a bell (dispatch an event)
6. Then we let X's request continue normally

**The genius:** We don't touch X's UI. We just watch their network traffic. Like a security camera for API calls! 📹

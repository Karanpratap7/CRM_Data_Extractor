# Troubleshooting Guide

## Issue: Extension shows blank/plain UI or doesn't extract data

### Step 1: Check Browser Console

1. **Open Extension Popup Console:**
   - Right-click the extension icon
   - Select "Inspect popup" (or "Inspect views: popup.html")
   - Check the Console tab for errors

2. **Check Background Script Console:**
   - Go to `chrome://extensions/`
   - Find your extension
   - Click "service worker" (or "background page")
   - Check for errors

3. **Check Content Script Console:**
   - Open an ActiveCampaign page
   - Press F12 to open DevTools
   - Check Console tab for errors from content script

### Step 2: Reload Extension

1. Go to `chrome://extensions/`
2. Find "ActiveCampaign CRM Data Extractor"
3. Click the reload icon (circular arrow)
4. Try again

### Step 3: Check if Content Script is Injected

1. Open an ActiveCampaign page
2. Press F12 to open DevTools
3. Go to Console tab
4. Type: `chrome.runtime.id`
5. If it returns an ID, content script is loaded
6. If it returns `undefined`, content script is NOT loaded

**Fix if content script not loaded:**
- Refresh the ActiveCampaign page
- Or navigate to a new ActiveCampaign page

### Step 4: Verify You're on ActiveCampaign Page

- URL must contain `activecampaign.com`
- Must be on Contacts, Deals, or Tasks page
- Page must be fully loaded

### Step 5: Check Storage Permissions

1. Go to `chrome://extensions/`
2. Find your extension
3. Click "Details"
4. Verify "Storage" permission is enabled

### Step 6: Clear and Rebuild

```bash
# Delete dist folder
rm -rf dist

# Rebuild
npm run build

# Reload extension in Chrome
```

### Step 7: Check for Common Errors

**Error: "Could not communicate with content script"**
- Solution: Refresh the ActiveCampaign page
- The content script only loads on page load

**Error: "Please navigate to an ActiveCampaign page first"**
- Solution: Make sure URL contains `activecampaign.com`

**Error: "No response from extension"**
- Solution: Check background script console for errors
- Reload the extension

**Popup shows blank screen:**
- Check popup console (right-click extension → Inspect popup)
- Look for React mounting errors
- Verify `popup.js` file exists in `dist/` folder

### Step 8: Manual Testing

1. **Test Storage:**
   - Open popup console
   - Type: `chrome.storage.local.get(null, console.log)`
   - Should show stored data

2. **Test Content Script:**
   - On ActiveCampaign page, open console
   - Type: `chrome.runtime.sendMessage({action: 'extract'}, console.log)`
   - Should trigger extraction

3. **Test Background Script:**
   - Open background script console
   - Should see "ActiveCampaign CRM Data Extractor installed"

### Step 9: Debug Extraction

Add this to browser console on ActiveCampaign page:

```javascript
// Check if extractor functions exist
console.log('Testing extraction...');

// Manually trigger extraction
chrome.runtime.sendMessage({action: 'extract'}, (response) => {
  console.log('Extraction response:', response);
});
```

### Step 10: Verify File Structure

Make sure `dist/` folder contains:
- ✅ `popup.html`
- ✅ `popup.js` (should be ~200KB)
- ✅ `content.js` (should be ~30KB)
- ✅ `background.js` (should be ~2KB)
- ✅ `manifest.json`

## Common Issues and Solutions

### Issue: "Plan UI only" (Blank/Plain UI)

**Possible causes:**
1. React not mounting
2. CSS not loading
3. JavaScript error preventing render

**Solutions:**
1. Check popup console for errors
2. Verify `popup.js` is loaded (check Network tab)
3. Rebuild extension: `npm run build`
4. Reload extension in Chrome

### Issue: No data extracted (0 items)

**Possible causes:**
1. ActiveCampaign DOM structure doesn't match selectors
2. Page not fully loaded
3. Content script not injected

**Solutions:**
1. Wait for page to fully load
2. Refresh the page
3. Check browser console for extraction errors
4. Try different ActiveCampaign pages (contacts, deals, tasks)

### Issue: Data doesn't persist

**Possible causes:**
1. Storage permission not granted
2. Storage quota exceeded
3. Extension reloaded

**Solutions:**
1. Check storage permission in extension details
2. Clear browser storage if needed
3. Don't reload extension (it clears storage in dev mode)

### Issue: Cross-tab sync not working

**Possible causes:**
1. Storage listener not set up
2. Multiple extensions interfering

**Solutions:**
1. Check if `chrome.storage.onChanged` listener is active
2. Verify storage changes are being detected

## Getting Help

If issues persist:

1. **Collect Debug Info:**
   - Screenshot of popup console errors
   - Screenshot of background script console
   - Screenshot of content script console (on ActiveCampaign page)
   - Browser version
   - Extension version

2. **Check Logs:**
   - Popup console: Right-click extension → Inspect popup
   - Background: chrome://extensions → Service worker
   - Content: F12 on ActiveCampaign page

3. **Verify Setup:**
   - Node.js version: `node --version`
   - npm version: `npm --version`
   - Build output: `npm run build`

## Quick Fix Checklist

- [ ] Extension reloaded in chrome://extensions
- [ ] ActiveCampaign page refreshed
- [ ] On correct ActiveCampaign URL (contains activecampaign.com)
- [ ] Page fully loaded before extracting
- [ ] No console errors in popup/background/content scripts
- [ ] Storage permission enabled
- [ ] Extension rebuilt: `npm run build`
- [ ] All files present in `dist/` folder

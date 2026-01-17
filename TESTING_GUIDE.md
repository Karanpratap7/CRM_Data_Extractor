# Testing Guide & Demo Video Script

## Pre-Testing Setup

1. **Build the extension:**
   ```bash
   npm run build
   ```

2. **Load in Chrome:**
   - Go to `chrome://extensions/`
   - Enable "Developer mode" (top right)
   - Click "Load unpacked"
   - Select the `dist` folder

3. **Get ActiveCampaign Access:**
   - Sign up for ActiveCampaign free trial: https://www.activecampaign.com/free-trial
   - Or use an existing account
   - Make sure you have some Contacts, Deals, and Tasks in your account

## Testing Checklist

### ✅ Module 1: Data Extraction

**Test Contacts Extraction:**
1. Navigate to ActiveCampaign Contacts page
2. Open the extension popup
3. Click "Extract Now"
4. Verify:
   - ✅ Status indicator appears on page (Shadow DOM)
   - ✅ Success message shows number of contacts extracted
   - ✅ Contacts tab shows extracted data
   - ✅ All fields present: name, email, phone, tags, owner

**Test Deals Extraction:**
1. Navigate to ActiveCampaign Deals/Pipeline page
2. Open extension popup
3. Click "Extract Now"
4. Verify:
   - ✅ Deals tab shows extracted data
   - ✅ All fields present: title, value, pipeline, stage, contact, owner

**Test Tasks Extraction:**
1. Navigate to ActiveCampaign Tasks page
2. Open extension popup
3. Click "Extract Now"
4. Verify:
   - ✅ Tasks tab shows extracted data
   - ✅ All fields present: type, title, due date, assignee, linked items

**Test View Detection:**
- Extension should automatically detect which view you're on
- Check browser console for any errors

### ✅ Module 2: Storage Layer

**Test Deduplication:**
1. Extract contacts from page 1
2. Extract contacts from same page again
3. Verify: No duplicates created

**Test Updates:**
1. Extract data
2. Change data on ActiveCampaign page
3. Extract again
4. Verify: Data is updated (not duplicated)

**Test Persistence:**
1. Extract data
2. Close and reopen extension popup
3. Verify: Data is still there

**Test Cross-Tab Sync:**
1. Open ActiveCampaign in Tab 1, extract data
2. Open extension popup in Tab 2
3. Verify: Data appears in Tab 2 without refresh

### ✅ Module 3: Popup Dashboard

**Test Tabs:**
- ✅ Switch between Contacts, Deals, Tasks tabs
- ✅ Each tab shows correct data count

**Test Search/Filter:**
1. Extract multiple contacts/deals/tasks
2. Use search box
3. Verify: Results filter correctly

**Test Delete:**
1. Extract data
2. Click delete on a record
3. Verify: Record is removed

**Test Extract Now Button:**
- ✅ Button triggers extraction
- ✅ Shows "Extracting..." state
- ✅ Updates last sync timestamp

### ✅ Module 4: Visual Feedback

**Test Shadow DOM Indicator:**
1. Click "Extract Now"
2. Verify:
   - ✅ Indicator appears on ActiveCampaign page (not in extension popup)
   - ✅ Shows "Extracting..." state
   - ✅ Changes to "Success" with count
   - ✅ Auto-disappears after 5 seconds
   - ✅ Styles are isolated (doesn't affect page)

**Test Error Handling:**
1. Try extracting on non-ActiveCampaign page
2. Verify: Shows error message

### ✅ Bonus Features

**Test CSV Export:**
1. Extract data
2. Click "Export CSV" button
3. Verify: CSV file downloads with correct data

**Test JSON Export:**
1. Extract data
2. Click "Export JSON" button
3. Verify: JSON file downloads with correct data

**Test Pagination Detection:**
1. Navigate to a paginated list
2. Extract data
3. Verify: Message suggests navigating to other pages

**Test DOM Change Detection:**
1. Extract data
2. Wait for page content to change (or manually trigger)
3. Verify: Suggestion to re-extract appears

## Demo Video Script (3-5 minutes)

### Introduction (0:00 - 0:30)
- "This is the ActiveCampaign CRM Data Extractor Chrome Extension"
- "It extracts Contacts, Deals, and Tasks from ActiveCampaign pages"
- "All data is stored locally - no backend required"

### Part 1: Contacts Extraction (0:30 - 1:30)
1. Navigate to ActiveCampaign Contacts page
2. Show the page has multiple contacts
3. Open extension popup
4. Click "Extract Now"
5. **Show the Shadow DOM indicator appearing on the page**
6. Show success message
7. Switch to Contacts tab
8. Show extracted data with all fields
9. Demonstrate search functionality

### Part 2: Deals Extraction (1:30 - 2:15)
1. Navigate to Deals/Pipeline page
2. Open extension popup
3. Click "Extract Now"
4. Show Deals tab with extracted data
5. Show pipeline, stage, value information

### Part 3: Tasks Extraction (2:15 - 2:45)
1. Navigate to Tasks page
2. Extract data
3. Show Tasks tab with task types, due dates, assignees

### Part 4: Persistence & Features (2:45 - 3:30)
1. Close extension popup
2. Reopen it
3. **Show data persisted** (key requirement!)
4. Demonstrate delete functionality
5. Show CSV export
6. Show last sync timestamp

### Part 5: Cross-Tab Sync (3:30 - 4:00)
1. Open ActiveCampaign in second tab
2. Extract data in Tab 1
3. Open extension in Tab 2
4. **Show data synced across tabs**

### Part 6: Bonus Features (4:00 - 4:30)
1. Show pagination detection message
2. Show JSON export
3. Show DOM change detection (if applicable)

### Closing (4:30 - 5:00)
- "The extension uses DOM scraping only - no API integration"
- "All data stored locally using chrome.storage.local"
- "Built with React, TypeScript, and TailwindCSS"
- "Fully compliant with Chrome Manifest V3"

## Recording Tips

1. **Screen Recording Software:**
   - Mac: QuickTime Player (built-in) or ScreenFlow
   - Windows: OBS Studio (free) or Camtasia
   - Chrome: Loom extension

2. **Best Practices:**
   - Record at 1080p resolution
   - Speak clearly and at moderate pace
   - Highlight important features with cursor
   - Show browser console if demonstrating error handling
   - Keep video under 5 minutes

3. **Key Points to Emphasize:**
   - ✅ Shadow DOM visual feedback (show it appearing on page)
   - ✅ Data persistence (close/reopen popup)
   - ✅ Cross-tab sync (show in multiple tabs)
   - ✅ All three data types (Contacts, Deals, Tasks)
   - ✅ Clean UI with search and delete

4. **What to Show:**
   - Extension popup opening
   - "Extract Now" button click
   - Shadow DOM indicator on ActiveCampaign page
   - Extracted data in tabs
   - Search functionality
   - Delete functionality
   - Export functionality
   - Data persisting after popup close/reopen

## Troubleshooting During Testing

**If extraction returns 0 items:**
- Check browser console for errors
- Verify you're on an ActiveCampaign page
- Wait for page to fully load
- Check if ActiveCampaign uses different DOM structure

**If popup doesn't open:**
- Check if extension is enabled
- Reload the extension
- Check for errors in `chrome://extensions/`

**If data doesn't persist:**
- Check browser console for storage errors
- Verify chrome.storage permission in manifest
- Check if storage quota exceeded

**If Shadow DOM indicator doesn't appear:**
- Check browser console for errors
- Verify content script is injected
- Check if page blocks script injection

## Expected Results

After testing, you should have:
- ✅ Extracted contacts with all fields
- ✅ Extracted deals with all fields
- ✅ Extracted tasks with all fields
- ✅ Data persisting across sessions
- ✅ Search and delete working
- ✅ CSV/JSON export working
- ✅ Cross-tab sync working
- ✅ Visual feedback working

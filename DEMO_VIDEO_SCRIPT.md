# Demo Video Script (3-5 minutes)

## Quick Reference Card

Print this and keep it nearby while recording:

```
✅ MUST SHOW:
1. Shadow DOM indicator on ActiveCampaign page
2. Data persistence (close/reopen popup)
3. All three data types (Contacts, Deals, Tasks)
4. Search functionality
5. Delete functionality
6. Cross-tab sync
7. Export functionality
```

## Detailed Script

### Scene 1: Introduction & Setup (0:00 - 0:20)

**Visual:**
- Chrome browser with ActiveCampaign tab open
- Extension icon visible in toolbar

**Narration:**
> "Hi, this is a demo of the ActiveCampaign CRM Data Extractor Chrome Extension. It extracts Contacts, Deals, and Tasks from ActiveCampaign pages and stores them locally. Let me show you how it works."

**Action:**
- Point to extension icon
- Click to open popup

---

### Scene 2: Contacts Extraction (0:20 - 1:20)

**Visual:**
- ActiveCampaign Contacts page visible
- Extension popup open
- Multiple contacts visible on page

**Narration:**
> "First, I'm on the Contacts page. I can see several contacts here. Now I'll click 'Extract Now' to extract this data."

**Action:**
1. Show Contacts page with multiple contacts
2. Click "Extract Now" button
3. **IMPORTANT: Point to Shadow DOM indicator appearing on the ActiveCampaign page** (not in popup!)
4. Wait for success message
5. Switch to Contacts tab
6. Scroll through extracted contacts
7. Point out fields: name, email, phone, tags, owner

**Narration:**
> "As you can see, a status indicator appeared on the ActiveCampaign page itself - this uses Shadow DOM for style isolation. The extraction was successful, and I can see all the contact information including names, emails, phone numbers, tags, and owners."

**Action:**
8. Use search box to filter contacts
9. Show filtered results

**Narration:**
> "I can also search and filter the extracted contacts."

---

### Scene 3: Deals Extraction (1:20 - 2:00)

**Visual:**
- Navigate to Deals/Pipeline page
- Extension popup open

**Narration:**
> "Now let's extract deals from the Pipeline view."

**Action:**
1. Navigate to Deals page
2. Click "Extract Now"
3. Show Shadow DOM indicator
4. Switch to Deals tab
5. Show extracted deals with pipeline, stage, value

**Narration:**
> "The extension automatically detected this is a Deals page and extracted deal information including titles, values, pipeline stages, and associated contacts."

---

### Scene 4: Tasks Extraction (2:00 - 2:30)

**Visual:**
- Navigate to Tasks page
- Extract tasks

**Narration:**
> "Similarly, I can extract tasks with their types, due dates, assignees, and linked deals or contacts."

**Action:**
1. Navigate to Tasks page
2. Extract
3. Show Tasks tab
4. Point out task types (call, email, meeting)

---

### Scene 5: Data Persistence (2:30 - 3:00) ⭐ KEY REQUIREMENT

**Visual:**
- Close extension popup
- Reopen extension popup
- Data still visible

**Narration:**
> "One of the key features is data persistence. Let me close the popup and reopen it."

**Action:**
1. Close extension popup
2. Wait 2 seconds
3. Reopen extension popup
4. **Show data is still there**

**Narration:**
> "As you can see, all the extracted data is still here. It's stored locally using chrome.storage.local, so it persists even after closing the browser."

**Action:**
5. Show "Last sync" timestamp

---

### Scene 6: Delete & Export (3:00 - 3:30)

**Visual:**
- Delete a contact
- Export CSV

**Narration:**
> "I can delete individual records, and export the data as CSV or JSON."

**Action:**
1. Click delete on a contact
2. Show it's removed
3. Click "Export CSV"
4. Show file download

**Narration:**
> "The extension supports both CSV and JSON export formats for easy data portability."

---

### Scene 7: Cross-Tab Sync (3:30 - 4:00) ⭐ BONUS FEATURE

**Visual:**
- Two browser tabs open
- Extract in Tab 1
- Show data in Tab 2

**Narration:**
> "Another feature is real-time sync across tabs. Let me extract data in this tab..."

**Action:**
1. Extract data in Tab 1
2. Open extension popup in Tab 2
3. **Show data appears in Tab 2 without refresh**

**Narration:**
> "And you can see the data automatically appears in the other tab. This uses chrome.storage.onChanged to sync data in real-time."

---

### Scene 8: Pagination & DOM Detection (4:00 - 4:30)

**Visual:**
- Show pagination message (if applicable)
- Show DOM change detection (if applicable)

**Narration:**
> "The extension also detects pagination and suggests navigating to other pages to extract all data. It can also detect when page content changes and suggest re-extraction."

---

### Scene 9: Closing (4:30 - 5:00)

**Visual:**
- Show extension popup with all tabs
- Show code structure (optional)

**Narration:**
> "To summarize, this extension:
> - Extracts Contacts, Deals, and Tasks from ActiveCampaign
> - Uses Shadow DOM for visual feedback
> - Stores data locally with deduplication
> - Provides a clean React dashboard with search and export
> - Syncs data across tabs
> - Handles pagination and DOM changes
> 
> It's built with Chrome Manifest V3, React, TypeScript, and TailwindCSS. All code is production-ready and follows best practices.
> 
> Thank you for watching!"

---

## Recording Checklist

Before recording, ensure:
- [ ] ActiveCampaign account has test data (contacts, deals, tasks)
- [ ] Extension is built and loaded in Chrome
- [ ] Screen recording software is ready
- [ ] Audio is clear (use good microphone)
- [ ] Browser is in full-screen or clean state
- [ ] No personal/sensitive data visible
- [ ] Console is clear (or show it intentionally for debugging)

## Post-Recording

1. **Edit the video:**
   - Add title card at start
   - Add text overlays for key features
   - Trim any dead time
   - Ensure it's under 5 minutes

2. **Export:**
   - 1080p resolution
   - MP4 format
   - Clear audio

3. **Upload:**
   - YouTube (unlisted)
   - Google Drive
   - Or include in GitHub repo

## Key Talking Points

**Emphasize:**
- ✅ "Shadow DOM" - mention it specifically
- ✅ "Data persistence" - show it explicitly
- ✅ "No backend" - all local storage
- ✅ "Manifest V3" - modern Chrome extension
- ✅ "Production-ready" - clean code

**Avoid:**
- ❌ Long pauses
- ❌ Apologizing for mistakes (just re-record if needed)
- ❌ Showing errors (unless demonstrating error handling)
- ❌ Going over 5 minutes

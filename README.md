# ActiveCampaign CRM Data Extractor

A production-quality Chrome Extension (Manifest V3) that extracts Contacts, Deals, and Tasks from ActiveCampaign CRM pages, stores them locally, and displays them in a React popup dashboard.

## Features

- ✅ **Data Extraction**: Automatically detects and extracts Contacts, Deals, and Tasks from ActiveCampaign pages
- ✅ **Local Storage**: Stores all data locally using `chrome.storage.local`
- ✅ **React Dashboard**: Beautiful popup UI with tabs, search, and filtering
- ✅ **Shadow DOM Feedback**: Visual status indicators during extraction
- ✅ **Deduplication**: Prevents duplicate records and handles updates intelligently
- ✅ **Cross-tab Sync**: Data syncs across multiple tabs automatically
- ✅ **CSV Export**: Export extracted data as CSV files
- ✅ **Race Condition Handling**: Prevents data corruption when multiple tabs extract simultaneously

## Architecture

### Module 1: Data Extraction Engine
- **Location**: `src/content/extractor.ts`
- Detects ActiveCampaign view type (contacts/deals/tasks)
- Uses robust DOM selection strategies with fallbacks
- Handles SPA behavior and lazy-loaded content

### Module 2: Storage Layer
- **Location**: `src/storage/storage.ts`
- Implements deduplication by stable IDs
- Updates existing records when data changes
- Prevents race conditions with lock mechanism

### Module 3: Popup Dashboard
- **Location**: `src/popup/`
- React components with TailwindCSS styling
- Tabs for Contacts, Deals, and Tasks
- Search and filter functionality
- Delete individual records
- "Extract Now" button to trigger extraction

### Module 4: Visual Feedback
- **Location**: `src/content/feedback.ts`
- Shadow DOM status indicator
- Shows extracting/success/failure states
- Auto-cleanup after completion

## Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Build the Extension**:
   ```bash
   npm run build
   ```

3. **Load in Chrome**:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

## Development

- **Build for production**: `npm run build`
- **Watch mode**: `npm run dev`
- **TailwindCSS watch**: `npm run tailwind` (in separate terminal)

## Project Structure

```
ChromeExtension/
├── manifest.json          # Chrome Extension manifest (V3)
├── package.json           # Dependencies and scripts
├── webpack.config.js      # Build configuration
├── tsconfig.json          # TypeScript configuration
├── tailwind.config.js     # TailwindCSS configuration
├── popup.html             # Popup HTML entry point
├── src/
│   ├── background/        # Service worker
│   │   └── background.ts
│   ├── content/           # Content scripts
│   │   ├── content.ts     # Main content script
│   │   ├── extractor.ts   # Data extraction logic
│   │   └── feedback.ts    # Shadow DOM feedback
│   ├── popup/             # React popup UI
│   │   ├── index.tsx
│   │   ├── App.tsx
│   │   ├── styles.css
│   │   └── components/
│   │       ├── ContactsTab.tsx
│   │       ├── DealsTab.tsx
│   │       └── TasksTab.tsx
│   └── storage/           # Storage utilities
│       └── storage.ts
└── icons/                 # Extension icons
```

## Usage

1. Navigate to an ActiveCampaign CRM page (contacts, deals, or tasks view)
2. Click the extension icon to open the popup
3. Click "Extract Now" to extract data from the current page
4. View extracted data in the respective tabs
5. Use search to filter records
6. Export data as CSV using the "Export CSV" button
7. Delete individual records as needed

## Technical Details

### DOM Selection Strategy

The extractor implements a **multi-tier fallback strategy** to ensure robust data extraction from ActiveCampaign's dynamic SPA:

#### 1. **Primary Strategy: Data Attributes**
   - Prefers `data-testid` attributes (e.g., `[data-testid*="contact"]`, `[data-testid*="email"]`)
   - Most stable as they're typically used for testing and less likely to change with UI updates
   - Example: `row.querySelector('[data-testid*="name"]')`

#### 2. **Secondary Strategy: Semantic CSS Classes**
   - Falls back to semantic class names (e.g., `.contact-list`, `.deal-card`, `.task-item`)
   - Uses partial matching with `[class*="contact"]` to handle dynamic class names
   - Example: `document.querySelector('.contact-list, [class*="contact"]')`

#### 3. **Tertiary Strategy: Semantic HTML Elements**
   - Uses semantic HTML when available (e.g., `table tbody tr`, `[role="row"]`)
   - Leverages ARIA roles for accessibility attributes
   - Example: `row.querySelector('td:first-child, [role="cell"]:first-child')`

#### 4. **Fallback Strategy: Generic Selectors**
   - Last resort uses positional selectors (e.g., `td:first-child`, `td:nth-child(2)`)
   - Less reliable but ensures extraction even with minimal structure

#### Why Not XPath?
   - XPath is more verbose and harder to maintain
   - CSS selectors are more performant in modern browsers
   - CSS selectors are more readable and easier to debug
   - ActiveCampaign's structure is well-suited for CSS selectors

#### Handling Dynamic/Lazy-Loaded Content

ActiveCampaign is a Single Page Application (SPA) that loads content dynamically:

1. **Initial Wait**: Content script runs at `document_idle` (per manifest), but we add an additional 500ms delay before extraction to allow lazy-loaded content to render
2. **Multiple Extraction Strategies**: For each data type, we implement both:
   - **Table-based extraction** (for list views)
   - **Card-based extraction** (for kanban/board views)
3. **Retry Logic**: If no data is found with primary strategy, automatically tries secondary strategies
4. **MutationObserver**: Detects DOM changes and suggests re-extraction (bonus feature)

#### View Detection

The extension detects which ActiveCampaign view the user is on using:

1. **URL Pattern Matching**:
   ```typescript
   if (url.includes('/contacts') || pathname.includes('/contacts')) return 'contacts';
   if (url.includes('/deals') || pathname.includes('/deals')) return 'deals';
   if (url.includes('/tasks') || pathname.includes('/tasks')) return 'tasks';
   ```

2. **DOM Element Detection**:
   - Looks for view-specific indicators in the DOM
   - Checks for presence of `.contact-list`, `.deal-pipeline`, `.task-list`
   - Uses data attributes: `[data-testid*="contact"]`, `[data-testid*="deal"]`, etc.

3. **Fallback**: If view cannot be determined, attempts to extract all three types

This multi-layered approach ensures compatibility even if ActiveCampaign updates their UI structure.

### Storage Schema

The storage schema matches the assessment requirements:

```typescript
{
  "activecampaign_data": {
    "contacts": [
      {
        "id": "contact_name_email_0",
        "name": "John Doe",
        "email": "john@example.com",
        "phone": "+1234567890",
        "tags": ["VIP", "Enterprise"],
        "contactOwner": "Jane Smith",
        "extractedAt": 1234567890
      }
    ],
    "deals": [
      {
        "id": "deal_title_value_0",
        "title": "Enterprise Deal",
        "value": "$50,000",
        "pipeline": "Sales Pipeline",
        "stage": "Negotiation",
        "primaryContact": "John Doe",
        "dealOwner": "Jane Smith",
        "extractedAt": 1234567890
      }
    ],
    "tasks": [
      {
        "id": "task_title_call_0",
        "type": "call",
        "title": "Follow up call",
        "dueDate": "2024-01-15",
        "assignee": "Jane Smith",
        "linkedDeal": "Enterprise Deal",
        "linkedContact": "John Doe",
        "extractedAt": 1234567890
      }
    ],
    "lastSync": 1234567890
  }
}
```

**Key Features:**
- **Deduplication**: Records are deduplicated by stable IDs generated from their content
- **Updates**: Existing records are updated if new data has a more recent `extractedAt` timestamp
- **Deletions**: Individual records can be deleted via the popup UI
- **Race Conditions**: Lock mechanism prevents data corruption when multiple tabs extract simultaneously

### Message Passing

- Popup → Background → Content Script
- Uses `chrome.runtime.sendMessage` and `chrome.runtime.onMessage`
- Handles async responses properly

## Notes

- This extension uses DOM scraping only (no ActiveCampaign APIs)
- Data is stored locally only (no backend)
- Works with ActiveCampaign SPA navigation
- Handles lazy-loaded content with retry logic

## License

MIT

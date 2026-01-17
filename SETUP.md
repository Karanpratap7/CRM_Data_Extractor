# Setup Instructions

## Quick Start

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Build the Extension**:
   ```bash
   npm run build
   ```
   This will create a `dist` folder with all the compiled files.

3. **Load in Chrome**:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `dist` folder from this project

4. **Create Icons** (Optional):
   The extension will work without custom icons, but you can add them:
   - Create `icons/icon16.png` (16x16 pixels)
   - Create `icons/icon48.png` (48x48 pixels)
   - Create `icons/icon128.png` (128x128 pixels)
   - Rebuild: `npm run build`

## Development

- **Watch mode** (auto-rebuild on changes):
  ```bash
  npm run dev
  ```

- **TailwindCSS watch** (in separate terminal):
  ```bash
  npm run tailwind
  ```

## Testing

1. Navigate to an ActiveCampaign CRM page (e.g., https://yourdomain.activecampaign.com/contacts)
2. Click the extension icon
3. Click "Extract Now" to extract data from the current page
4. View extracted data in the popup tabs

## Troubleshooting

- **Build errors**: Make sure all dependencies are installed (`npm install`)
- **Extension not loading**: Check browser console for errors
- **No data extracted**: Make sure you're on an ActiveCampaign page and the page has loaded completely
- **Icons missing**: Extension will work with default Chrome icons

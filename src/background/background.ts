/**
 * Service Worker (Background Script)
 * Handles message routing between popup and content scripts
 */

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'extractFromActiveTab') {
    // Get the active tab
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      if (!tabs[0] || !tabs[0].id) {
        sendResponse({ 
          success: false, 
          error: 'Could not find active tab.' 
        });
        return;
      }

      const tabId = tabs[0].id;
      
      // Check if it's a valid HTTP/HTTPS page
      if (!tabs[0].url || (!tabs[0].url.startsWith('http://') && !tabs[0].url.startsWith('https://'))) {
        sendResponse({ 
          success: false, 
          error: 'Please navigate to a valid web page (http:// or https://).' 
        });
        return;
      }

      try {
        // Try to inject content script if not already injected
        try {
          await chrome.scripting.executeScript({
            target: { tabId },
            files: ['content.js']
          });
        } catch (injectError) {
          // Content script might already be injected, that's okay
          console.log('Content script injection:', injectError);
        }

        // Wait a bit for script to initialize
        await new Promise(resolve => setTimeout(resolve, 100));

        // Send message to content script
        chrome.tabs.sendMessage(tabId, { action: 'extract' }, (response) => {
          if (chrome.runtime.lastError) {
            sendResponse({ 
              success: false, 
              error: `Could not communicate with content script: ${chrome.runtime.lastError.message}. Try refreshing the page.` 
            });
          } else if (response) {
            sendResponse(response);
          } else {
            sendResponse({ 
              success: false, 
              error: 'No response from content script. Try refreshing the page.' 
            });
          }
        });
      } catch (error: any) {
        sendResponse({ 
          success: false, 
          error: `Error: ${error?.message || 'Unknown error'}` 
        });
      }
    });
    return true; // Keep channel open for async response
  }

  if (message.action === 'detectViewType') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0] && tabs[0].id) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'detectView' }, (response) => {
          if (chrome.runtime.lastError) {
            sendResponse({ viewType: 'unknown' });
          } else {
            sendResponse(response);
          }
        });
      }
    });
    return true;
  }
});

// Handle extension installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('ActiveCampaign CRM Data Extractor installed');
});

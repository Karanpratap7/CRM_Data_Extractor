/**
 * Content Script - Main entry point
 * Handles message passing and triggers extraction
 */

import { extractData } from './extractor';
import { saveData } from '../storage/storage';
import { showFeedback, showFeedbackWithAutoRemove, removeFeedback } from './feedback';

// Listen for messages from popup or background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'extract') {
    handleExtraction()
      .then(result => {
        lastExtractionTime = Date.now();
        sendResponse({ success: true, result });
      })
      .catch(error => {
        console.error('Extraction error:', error);
        sendResponse({ success: false, error: error.message });
      });
    return true; // Keep channel open for async response
  }

  if (message.action === 'detectView') {
    const { detectViewType } = require('./extractor');
    const viewType = detectViewType();
    sendResponse({ viewType });
    return false;
  }

  if (message.action === 'extractionComplete') {
    lastExtractionTime = Date.now();
    // Re-setup detection after extraction
    setTimeout(setupDOMChangeDetection, 5000);
    return false;
  }
});

/**
 * Handle data extraction
 */
async function handleExtraction(): Promise<{ contacts: number; deals: number; tasks: number; pagination?: any }> {
  try {
    // Show extracting feedback
    showFeedback('extracting');

    // Wait a bit for any lazy-loaded content
    await new Promise(resolve => setTimeout(resolve, 500));

    // Extract data
    const { contacts, deals, tasks, pagination } = extractData();

    // Save to storage
    await saveData(contacts, deals, tasks);

    // Show success feedback with pagination info if applicable
    const total = contacts.length + deals.length + tasks.length;
    let message = `Extracted ${total} items (${contacts.length} contacts, ${deals.length} deals, ${tasks.length} tasks)`;
    
    if (total === 0) {
      message = 'No data found. Make sure you are on a CRM page with contacts, deals, or tasks.';
      showFeedbackWithAutoRemove('failure', message, 5000);
    } else {
      if (pagination?.hasPagination && pagination.message) {
        message += `. ${pagination.message}`;
      }
      showFeedbackWithAutoRemove('success', message, 5000);
    }

    return {
      contacts: contacts.length,
      deals: deals.length,
      tasks: tasks.length,
      pagination
    };
  } catch (error) {
    console.error('Extraction failed:', error);
    showFeedbackWithAutoRemove('failure', 'Failed to extract data. Please try again.', 4000);
    throw error;
  }
}

// Listen for storage changes to sync across tabs
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes.activecampaign_data) {
    // Data was updated from another tab
    // Could show a subtle notification if needed
  }
});

// Detect DOM changes and suggest re-extraction
let lastExtractionTime = 0;
let domChangeObserver: MutationObserver | null = null;

function setupDOMChangeDetection() {
  // Only suggest re-extraction if user hasn't extracted recently
  const timeSinceLastExtraction = Date.now() - lastExtractionTime;
  if (timeSinceLastExtraction < 30000) {
    // Don't suggest if extracted in last 30 seconds
    return;
  }

  // Observe changes to main content areas
  const contentSelectors = [
    'table tbody',
    '[role="rowgroup"]',
    '.contact-list',
    '.deal-pipeline',
    '.task-list',
    '[data-testid*="list"]',
    '[data-testid*="table"]'
  ];

  const targetNodes: Node[] = [];
  contentSelectors.forEach(selector => {
    const nodes = document.querySelectorAll(selector);
    nodes.forEach(node => targetNodes.push(node));
  });

  if (targetNodes.length === 0) {
    // Fallback: observe body for significant changes
    targetNodes.push(document.body);
  }

  // Clean up existing observer
  if (domChangeObserver) {
    domChangeObserver.disconnect();
  }

  domChangeObserver = new MutationObserver((mutations) => {
    // Check if mutations are significant (not just attribute changes)
    const hasSignificantChanges = mutations.some(mutation => 
      mutation.type === 'childList' && mutation.addedNodes.length > 0
    );

    if (hasSignificantChanges) {
      // Show subtle suggestion to re-extract
      setTimeout(() => {
        showFeedbackWithAutoRemove(
          'extracting',
          'Page content changed. Consider extracting again to get updated data.',
          4000
        );
      }, 1000);

      // Disconnect after showing suggestion
      if (domChangeObserver) {
        domChangeObserver.disconnect();
        domChangeObserver = null;
      }
    }
  });

  // Observe with debouncing
  targetNodes.forEach(node => {
    domChangeObserver?.observe(node, {
      childList: true,
      subtree: true
    });
  });
}

// Setup DOM change detection after initial load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(setupDOMChangeDetection, 2000);
  });
} else {
  setTimeout(setupDOMChangeDetection, 2000);
}


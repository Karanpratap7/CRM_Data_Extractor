/**
 * Shadow DOM Visual Feedback Component
 * Shows extraction status on ActiveCampaign pages
 */

export type FeedbackState = 'extracting' | 'success' | 'failure';

let feedbackContainer: HTMLElement | null = null;
let shadowRoot: ShadowRoot | null = null;

/**
 * Create and inject feedback indicator
 */
export function showFeedback(state: FeedbackState, message?: string): void {
  // Remove existing feedback if any
  removeFeedback();

  // Create container
  feedbackContainer = document.createElement('div');
  feedbackContainer.id = 'ac-extractor-feedback';
  feedbackContainer.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 100000;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  `;

  // Create shadow root for style isolation
  shadowRoot = feedbackContainer.attachShadow({ mode: 'closed' });

  // Determine colors and icon based on state
  let bgColor = '#3b82f6';
  let textColor = '#ffffff';
  let icon = '⏳';
  let defaultMessage = 'Extracting data...';

  if (state === 'success') {
    bgColor = '#10b981';
    icon = '✓';
    defaultMessage = 'Data extracted successfully!';
  } else if (state === 'failure') {
    bgColor = '#ef4444';
    icon = '✗';
    defaultMessage = 'Extraction failed';
  }

  // Create styles
  const style = document.createElement('style');
  style.textContent = `
    .feedback-container {
      background: ${bgColor};
      color: ${textColor};
      padding: 12px 20px;
      border-radius: 8px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.06);
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      font-weight: 500;
      animation: slideIn 0.3s ease-out;
      max-width: 300px;
    }
    .feedback-icon {
      font-size: 18px;
      flex-shrink: 0;
    }
    .feedback-message {
      flex: 1;
    }
    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
  `;

  // Create content
  const container = document.createElement('div');
  container.className = 'feedback-container';
  
  const iconEl = document.createElement('span');
  iconEl.className = 'feedback-icon';
  iconEl.textContent = icon;

  const messageEl = document.createElement('span');
  messageEl.className = 'feedback-message';
  messageEl.textContent = message || defaultMessage;

  container.appendChild(iconEl);
  container.appendChild(messageEl);

  shadowRoot.appendChild(style);
  shadowRoot.appendChild(container);

  // Append to page
  document.body.appendChild(feedbackContainer);
}

/**
 * Remove feedback indicator
 */
export function removeFeedback(): void {
  if (feedbackContainer && feedbackContainer.parentNode) {
    feedbackContainer.parentNode.removeChild(feedbackContainer);
  }
  feedbackContainer = null;
  shadowRoot = null;
}

/**
 * Auto-remove feedback after delay
 */
export function showFeedbackWithAutoRemove(
  state: FeedbackState,
  message?: string,
  delay: number = 3000
): void {
  showFeedback(state, message);
  setTimeout(() => {
    removeFeedback();
  }, delay);
}

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

// Debug: Check if root element exists
const root = document.getElementById('root');
if (!root) {
  console.error('Root element not found!');
  document.body.innerHTML = '<div style="padding: 20px; color: red;">Error: Root element not found. Check popup.html</div>';
} else {
  try {
    ReactDOM.createRoot(root).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
    console.log('React app mounted successfully');
  } catch (error) {
    console.error('Error mounting React app:', error);
    root.innerHTML = `<div style="padding: 20px; color: red;">Error loading app: ${error}</div>`;
  }
}

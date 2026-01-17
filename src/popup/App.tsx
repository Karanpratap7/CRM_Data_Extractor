import React, { useState, useEffect } from 'react';
import { getStoredData, deleteContact, deleteDeal, deleteTask, Contact, Deal, Task } from '../storage/storage';
import ContactsTab from './components/ContactsTab';
import DealsTab from './components/DealsTab';
import TasksTab from './components/TasksTab';

type Tab = 'contacts' | 'deals' | 'tasks';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('contacts');
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [lastSync, setLastSync] = useState<number>(0);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionError, setExtractionError] = useState<string | null>(null);

  // Load data on mount and when storage changes
  const loadData = async () => {
    const data = await getStoredData();
    setContacts(data.contacts);
    setDeals(data.deals);
    setTasks(data.tasks);
    setLastSync(data.lastSync);
  };

  useEffect(() => {
    console.log('App mounted, loading data...');
    loadData().catch(error => {
      console.error('Error loading data:', error);
    });

    // Listen for storage changes (cross-tab sync)
    const handleStorageChange = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes.activecampaign_data) {
        console.log('Storage changed, reloading data...');
        loadData().catch(error => {
          console.error('Error reloading data:', error);
        });
      }
    };

    chrome.storage.onChanged.addListener(handleStorageChange);

    return () => {
      chrome.storage.onChanged.removeListener(handleStorageChange);
    };
  }, []);

  const handleExtract = async () => {
    setIsExtracting(true);
    setExtractionError(null);

    try {
      const response = await chrome.runtime.sendMessage({ action: 'extractFromActiveTab' });
      
      if (!response) {
        setExtractionError('No response from extension. Make sure you are on a valid web page and the content script is loaded.');
        setIsExtracting(false);
        return;
      }
      
      if (response.success) {
        // Reload data after successful extraction
        await loadData();
      } else {
        setExtractionError(response.error || 'Extraction failed');
      }
    } catch (error: any) {
      const errorMessage = error?.message || 'Failed to communicate with extension. Make sure you are on a valid web page.';
      setExtractionError(errorMessage);
      console.error('Extraction error:', error);
    } finally {
      setIsExtracting(false);
    }
  };

  const handleDeleteContact = async (id: string) => {
    await deleteContact(id);
    await loadData();
  };

  const handleDeleteDeal = async (id: string) => {
    await deleteDeal(id);
    await loadData();
  };

  const handleDeleteTask = async (id: string) => {
    await deleteTask(id);
    await loadData();
  };

  const formatDate = (timestamp: number) => {
    if (!timestamp) return 'Never';
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div className="w-full h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            CRM Data Extractor
          </h1>
          <p className="text-xs text-gray-500 mb-2">
            Works with ActiveCampaign, Salesforce, HubSpot, and other CRMs
          </p>
        <div className="flex items-center justify-between">
          <button
            onClick={handleExtract}
            disabled={isExtracting}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              isExtracting
                ? 'bg-gray-400 cursor-not-allowed text-white'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {isExtracting ? 'Extracting...' : 'Extract Now'}
          </button>
          <div className="text-sm text-gray-500">
            Last sync: {formatDate(lastSync)}
          </div>
        </div>
        {extractionError && (
          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
            {extractionError}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="flex">
          <button
            onClick={() => setActiveTab('contacts')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'contacts'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Contacts ({contacts.length})
          </button>
          <button
            onClick={() => setActiveTab('deals')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'deals'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Deals ({deals.length})
          </button>
          <button
            onClick={() => setActiveTab('tasks')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'tasks'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Tasks ({tasks.length})
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {activeTab === 'contacts' && (
          <ContactsTab contacts={contacts} onDelete={handleDeleteContact} />
        )}
        {activeTab === 'deals' && (
          <DealsTab deals={deals} onDelete={handleDeleteDeal} />
        )}
        {activeTab === 'tasks' && (
          <TasksTab tasks={tasks} onDelete={handleDeleteTask} />
        )}
      </div>
    </div>
  );
}

export default App;

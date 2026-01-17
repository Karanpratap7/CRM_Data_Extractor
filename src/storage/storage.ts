/**
 * Storage Layer for ActiveCampaign Data
 * Handles deduplication, updates, and race condition prevention
 */

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  tags: string[];
  contactOwner: string;
  extractedAt: number;
}

export interface Deal {
  id: string;
  title: string;
  value: string;
  pipeline: string;
  stage: string;
  primaryContact: string;
  dealOwner: string;
  extractedAt: number;
}

export interface Task {
  id: string;
  type: 'call' | 'email' | 'meeting' | 'other';
  title: string;
  dueDate: string;
  assignee: string;
  linkedDeal?: string;
  linkedContact?: string;
  extractedAt: number;
}

export interface ActiveCampaignData {
  contacts: Contact[];
  deals: Deal[];
  tasks: Task[];
  lastSync: number;
}

const STORAGE_KEY = 'activecampaign_data';

/**
 * Get all stored data
 */
export async function getStoredData(): Promise<ActiveCampaignData> {
  const result = await chrome.storage.local.get(STORAGE_KEY);
  return result[STORAGE_KEY] || {
    contacts: [],
    deals: [],
    tasks: [],
    lastSync: 0
  };
}

/**
 * Save data with deduplication and merge logic
 */
export async function saveData(
  newContacts: Contact[],
  newDeals: Deal[],
  newTasks: Task[]
): Promise<void> {
  // Use a lock mechanism to prevent race conditions
  const lockKey = `${STORAGE_KEY}_lock`;
  const lock = await chrome.storage.local.get(lockKey);
  
  if (lock[lockKey]) {
    // Wait and retry (simple exponential backoff)
    await new Promise(resolve => setTimeout(resolve, 100));
    return saveData(newContacts, newDeals, newTasks);
  }

  try {
    // Acquire lock
    await chrome.storage.local.set({ [lockKey]: true });

    const existing = await getStoredData();
    
    // Merge contacts: update existing or add new
    const contactsMap = new Map<string, Contact>();
    existing.contacts.forEach(c => contactsMap.set(c.id, c));
    newContacts.forEach(c => {
      const existing = contactsMap.get(c.id);
      // Update if new data is more recent or if it doesn't exist
      if (!existing || c.extractedAt >= existing.extractedAt) {
        contactsMap.set(c.id, c);
      }
    });

    // Merge deals
    const dealsMap = new Map<string, Deal>();
    existing.deals.forEach(d => dealsMap.set(d.id, d));
    newDeals.forEach(d => {
      const existing = dealsMap.get(d.id);
      if (!existing || d.extractedAt >= existing.extractedAt) {
        dealsMap.set(d.id, d);
      }
    });

    // Merge tasks
    const tasksMap = new Map<string, Task>();
    existing.tasks.forEach(t => tasksMap.set(t.id, t));
    newTasks.forEach(t => {
      const existing = tasksMap.get(t.id);
      if (!existing || t.extractedAt >= existing.extractedAt) {
        tasksMap.set(t.id, t);
      }
    });

    // Save merged data
    const mergedData: ActiveCampaignData = {
      contacts: Array.from(contactsMap.values()),
      deals: Array.from(dealsMap.values()),
      tasks: Array.from(tasksMap.values()),
      lastSync: Date.now()
    };

    await chrome.storage.local.set({ [STORAGE_KEY]: mergedData });
  } finally {
    // Release lock
    await chrome.storage.local.remove(lockKey);
  }
}

/**
 * Delete a contact by ID
 */
export async function deleteContact(id: string): Promise<void> {
  const data = await getStoredData();
  data.contacts = data.contacts.filter(c => c.id !== id);
  await chrome.storage.local.set({ [STORAGE_KEY]: data });
}

/**
 * Delete a deal by ID
 */
export async function deleteDeal(id: string): Promise<void> {
  const data = await getStoredData();
  data.deals = data.deals.filter(d => d.id !== id);
  await chrome.storage.local.set({ [STORAGE_KEY]: data });
}

/**
 * Delete a task by ID
 */
export async function deleteTask(id: string): Promise<void> {
  const data = await getStoredData();
  data.tasks = data.tasks.filter(t => t.id !== id);
  await chrome.storage.local.set({ [STORAGE_KEY]: data });
}

/**
 * Clear all data
 */
export async function clearAllData(): Promise<void> {
  await chrome.storage.local.remove(STORAGE_KEY);
}

/**
 * ActiveCampaign Data Extractor
 * Detects view type and extracts Contacts, Deals, or Tasks
 */

import { Contact, Deal, Task } from '../storage/storage';

export type ViewType = 'contacts' | 'deals' | 'tasks' | 'unknown';

/**
 * Detect which CRM view the user is on (works with ActiveCampaign and other CRMs)
 */
export function detectViewType(): ViewType {
  const url = window.location.href.toLowerCase();
  const pathname = window.location.pathname.toLowerCase();

  // Check URL patterns (works for ActiveCampaign, Salesforce, HubSpot, etc.)
  if (url.includes('/contacts') || pathname.includes('/contacts') || 
      url.includes('/contact') || pathname.includes('/contact')) {
    return 'contacts';
  }
  if (url.includes('/deals') || pathname.includes('/deals') || 
      url.includes('/opportunities') || pathname.includes('/opportunities') ||
      url.includes('/pipeline') || pathname.includes('/pipeline')) {
    return 'deals';
  }
  if (url.includes('/tasks') || pathname.includes('/tasks') || 
      url.includes('/todo') || pathname.includes('/todo') ||
      url.includes('/activities') || pathname.includes('/activities')) {
    return 'tasks';
  }

  // Check for page-specific elements (generic selectors that work across CRMs)
  const contactsIndicator = document.querySelector(
    '[data-testid*="contact" i], .contact-list, [class*="contact" i], ' +
    '[data-testid*="Contact" i], [aria-label*="contact" i]'
  );
  const dealsIndicator = document.querySelector(
    '[data-testid*="deal" i], .deal-pipeline, [class*="deal" i], ' +
    '[data-testid*="opportunity" i], [class*="pipeline" i], [aria-label*="deal" i]'
  );
  const tasksIndicator = document.querySelector(
    '[data-testid*="task" i], .task-list, [class*="task" i], ' +
    '[data-testid*="todo" i], [class*="activity" i], [aria-label*="task" i]'
  );

  if (contactsIndicator && !dealsIndicator && !tasksIndicator) {
    return 'contacts';
  }
  if (dealsIndicator && !contactsIndicator && !tasksIndicator) {
    return 'deals';
  }
  if (tasksIndicator && !contactsIndicator && !dealsIndicator) {
    return 'tasks';
  }

  return 'unknown';
}

/**
 * Generate a stable ID from element data
 */
function generateId(prefix: string, ...values: (string | number)[]): string {
  const combined = values.filter(v => v != null && v !== '').join('_');
  return `${prefix}_${combined}`.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();
}

/**
 * Extract contacts from the current page
 */
export function extractContacts(): Contact[] {
  const contacts: Contact[] = [];
  const extractedAt = Date.now();

  // Strategy 1: Look for table rows with contact data
  const tableRows = document.querySelectorAll('table tbody tr, [role="row"]');
  
  tableRows.forEach((row, index) => {
    try {
      // Try to find name
      const nameEl = row.querySelector('[data-testid*="name"], .name, [class*="name"]') || 
                     row.querySelector('td:first-child, [role="cell"]:first-child');
      const name = nameEl?.textContent?.trim() || '';

      // Try to find email
      const emailEl = row.querySelector('[data-testid*="email"], .email, [href^="mailto:"]') ||
                      row.querySelector('a[href*="mailto"]');
      const email = emailEl?.textContent?.trim() || 
                    emailEl?.getAttribute('href')?.replace('mailto:', '') || '';

      // Try to find phone
      const phoneEl = row.querySelector('[data-testid*="phone"], .phone, [href^="tel:"]') ||
                      row.querySelector('a[href*="tel"]');
      const phone = phoneEl?.textContent?.trim() || 
                    phoneEl?.getAttribute('href')?.replace('tel:', '') || '';

      // Try to find tags
      const tagEls = row.querySelectorAll('[data-testid*="tag"], .tag, [class*="tag"]');
      const tags = Array.from(tagEls).map(el => el.textContent?.trim() || '').filter(Boolean);

      // Try to find contact owner
      const ownerEl = row.querySelector('[data-testid*="owner"], .owner, [class*="owner"]');
      const contactOwner = ownerEl?.textContent?.trim() || '';

      if (name || email) {
        const id = generateId('contact', name, email, index);
        contacts.push({
          id,
          name,
          email,
          phone,
          tags,
          contactOwner,
          extractedAt
        });
      }
    } catch (error) {
      console.warn('Error extracting contact from row:', error);
    }
  });

  // Strategy 2: Look for card-based layouts
  if (contacts.length === 0) {
    const cards = document.querySelectorAll('[data-testid*="contact-card"], .contact-card, [class*="contact-card"]');
    cards.forEach((card, index) => {
      try {
        const name = card.querySelector('[data-testid*="name"], .name')?.textContent?.trim() || '';
        const email = card.querySelector('[data-testid*="email"], .email, [href^="mailto:"]')?.textContent?.trim() || '';
        const phone = card.querySelector('[data-testid*="phone"], .phone')?.textContent?.trim() || '';
        const tagEls = card.querySelectorAll('.tag, [class*="tag"]');
        const tags = Array.from(tagEls).map(el => el.textContent?.trim() || '').filter(Boolean);
        const owner = card.querySelector('[data-testid*="owner"], .owner')?.textContent?.trim() || '';

        if (name || email) {
          const id = generateId('contact', name, email, index);
          contacts.push({
            id,
            name,
            email,
            phone,
            tags,
            contactOwner: owner,
            extractedAt
          });
        }
      } catch (error) {
        console.warn('Error extracting contact from card:', error);
      }
    });
  }

  return contacts;
}

/**
 * Extract deals from the current page
 */
export function extractDeals(): Deal[] {
  const deals: Deal[] = [];
  const extractedAt = Date.now();

  // Strategy 1: Pipeline view (kanban board)
  const pipelineCards = document.querySelectorAll('[data-testid*="deal-card"], .deal-card, [class*="deal-card"], [data-testid*="pipeline-card"]');
  
  pipelineCards.forEach((card, index) => {
    try {
      const titleEl = card.querySelector('[data-testid*="title"], .title, [class*="title"], h3, h4');
      const title = titleEl?.textContent?.trim() || '';

      const valueEl = card.querySelector('[data-testid*="value"], .value, [class*="value"], [class*="amount"]');
      const value = valueEl?.textContent?.trim() || '';

      // Try to find pipeline name (often in parent container)
      const pipelineEl = card.closest('[data-testid*="pipeline"], .pipeline, [class*="pipeline"]') ||
                         document.querySelector('[data-testid*="pipeline-name"], .pipeline-name');
      const pipeline = pipelineEl?.textContent?.trim() || '';

      // Try to find stage (often in column header or card)
      const stageEl = card.closest('[data-testid*="stage"], .stage, [class*="stage"]')?.querySelector('[data-testid*="stage-name"], .stage-name, h3, h4') ||
                      card.querySelector('[data-testid*="stage"], .stage');
      const stage = stageEl?.textContent?.trim() || '';

      const contactEl = card.querySelector('[data-testid*="contact"], .contact, [class*="contact"]');
      const primaryContact = contactEl?.textContent?.trim() || '';

      const ownerEl = card.querySelector('[data-testid*="owner"], .owner, [class*="owner"]');
      const dealOwner = ownerEl?.textContent?.trim() || '';

      if (title) {
        const id = generateId('deal', title, value, index);
        deals.push({
          id,
          title,
          value,
          pipeline,
          stage,
          primaryContact,
          dealOwner,
          extractedAt
        });
      }
    } catch (error) {
      console.warn('Error extracting deal from card:', error);
    }
  });

  // Strategy 2: Table view
  if (deals.length === 0) {
    const tableRows = document.querySelectorAll('table tbody tr, [role="row"]');
    tableRows.forEach((row, index) => {
      try {
        const titleEl = row.querySelector('td:first-child, [role="cell"]:first-child');
        const title = titleEl?.textContent?.trim() || '';

        const valueEl = row.querySelector('[data-testid*="value"], .value, td:nth-child(2)');
        const value = valueEl?.textContent?.trim() || '';

        const pipelineEl = row.querySelector('[data-testid*="pipeline"], .pipeline');
        const pipeline = pipelineEl?.textContent?.trim() || '';

        const stageEl = row.querySelector('[data-testid*="stage"], .stage');
        const stage = stageEl?.textContent?.trim() || '';

        const contactEl = row.querySelector('[data-testid*="contact"], .contact');
        const primaryContact = contactEl?.textContent?.trim() || '';

        const ownerEl = row.querySelector('[data-testid*="owner"], .owner');
        const dealOwner = ownerEl?.textContent?.trim() || '';

        if (title) {
          const id = generateId('deal', title, value, index);
          deals.push({
            id,
            title,
            value,
            pipeline,
            stage,
            primaryContact,
            dealOwner,
            extractedAt
          });
        }
      } catch (error) {
        console.warn('Error extracting deal from row:', error);
      }
    });
  }

  return deals;
}

/**
 * Extract tasks from the current page
 */
export function extractTasks(): Task[] {
  const tasks: Task[] = [];
  const extractedAt = Date.now();

  // Strategy 1: Task list items
  const taskItems = document.querySelectorAll('[data-testid*="task"], .task-item, [class*="task-item"], [data-testid*="task-row"]');
  
  taskItems.forEach((item, index) => {
    try {
      // Determine task type
      const typeIndicator = item.textContent?.toLowerCase() || '';
      let type: 'call' | 'email' | 'meeting' | 'other' = 'other';
      if (typeIndicator.includes('call')) type = 'call';
      else if (typeIndicator.includes('email')) type = 'email';
      else if (typeIndicator.includes('meeting')) type = 'meeting';

      const titleEl = item.querySelector('[data-testid*="title"], .title, [class*="title"], h3, h4');
      const title = titleEl?.textContent?.trim() || '';

      const dueDateEl = item.querySelector('[data-testid*="due"], .due-date, [class*="due"], [data-testid*="date"]');
      const dueDate = dueDateEl?.textContent?.trim() || 
                      dueDateEl?.getAttribute('data-date') || 
                      dueDateEl?.getAttribute('title') || '';

      const assigneeEl = item.querySelector('[data-testid*="assignee"], .assignee, [class*="assignee"], [data-testid*="owner"]');
      const assignee = assigneeEl?.textContent?.trim() || '';

      // Try to find linked deal or contact
      const linkedDealEl = item.querySelector('[data-testid*="deal"], .deal, [href*="deal"]');
      const linkedDeal = linkedDealEl?.textContent?.trim() || '';

      const linkedContactEl = item.querySelector('[data-testid*="contact"], .contact, [href*="contact"]');
      const linkedContact = linkedContactEl?.textContent?.trim() || '';

      if (title) {
        const id = generateId('task', title, type, index);
        tasks.push({
          id,
          type,
          title,
          dueDate,
          assignee,
          linkedDeal: linkedDeal || undefined,
          linkedContact: linkedContact || undefined,
          extractedAt
        });
      }
    } catch (error) {
      console.warn('Error extracting task from item:', error);
    }
  });

  // Strategy 2: Table view
  if (tasks.length === 0) {
    const tableRows = document.querySelectorAll('table tbody tr, [role="row"]');
    tableRows.forEach((row, index) => {
      try {
        const titleEl = row.querySelector('td:first-child, [role="cell"]:first-child');
        const title = titleEl?.textContent?.trim() || '';

        const typeEl = row.querySelector('[data-testid*="type"], .type');
        const typeText = typeEl?.textContent?.toLowerCase() || '';
        let type: 'call' | 'email' | 'meeting' | 'other' = 'other';
        if (typeText.includes('call')) type = 'call';
        else if (typeText.includes('email')) type = 'email';
        else if (typeText.includes('meeting')) type = 'meeting';

        const dueDateEl = row.querySelector('[data-testid*="due"], .due-date');
        const dueDate = dueDateEl?.textContent?.trim() || '';

        const assigneeEl = row.querySelector('[data-testid*="assignee"], .assignee');
        const assignee = assigneeEl?.textContent?.trim() || '';

        const linkedDealEl = row.querySelector('[data-testid*="deal"], .deal');
        const linkedDeal = linkedDealEl?.textContent?.trim() || '';

        const linkedContactEl = row.querySelector('[data-testid*="contact"], .contact');
        const linkedContact = linkedContactEl?.textContent?.trim() || '';

        if (title) {
          const id = generateId('task', title, type, index);
          tasks.push({
            id,
            type,
            title,
            dueDate,
            assignee,
            linkedDeal: linkedDeal || undefined,
            linkedContact: linkedContact || undefined,
            extractedAt
          });
        }
      } catch (error) {
        console.warn('Error extracting task from row:', error);
      }
    });
  }

  return tasks;
}

/**
 * Detect if pagination exists and suggest re-extraction
 */
export function detectPagination(): { hasPagination: boolean; currentPage?: number; totalPages?: number; message?: string } {
  // Look for pagination controls
  const paginationEl = document.querySelector('[data-testid*="pagination"], .pagination, [class*="pagination"], [aria-label*="pagination"]');
  
  if (!paginationEl) {
    // Check for "next" or "load more" buttons using valid CSS selectors
    // First try data attributes and aria labels
    const nextButton = document.querySelector('button[aria-label*="next" i], [data-testid*="next" i], button[aria-label*="Next" i]');
    
    // Check all buttons for text content (since :contains() is not valid CSS)
    const allButtons = document.querySelectorAll('button, [role="button"]');
    let foundNextButton = nextButton;
    let foundLoadMoreButton = false;
    
    for (const button of allButtons) {
      const text = button.textContent?.toLowerCase() || '';
      const ariaLabel = button.getAttribute('aria-label')?.toLowerCase() || '';
      const combined = text + ' ' + ariaLabel;
      
      if (!foundNextButton && (combined.includes('next') || combined.includes('→'))) {
        foundNextButton = button;
      }
      if (!foundLoadMoreButton && (combined.includes('load more') || combined.includes('show more'))) {
        foundLoadMoreButton = true;
      }
    }
    
    if (foundNextButton || foundLoadMoreButton) {
      return { 
        hasPagination: true, 
        message: 'Pagination detected. Navigate to other pages and extract again to get all data.' 
      };
    }
    
    return { hasPagination: false };
  }

  // Try to extract page numbers
  const pageNumbers = paginationEl.querySelectorAll('[aria-current="page"], .page-number, [class*="page"]');
  const currentPageText = Array.from(pageNumbers)
    .find(el => el.getAttribute('aria-current') === 'page' || el.classList.contains('active'))
    ?.textContent?.trim();
  
  const currentPage = currentPageText ? parseInt(currentPageText, 10) : undefined;
  
  // Look for total pages indicator
  const totalPagesText = paginationEl.textContent?.match(/(\d+)\s*(?:of|\/)\s*(\d+)/i);
  const totalPages = totalPagesText ? parseInt(totalPagesText[2], 10) : undefined;

  return {
    hasPagination: true,
    currentPage,
    totalPages,
    message: totalPages && currentPage 
      ? `Page ${currentPage} of ${totalPages}. Navigate to other pages and extract again to get all data.`
      : 'Pagination detected. Navigate to other pages and extract again to get all data.'
  };
}

/**
 * Main extraction function - detects view and extracts accordingly
 */
export function extractData(): { contacts: Contact[]; deals: Deal[]; tasks: Task[]; pagination?: ReturnType<typeof detectPagination> } {
  const viewType = detectViewType();

  let contacts: Contact[] = [];
  let deals: Deal[] = [];
  let tasks: Task[] = [];

  switch (viewType) {
    case 'contacts':
      contacts = extractContacts();
      break;
    case 'deals':
      deals = extractDeals();
      break;
    case 'tasks':
      tasks = extractTasks();
      break;
    case 'unknown':
      // Try to extract all types if view is unknown
      contacts = extractContacts();
      deals = extractDeals();
      tasks = extractTasks();
      break;
  }

  const pagination = detectPagination();

  return { contacts, deals, tasks, pagination };
}

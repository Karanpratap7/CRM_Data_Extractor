import React, { useState, useMemo } from 'react';
import { Contact } from '../../storage/storage';

interface ContactsTabProps {
  contacts: Contact[];
  onDelete: (id: string) => void;
}

export default function ContactsTab({ contacts, onDelete }: ContactsTabProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredContacts = useMemo(() => {
    if (!searchQuery.trim()) return contacts;

    const query = searchQuery.toLowerCase();
    return contacts.filter(contact =>
      contact.name.toLowerCase().includes(query) ||
      contact.email.toLowerCase().includes(query) ||
      contact.phone.toLowerCase().includes(query) ||
      contact.tags.some(tag => tag.toLowerCase().includes(query)) ||
      contact.contactOwner.toLowerCase().includes(query)
    );
  }, [contacts, searchQuery]);

  const handleExportCSV = () => {
    const csv = [
      ['Name', 'Email', 'Phone', 'Tags', 'Contact Owner'].join(','),
      ...filteredContacts.map(c =>
        [
          `"${c.name}"`,
          `"${c.email}"`,
          `"${c.phone}"`,
          `"${c.tags.join('; ')}"`,
          `"${c.contactOwner}"`
        ].join(',')
      )
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `contacts_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    const json = JSON.stringify(filteredContacts, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `contacts_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (contacts.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p className="text-lg mb-2">No contacts extracted yet</p>
        <p className="text-sm">Click "Extract Now" to extract contacts from the current page</p>
      </div>
    );
  }

  return (
    <div>
      {/* Search and Export */}
      <div className="mb-4 flex gap-2">
        <input
          type="text"
          placeholder="Search contacts..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={handleExportCSV}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium"
        >
          Export CSV
        </button>
        <button
          onClick={handleExportJSON}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
        >
          Export JSON
        </button>
      </div>

      {/* Results count */}
      <div className="mb-4 text-sm text-gray-600">
        Showing {filteredContacts.length} of {contacts.length} contacts
      </div>

      {/* Contacts List */}
      <div className="space-y-3">
        {filteredContacts.map((contact) => (
          <div
            key={contact.id}
            className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1">{contact.name || 'Unnamed'}</h3>
                <div className="space-y-1 text-sm text-gray-600">
                  {contact.email && (
                    <div>
                      <span className="font-medium">Email:</span> {contact.email}
                    </div>
                  )}
                  {contact.phone && (
                    <div>
                      <span className="font-medium">Phone:</span> {contact.phone}
                    </div>
                  )}
                  {contact.tags.length > 0 && (
                    <div>
                      <span className="font-medium">Tags:</span>{' '}
                      <span className="inline-flex flex-wrap gap-1">
                        {contact.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-xs"
                          >
                            {tag}
                          </span>
                        ))}
                      </span>
                    </div>
                  )}
                  {contact.contactOwner && (
                    <div>
                      <span className="font-medium">Owner:</span> {contact.contactOwner}
                    </div>
                  )}
                </div>
              </div>
              <button
                onClick={() => onDelete(contact.id)}
                className="ml-4 px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredContacts.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No contacts match your search query
        </div>
      )}
    </div>
  );
}

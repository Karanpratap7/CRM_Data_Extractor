import React, { useState, useMemo } from 'react';
import { Deal } from '../../storage/storage';

interface DealsTabProps {
  deals: Deal[];
  onDelete: (id: string) => void;
}

export default function DealsTab({ deals, onDelete }: DealsTabProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDeals = useMemo(() => {
    if (!searchQuery.trim()) return deals;

    const query = searchQuery.toLowerCase();
    return deals.filter(deal =>
      deal.title.toLowerCase().includes(query) ||
      deal.value.toLowerCase().includes(query) ||
      deal.pipeline.toLowerCase().includes(query) ||
      deal.stage.toLowerCase().includes(query) ||
      deal.primaryContact.toLowerCase().includes(query) ||
      deal.dealOwner.toLowerCase().includes(query)
    );
  }, [deals, searchQuery]);

  const handleExportCSV = () => {
    const csv = [
      ['Title', 'Value', 'Pipeline', 'Stage', 'Primary Contact', 'Deal Owner'].join(','),
      ...filteredDeals.map(d =>
        [
          `"${d.title}"`,
          `"${d.value}"`,
          `"${d.pipeline}"`,
          `"${d.stage}"`,
          `"${d.primaryContact}"`,
          `"${d.dealOwner}"`
        ].join(',')
      )
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `deals_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    const json = JSON.stringify(filteredDeals, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `deals_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (deals.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p className="text-lg mb-2">No deals extracted yet</p>
        <p className="text-sm">Click "Extract Now" to extract deals from the current page</p>
      </div>
    );
  }

  return (
    <div>
      {/* Search and Export */}
      <div className="mb-4 flex gap-2">
        <input
          type="text"
          placeholder="Search deals..."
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
        Showing {filteredDeals.length} of {deals.length} deals
      </div>

      {/* Deals List */}
      <div className="space-y-3">
        {filteredDeals.map((deal) => (
          <div
            key={deal.id}
            className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1">{deal.title || 'Untitled Deal'}</h3>
                <div className="space-y-1 text-sm text-gray-600">
                  {deal.value && (
                    <div>
                      <span className="font-medium">Value:</span> {deal.value}
                    </div>
                  )}
                  {deal.pipeline && (
                    <div>
                      <span className="font-medium">Pipeline:</span> {deal.pipeline}
                    </div>
                  )}
                  {deal.stage && (
                    <div>
                      <span className="font-medium">Stage:</span>{' '}
                      <span className="px-2 py-0.5 bg-purple-100 text-purple-800 rounded text-xs">
                        {deal.stage}
                      </span>
                    </div>
                  )}
                  {deal.primaryContact && (
                    <div>
                      <span className="font-medium">Primary Contact:</span> {deal.primaryContact}
                    </div>
                  )}
                  {deal.dealOwner && (
                    <div>
                      <span className="font-medium">Owner:</span> {deal.dealOwner}
                    </div>
                  )}
                </div>
              </div>
              <button
                onClick={() => onDelete(deal.id)}
                className="ml-4 px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredDeals.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No deals match your search query
        </div>
      )}
    </div>
  );
}

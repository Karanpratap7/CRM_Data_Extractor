import React, { useState, useMemo } from 'react';
import { Task } from '../../storage/storage';

interface TasksTabProps {
  tasks: Task[];
  onDelete: (id: string) => void;
}

export default function TasksTab({ tasks, onDelete }: TasksTabProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTasks = useMemo(() => {
    if (!searchQuery.trim()) return tasks;

    const query = searchQuery.toLowerCase();
    return tasks.filter(task =>
      task.title.toLowerCase().includes(query) ||
      task.type.toLowerCase().includes(query) ||
      task.dueDate.toLowerCase().includes(query) ||
      task.assignee.toLowerCase().includes(query) ||
      task.linkedDeal?.toLowerCase().includes(query) ||
      task.linkedContact?.toLowerCase().includes(query)
    );
  }, [tasks, searchQuery]);

  const getTypeColor = (type: Task['type']) => {
    switch (type) {
      case 'call':
        return 'bg-blue-100 text-blue-800';
      case 'email':
        return 'bg-green-100 text-green-800';
      case 'meeting':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleExportCSV = () => {
    const csv = [
      ['Type', 'Title', 'Due Date', 'Assignee', 'Linked Deal', 'Linked Contact'].join(','),
      ...filteredTasks.map(t =>
        [
          `"${t.type}"`,
          `"${t.title}"`,
          `"${t.dueDate}"`,
          `"${t.assignee}"`,
          `"${t.linkedDeal || ''}"`,
          `"${t.linkedContact || ''}"`
        ].join(',')
      )
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tasks_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    const json = JSON.stringify(filteredTasks, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tasks_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (tasks.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p className="text-lg mb-2">No tasks extracted yet</p>
        <p className="text-sm">Click "Extract Now" to extract tasks from the current page</p>
      </div>
    );
  }

  return (
    <div>
      {/* Search and Export */}
      <div className="mb-4 flex gap-2">
        <input
          type="text"
          placeholder="Search tasks..."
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
        Showing {filteredTasks.length} of {tasks.length} tasks
      </div>

      {/* Tasks List */}
      <div className="space-y-3">
        {filteredTasks.map((task) => (
          <div
            key={task.id}
            className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-900">{task.title || 'Untitled Task'}</h3>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${getTypeColor(task.type)}`}>
                    {task.type}
                  </span>
                </div>
                <div className="space-y-1 text-sm text-gray-600">
                  {task.dueDate && (
                    <div>
                      <span className="font-medium">Due Date:</span> {task.dueDate}
                    </div>
                  )}
                  {task.assignee && (
                    <div>
                      <span className="font-medium">Assignee:</span> {task.assignee}
                    </div>
                  )}
                  {task.linkedDeal && (
                    <div>
                      <span className="font-medium">Linked Deal:</span> {task.linkedDeal}
                    </div>
                  )}
                  {task.linkedContact && (
                    <div>
                      <span className="font-medium">Linked Contact:</span> {task.linkedContact}
                    </div>
                  )}
                </div>
              </div>
              <button
                onClick={() => onDelete(task.id)}
                className="ml-4 px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredTasks.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No tasks match your search query
        </div>
      )}
    </div>
  );
}

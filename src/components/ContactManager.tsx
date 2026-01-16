'use client';

import React, { useState, useEffect } from 'react';
import { RefreshCw, Download } from 'lucide-react';
import type { Contact, ContactManagerCallbacks, ContactStatus } from '../types';
import { StatsCards } from './StatsCards';
import { FilterButtons } from './FilterButtons';
import { ContactList } from './ContactList';
import { calculateStats, exportContactsToJSON, exportContactsToCSV, downloadFile } from '../lib/utils';

interface ContactManagerProps {
  /** Backend implementation for loading, updating, and deleting contacts */
  backend: ContactManagerCallbacks;
  
  /** Optional: Show export buttons */
  showExport?: boolean;
  
  /** Optional: Custom CSS classes */
  className?: string;
}

export function ContactManager({ backend, showExport = true, className = '' }: ContactManagerProps) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [currentFilter, setCurrentFilter] = useState<ContactStatus | 'all'>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load contacts on mount
  useEffect(() => {
    loadContacts();
  }, []);

  // Subscribe to real-time updates if available
  useEffect(() => {
    if (!backend.subscribeToUpdates) return;

    const unsubscribe = backend.subscribeToUpdates((updatedContacts) => {
      setContacts(updatedContacts);
    });

    return unsubscribe;
  }, [backend]);

  const loadContacts = async () => {
    try {
      setError(null);
      const loadedContacts = await backend.loadContacts();
      setContacts(loadedContacts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load contacts');
      console.error('Error loading contacts:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadContacts();
    setIsRefreshing(false);
  };

  const handleStatusChange = async (contactId: string, status: ContactStatus) => {
    try {
      await backend.updateStatus(contactId, status);
      
      // Update local state if not using real-time updates
      if (!backend.subscribeToUpdates) {
        setContacts(prevContacts =>
          prevContacts.map(c =>
            c.id === contactId ? { ...c, status, lastUpdated: new Date() } : c
          )
        );
      }
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Failed to update contact status');
    }
  };

  const handleDelete = async (contactId: string) => {
    try {
      await backend.deleteContact(contactId);
      
      // Update local state if not using real-time updates
      if (!backend.subscribeToUpdates) {
        setContacts(prevContacts => prevContacts.filter(c => c.id !== contactId));
      }
    } catch (err) {
      console.error('Error deleting contact:', err);
      alert('Failed to delete contact');
    }
  };

  const handleExportJSON = () => {
    const json = exportContactsToJSON(contacts);
    const filename = `contacts_${new Date().toISOString().split('T')[0]}.json`;
    downloadFile(json, filename, 'application/json');
  };

  const handleExportCSV = () => {
    const csv = exportContactsToCSV(contacts);
    const filename = `contacts_${new Date().toISOString().split('T')[0]}.csv`;
    downloadFile(csv, filename, 'text/csv');
  };

  const stats = calculateStats(contacts);

  if (isLoading) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <RefreshCw className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading contacts...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-700 font-medium mb-4">{error}</p>
          <button
            onClick={loadContacts}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 ${className}`}>
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">📧 Contact Management</h2>
        <p className="text-gray-600">Manage contact form submissions and customer inquiries</p>
      </div>

      <StatsCards stats={stats} />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <FilterButtons currentFilter={currentFilter} onFilterChange={setCurrentFilter} />
        
        <div className="flex gap-2">
          {showExport && (
            <>
              <button
                onClick={handleExportJSON}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                JSON
              </button>
              <button
                onClick={handleExportCSV}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                CSV
              </button>
            </>
          )}
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      <ContactList
        contacts={contacts}
        currentFilter={currentFilter}
        onStatusChange={handleStatusChange}
        onDelete={handleDelete}
      />
    </div>
  );
}

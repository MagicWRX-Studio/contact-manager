import type { Contact, ContactManagerCallbacks, ContactStatus } from '../types';

interface RestBackendConfig {
  baseUrl: string;
  headers?: Record<string, string>;
  /** Poll interval for real-time updates (ms). Default: 30000 (30 seconds) */
  pollInterval?: number;
}

export function createRestBackend(config: RestBackendConfig): ContactManagerCallbacks {
  const { baseUrl, headers = {}, pollInterval = 30000 } = config;

  return {
    loadContacts: async () => {
      const response = await fetch(`${baseUrl}/contacts`, {
        headers: { 'Content-Type': 'application/json', ...headers },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to load contacts: ${response.statusText}`);
      }
      
      const data = await response.json();
      return data.map((contact: any) => ({
        ...contact,
        timestamp: new Date(contact.timestamp),
        lastUpdated: contact.lastUpdated ? new Date(contact.lastUpdated) : undefined,
      }));
    },

    updateStatus: async (contactId: string, status: ContactStatus) => {
      const response = await fetch(`${baseUrl}/contacts/${contactId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ status, lastUpdated: new Date().toISOString() }),
      });
      
      if (!response.ok) {
        throw new Error(`Failed to update contact: ${response.statusText}`);
      }
    },

    deleteContact: async (contactId: string) => {
      const response = await fetch(`${baseUrl}/contacts/${contactId}`, {
        method: 'DELETE',
        headers: { ...headers },
      });
      
      if (!response.ok) {
        throw new Error(`Failed to delete contact: ${response.statusText}`);
      }
    },

    subscribeToUpdates: (callback) => {
      let isActive = true;
      
      const poll = async () => {
        if (!isActive) return;
        
        try {
          const response = await fetch(`${baseUrl}/contacts`, {
            headers: { 'Content-Type': 'application/json', ...headers },
          });
          
          if (response.ok) {
            const data = await response.json();
            const contacts = data.map((contact: any) => ({
              ...contact,
              timestamp: new Date(contact.timestamp),
              lastUpdated: contact.lastUpdated ? new Date(contact.lastUpdated) : undefined,
            }));
            callback(contacts);
          }
        } catch (error) {
          console.error('Polling error:', error);
        }
        
        if (isActive) {
          setTimeout(poll, pollInterval);
        }
      };
      
      // Start polling
      poll();
      
      // Return unsubscribe function
      return () => {
        isActive = false;
      };
    },
  };
}

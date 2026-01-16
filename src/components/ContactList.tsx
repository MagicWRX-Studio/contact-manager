'use client';

import React from 'react';
import type { Contact, ContactStatus } from '../types';
import { ContactCard } from './ContactCard';

interface ContactListProps {
  contacts: Contact[];
  currentFilter: ContactStatus | 'all';
  onStatusChange: (contactId: string, status: ContactStatus) => void;
  onDelete: (contactId: string) => void;
}

export function ContactList({ contacts, currentFilter, onStatusChange, onDelete }: ContactListProps) {
  const filteredContacts = currentFilter === 'all' 
    ? contacts 
    : contacts.filter(c => c.status === currentFilter);

  if (filteredContacts.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-6xl mb-4">📭</div>
        <h3 className="text-xl font-bold text-gray-700 mb-2">No contacts found</h3>
        <p className="text-gray-500">No contact messages match the current filter.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {filteredContacts.map((contact) => (
        <ContactCard
          key={contact.id}
          contact={contact}
          onStatusChange={onStatusChange}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

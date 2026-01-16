'use client';

import React, { useState } from 'react';
import { Mail, Phone, Building2, Calendar, ExternalLink, Trash2 } from 'lucide-react';
import type { Contact, ContactStatus } from '../types';
import { formatDate, formatStatus, truncateText, createMailtoLink } from '../lib/utils';

interface ContactCardProps {
  contact: Contact;
  onStatusChange: (contactId: string, status: ContactStatus) => void;
  onDelete: (contactId: string) => void;
}

export function ContactCard({ contact, onStatusChange, onDelete }: ContactCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!contact) {
    return null;
  }

  const statusColors: Record<ContactStatus, string> = {
    'new': 'border-l-yellow-500 bg-yellow-50',
    'in-progress': 'border-l-cyan-500 bg-cyan-50',
    'resolved': 'border-l-green-500 bg-green-50',
    'archived': 'border-l-gray-500 bg-gray-50',
  };

  const statusBadgeColors: Record<ContactStatus, string> = {
    'new': 'bg-yellow-100 text-yellow-800',
    'in-progress': 'bg-cyan-100 text-cyan-800',
    'resolved': 'bg-green-100 text-green-800',
    'archived': 'bg-gray-100 text-gray-800',
  };

  const handleReply = () => {
    window.open(createMailtoLink(contact), '_blank');
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this contact? This action cannot be undone.')) {
      onDelete(contact.id);
    }
  };

  return (
    <div className={`bg-white rounded-lg border-2 border-gray-200 border-l-4 ${statusColors[contact.status]} p-5 transition-all hover:shadow-md`}>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3 mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-purple-700 mb-1">{contact.name}</h3>
          <div className="flex items-center gap-2 text-gray-600 mb-1">
            <Mail className="w-4 h-4" />
            <span className="text-sm">{contact.email}</span>
          </div>
          {contact.phone && (
            <div className="flex items-center gap-2 text-gray-600 mb-1">
              <Phone className="w-4 h-4" />
              <span className="text-sm">{contact.phone}</span>
            </div>
          )}
          {contact.company && (
            <div className="flex items-center gap-2 text-gray-500">
              <Building2 className="w-4 h-4" />
              <span className="text-sm italic">{contact.company}</span>
            </div>
          )}
        </div>
        
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Calendar className="w-4 h-4" />
            <span>{formatDate(contact.timestamp)}</span>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${statusBadgeColors[contact.status]}`}>
            {formatStatus(contact.status)}
          </span>
        </div>
      </div>

      {/* Subject */}
      <div className="mb-4 p-3 bg-gray-100 rounded-lg">
        <strong className="text-gray-700">Subject:</strong> {contact.subject}
        {contact.projectType && (
          <span className="ml-2 px-2 py-1 bg-blue-600 text-white text-xs rounded-full">
            {contact.projectType}
          </span>
        )}
      </div>

      {/* Message */}
      <div className="mb-4">
        <div className="p-4 bg-gray-50 rounded-lg">
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
            {isExpanded ? contact.message : truncateText(contact.message, 150)}
          </p>
        </div>
        {contact.message.length > 150 && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="mt-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            {isExpanded ? '📖 Show Less' : '📖 Read More'}
          </button>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <select
          value={contact.status}
          onChange={(e) => onStatusChange(contact.id, e.target.value as ContactStatus)}
          className="px-3 py-2 border-2 border-gray-300 rounded-lg bg-white focus:outline-none focus:border-blue-600"
        >
          <option value="new">New</option>
          <option value="in-progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="archived">Archived</option>
        </select>
        
        <button
          onClick={handleReply}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
        >
          <ExternalLink className="w-4 h-4" />
          Reply
        </button>
        
        <button
          onClick={handleDelete}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
        >
          <Trash2 className="w-4 h-4" />
          Delete
        </button>
      </div>
    </div>
  );
}

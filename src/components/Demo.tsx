'use client';

import React from 'react';
import { ContactManager } from '../components/ContactManager';
import { createMockBackend } from '../lib/mockBackend';

export default function ContactManagerDemo() {
  const backend = createMockBackend();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-4">Contact Manager</h2>
        <p className="text-sm text-gray-600 mb-6">
          A full-featured contact management system with status tracking, filtering, and export capabilities.
          Uses mock data for demonstration.
        </p>
      </div>

      <ContactManager backend={backend} />
    </div>
  );
}
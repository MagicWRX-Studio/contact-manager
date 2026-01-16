# @magicwrx/contact-manager

Contact form submission management with status tracking, real-time updates, and export capabilities.

## Features

- 📧 **Contact Management** - Manage contact form submissions with full CRUD operations
- 📊 **Stats Dashboard** - Real-time metrics for total, new, in-progress, and resolved contacts
- 🔄 **Status Workflow** - Track contacts through new → in-progress → resolved → archived
- 🔍 **Filter by Status** - Quick filter buttons with active state highlighting
- 📝 **Message Preview** - Expandable message view with truncation at 150 characters
- 💬 **Reply Integration** - One-click reply via mailto with pre-filled template
- 🗑️ **Delete Protection** - Confirmation dialog before deletion
- 📥 **Export Formats** - Export contacts to JSON or CSV
- ⚡ **Real-time Updates** - Optional subscription for live contact updates
- 🎨 **Responsive Design** - Mobile-friendly with adaptive layouts
- 🔌 **Backend Agnostic** - Use with any backend via callbacks

## Installation

```bash
npm install @magicwrx/contact-manager
```

## Quick Start

```tsx
import { ContactManager, createMockBackend } from '@magicwrx/contact-manager';

export default function ContactsPage() {
  const backend = createMockBackend();
  
  return <ContactManager backend={backend} />;
}
```

## Usage Examples

### With Supabase

```tsx
import { ContactManager } from '@magicwrx/contact-manager';
import { createClient } from '@supabase/supabase-js';
import type { ContactManagerCallbacks, Contact, ContactStatus } from '@magicwrx/contact-manager';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function createSupabaseBackend(): ContactManagerCallbacks {
  return {
    loadContacts: async () => {
      const { data, error } = await supabase
        .from('contacts')
        .select('*')
        .order('timestamp', { ascending: false });
      
      if (error) throw error;
      
      return data.map(contact => ({
        ...contact,
        timestamp: new Date(contact.timestamp),
        lastUpdated: contact.last_updated ? new Date(contact.last_updated) : undefined,
      }));
    },

    updateStatus: async (contactId, status) => {
      const { error } = await supabase
        .from('contacts')
        .update({ 
          status, 
          last_updated: new Date().toISOString() 
        })
        .eq('id', contactId);
      
      if (error) throw error;
    },

    deleteContact: async (contactId) => {
      const { error } = await supabase
        .from('contacts')
        .delete()
        .eq('id', contactId);
      
      if (error) throw error;
    },

    subscribeToUpdates: (callback) => {
      const subscription = supabase
        .channel('contacts')
        .on('postgres_changes', 
          { event: '*', schema: 'public', table: 'contacts' },
          async () => {
            const { data } = await supabase
              .from('contacts')
              .select('*')
              .order('timestamp', { ascending: false });
            
            if (data) {
              callback(data.map(contact => ({
                ...contact,
                timestamp: new Date(contact.timestamp),
                lastUpdated: contact.last_updated ? new Date(contact.last_updated) : undefined,
              })));
            }
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    },
  };
}

export default function ContactsPage() {
  const backend = createSupabaseBackend();
  return <ContactManager backend={backend} />;
}
```

### With REST API

```tsx
import { ContactManager, createRestBackend } from '@magicwrx/contact-manager';

export default function ContactsPage() {
  const backend = createRestBackend({
    baseUrl: 'https://api.example.com',
    headers: {
      'Authorization': `Bearer ${API_TOKEN}`,
    },
    pollInterval: 30000, // Poll every 30 seconds for updates
  });

  return <ContactManager backend={backend} showExport={true} />;
}
```

### Custom Backend

```tsx
import { ContactManager } from '@magicwrx/contact-manager';
import type { ContactManagerCallbacks } from '@magicwrx/contact-manager';

function createCustomBackend(): ContactManagerCallbacks {
  return {
    loadContacts: async () => {
      const response = await fetch('/api/contacts');
      return response.json();
    },

    updateStatus: async (contactId, status) => {
      await fetch(`/api/contacts/${contactId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    },

    deleteContact: async (contactId) => {
      await fetch(`/api/contacts/${contactId}`, {
        method: 'DELETE',
      });
    },

    // Optional: Implement real-time updates
    subscribeToUpdates: (callback) => {
      const ws = new WebSocket('wss://api.example.com/contacts');
      
      ws.onmessage = (event) => {
        const contacts = JSON.parse(event.data);
        callback(contacts);
      };

      return () => ws.close();
    },
  };
}

export default function ContactsPage() {
  const backend = createCustomBackend();
  return <ContactManager backend={backend} />;
}
```

### Using Sub-components

Build a custom layout using individual components:

```tsx
import { 
  StatsCards, 
  FilterButtons, 
  ContactList,
  calculateStats 
} from '@magicwrx/contact-manager';
import { useState, useEffect } from 'react';

export default function CustomContactsPage() {
  const [contacts, setContacts] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    // Load contacts from your backend
    loadContacts().then(setContacts);
  }, []);

  const stats = calculateStats(contacts);

  return (
    <div>
      <h1>My Custom Contacts</h1>
      <StatsCards stats={stats} />
      <FilterButtons currentFilter={filter} onFilterChange={setFilter} />
      <ContactList 
        contacts={contacts}
        currentFilter={filter}
        onStatusChange={handleStatusChange}
        onDelete={handleDelete}
      />
    </div>
  );
}
```

## API Reference

### ContactManager Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `backend` | `ContactManagerCallbacks` | Yes | Backend implementation for data operations |
| `showExport` | `boolean` | No | Show export buttons (default: `true`) |
| `className` | `string` | No | Additional CSS classes |

### ContactManagerCallbacks

```typescript
interface ContactManagerCallbacks {
  /** Load all contacts from backend */
  loadContacts: () => Promise<Contact[]>;
  
  /** Update contact status */
  updateStatus: (contactId: string, status: ContactStatus) => Promise<void>;
  
  /** Delete a contact */
  deleteContact: (contactId: string) => Promise<void>;
  
  /** Optional: Subscribe to real-time updates. Returns unsubscribe function. */
  subscribeToUpdates?: (callback: (contacts: Contact[]) => void) => () => void;
}
```

### Contact Interface

```typescript
interface Contact {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  phone?: string;
  company?: string;
  projectType?: string;
  status: ContactStatus; // 'new' | 'in-progress' | 'resolved' | 'archived'
  timestamp: Date;
  lastUpdated?: Date;
}
```

### ContactStats Interface

```typescript
interface ContactStats {
  total: number;
  new: number;
  inProgress: number;
  resolved: number;
  archived: number;
}
```

## Components

### StatsCards

Display metrics cards for contact statistics.

```tsx
import { StatsCards, calculateStats } from '@magicwrx/contact-manager';

<StatsCards stats={calculateStats(contacts)} />
```

### FilterButtons

Status filter buttons with active state.

```tsx
import { FilterButtons } from '@magicwrx/contact-manager';

<FilterButtons 
  currentFilter={filter}
  onFilterChange={setFilter}
/>
```

### ContactCard

Individual contact card with actions.

```tsx
import { ContactCard } from '@magicwrx/contact-manager';

<ContactCard
  contact={contact}
  onStatusChange={handleStatusChange}
  onDelete={handleDelete}
/>
```

### ContactList

List of contact cards with filtering and empty state.

```tsx
import { ContactList } from '@magicwrx/contact-manager';

<ContactList
  contacts={contacts}
  currentFilter={filter}
  onStatusChange={handleStatusChange}
  onDelete={handleDelete}
/>
```

## Utility Functions

### calculateStats(contacts)

Calculate statistics from contacts array.

```typescript
import { calculateStats } from '@magicwrx/contact-manager';

const stats = calculateStats(contacts);
// { total: 10, new: 3, inProgress: 4, resolved: 2, archived: 1 }
```

### formatStatus(status)

Convert status to display format.

```typescript
import { formatStatus } from '@magicwrx/contact-manager';

formatStatus('in-progress'); // "In Progress"
```

### formatDate(date)

Format date using date-fns.

```typescript
import { formatDate } from '@magicwrx/contact-manager';

formatDate(new Date()); // "Dec 20, 2025 3:45 PM"
```

### exportContactsToJSON(contacts)

Export contacts to JSON string.

```typescript
import { exportContactsToJSON, downloadFile } from '@magicwrx/contact-manager';

const json = exportContactsToJSON(contacts);
downloadFile(json, 'contacts.json', 'application/json');
```

### exportContactsToCSV(contacts)

Export contacts to CSV string.

```typescript
import { exportContactsToCSV, downloadFile } from '@magicwrx/contact-manager';

const csv = exportContactsToCSV(contacts);
downloadFile(csv, 'contacts.csv', 'text/csv');
```

### createMailtoLink(contact)

Generate mailto link with pre-filled reply template.

```typescript
import { createMailtoLink } from '@magicwrx/contact-manager';

const mailtoUrl = createMailtoLink(contact);
window.open(mailtoUrl, '_blank');
```

## Backend Implementations

### Mock Backend

For demos and testing:

```typescript
import { createMockBackend } from '@magicwrx/contact-manager';

const backend = createMockBackend();
// Includes 5 sample contacts
// Simulates occasional new contacts (5% chance every 10s)
```

### REST Backend

For REST APIs with polling:

```typescript
import { createRestBackend } from '@magicwrx/contact-manager';

const backend = createRestBackend({
  baseUrl: 'https://api.example.com',
  headers: {
    'Authorization': 'Bearer token123',
  },
  pollInterval: 30000, // Poll every 30 seconds
});
```

**Expected REST API Endpoints:**

- `GET /contacts` - Return array of contacts
- `PATCH /contacts/:id` - Update contact (accepts `{ status, lastUpdated }`)
- `DELETE /contacts/:id` - Delete contact

## Real-time Updates

Implement `subscribeToUpdates` to enable live contact updates:

```typescript
subscribeToUpdates: (callback) => {
  // Set up real-time connection (WebSocket, Supabase, Firebase, etc.)
  const connection = setupRealTimeConnection();
  
  connection.onUpdate((contacts) => {
    callback(contacts); // Call with updated contacts array
  });

  // Return unsubscribe function
  return () => {
    connection.close();
  };
}
```

The component will:
- Display a refresh button with loading state
- Automatically update the UI when new data arrives
- Clean up subscriptions on unmount

## Styling

The component uses Tailwind CSS classes. Ensure Tailwind is configured in your project.

Custom styling via `className` prop:

```tsx
<ContactManager 
  backend={backend}
  className="max-w-7xl mx-auto p-8"
/>
```

## Data Export

Export functionality is built-in:

- **JSON Export** - Full contact data with metadata
- **CSV Export** - Spreadsheet-compatible format

```typescript
// Export format includes:
{
  generatedAt: "2025-12-20T15:45:00.000Z",
  totalContacts: 10,
  contacts: [...]
}
```

## Status Workflow

Contacts flow through these statuses:

1. **New** - Fresh submission (yellow badge)
2. **In Progress** - Being handled (cyan badge)
3. **Resolved** - Completed (green badge)
4. **Archived** - Historical record (gray badge)

Each status has:
- Color-coded border and badge
- Filter button
- Stats card tracking

## Contact Metadata

Supported fields:

- **Required**: `id`, `name`, `email`, `subject`, `message`, `status`, `timestamp`
- **Optional**: `phone`, `company`, `projectType`, `lastUpdated`

## Error Handling

The component handles:
- Loading states with spinner
- Error states with retry button
- Network failures
- Empty states with helpful messaging

## TypeScript Support

Fully typed with TypeScript. Import types:

```typescript
import type { 
  Contact,
  ContactStatus,
  ContactStats,
  ContactManagerCallbacks,
  ContactExport,
} from '@magicwrx/contact-manager';
```

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile responsive
- Touch-friendly interactions

## Dependencies

- `react` (^18.0.0 || ^19.0.0)
- `lucide-react` (^0.460.0) - Icons
- `date-fns` (^4.1.0) - Date formatting

## License

MIT

## Contributing

Contributions welcome! Please follow the existing code style and include tests.

---

**Package**: `@magicwrx/contact-manager`  
**Version**: 1.0.0  
**Legacy Source**: `contact-manager.js` (626 lines)  
**Modern Output**: 5 components + 2 backend adapters

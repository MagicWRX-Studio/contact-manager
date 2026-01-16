// Main component
export { ContactManager } from './components/ContactManager';

// Sub-components (for custom layouts)
export { StatsCards } from './components/StatsCards';
export { FilterButtons } from './components/FilterButtons';
export { ContactCard } from './components/ContactCard';
export { ContactList } from './components/ContactList';

// Backend implementations
export { createMockBackend } from './lib/mockBackend';
export { createRestBackend } from './lib/restBackend';

// Utilities
export {
  calculateStats,
  formatStatus,
  formatDate,
  truncateText,
  exportContactsToJSON,
  exportContactsToCSV,
  createMailtoLink,
  downloadFile,
} from './lib/utils';

// Types
export type {
  Contact,
  ContactStatus,
  ContactStats,
  ContactManagerCallbacks,
  ContactExport,
} from './types';

export { default } from './components/Demo';

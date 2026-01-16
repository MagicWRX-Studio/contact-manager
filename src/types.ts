export type ContactStatus = 'new' | 'in-progress' | 'resolved' | 'archived';

export interface Contact {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  phone?: string;
  company?: string;
  projectType?: string;
  status: ContactStatus;
  timestamp: Date;
  lastUpdated?: Date;
}

export interface ContactStats {
  total: number;
  new: number;
  inProgress: number;
  resolved: number;
  archived: number;
}

export interface ContactManagerCallbacks {
  /** Load all contacts from backend */
  loadContacts: () => Promise<Contact[]>;
  
  /** Update contact status */
  updateStatus: (contactId: string, status: ContactStatus) => Promise<void>;
  
  /** Delete a contact */
  deleteContact: (contactId: string) => Promise<void>;
  
  /** Optional: Subscribe to real-time updates. Returns unsubscribe function. */
  subscribeToUpdates?: (callback: (contacts: Contact[]) => void) => () => void;
}

export interface ContactExport {
  generatedAt: string;
  totalContacts: number;
  contacts: Contact[];
}

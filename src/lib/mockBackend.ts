import type { Contact, ContactManagerCallbacks } from '../types';

const MOCK_CONTACTS: Contact[] = [
  {
    id: '1',
    name: 'John Smith',
    email: 'john.smith@example.com',
    subject: 'Website Development Inquiry',
    message: 'Hi, I\'m interested in having a custom website developed for my business. We need an e-commerce platform with inventory management. Can you provide a quote?',
    phone: '(555) 123-4567',
    company: 'Smith Enterprises',
    projectType: 'Website Development',
    status: 'new',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    email: 'sarah.j@techcorp.com',
    subject: 'Mobile App Development',
    message: 'We are looking for a team to develop a mobile application for both iOS and Android. The app will be a social networking platform with real-time messaging.',
    phone: '(555) 234-5678',
    company: 'TechCorp Solutions',
    projectType: 'Mobile App',
    status: 'in-progress',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
    lastUpdated: new Date(Date.now() - 1 * 60 * 60 * 1000),
  },
  {
    id: '3',
    name: 'Michael Chen',
    email: 'mchen@designstudio.com',
    subject: 'UI/UX Design Services',
    message: 'Looking for a designer to help with our new SaaS product. Need complete UI/UX redesign including wireframes and prototypes.',
    company: 'Design Studio',
    projectType: 'Design',
    status: 'resolved',
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    lastUpdated: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
  },
  {
    id: '4',
    name: 'Emily Rodriguez',
    email: 'emily.r@startupco.io',
    subject: 'Technical Support Request',
    message: 'We\'re experiencing issues with our deployed application. Users are reporting slow load times and occasional errors. Need urgent assistance.',
    phone: '(555) 345-6789',
    company: 'StartupCo',
    projectType: 'Support',
    status: 'in-progress',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    lastUpdated: new Date(Date.now() - 1 * 60 * 60 * 1000),
  },
  {
    id: '5',
    name: 'David Williams',
    email: 'dwilliams@consulting.com',
    subject: 'Partnership Opportunity',
    message: 'I represent a consulting firm interested in partnering with development teams. Would love to discuss potential collaboration opportunities.',
    phone: '(555) 456-7890',
    company: 'Williams Consulting',
    status: 'archived',
    timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
    lastUpdated: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
  },
];

// In-memory storage for runtime modifications
let contacts = [...MOCK_CONTACTS];
let subscribers: Array<(contacts: Contact[]) => void> = [];

function notifySubscribers() {
  subscribers.forEach(callback => callback([...contacts]));
}

export function createMockBackend(): ContactManagerCallbacks {
  return {
    loadContacts: async () => {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));
      return [...contacts];
    },

    updateStatus: async (contactId, status) => {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const contact = contacts.find(c => c.id === contactId);
      if (contact) {
        contact.status = status;
        contact.lastUpdated = new Date();
        notifySubscribers();
      }
    },

    deleteContact: async (contactId) => {
      await new Promise(resolve => setTimeout(resolve, 300));
      contacts = contacts.filter(c => c.id !== contactId);
      notifySubscribers();
    },

    subscribeToUpdates: (callback) => {
      subscribers.push(callback);
      
      // Simulate occasional new contacts
      const interval = setInterval(() => {
        if (Math.random() > 0.95) { // 5% chance every interval
          const newContact: Contact = {
            id: `new-${Date.now()}`,
            name: 'New Contact',
            email: 'new@example.com',
            subject: 'New Inquiry',
            message: 'This is a simulated new contact for testing real-time updates.',
            status: 'new',
            timestamp: new Date(),
          };
          contacts.unshift(newContact);
          notifySubscribers();
        }
      }, 10000); // Check every 10 seconds

      // Return unsubscribe function
      return () => {
        subscribers = subscribers.filter(cb => cb !== callback);
        clearInterval(interval);
      };
    },
  };
}

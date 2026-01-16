import { format } from 'date-fns';
import type { Contact, ContactStats, ContactStatus } from '../types';

export function calculateStats(contacts: Contact[]): ContactStats {
  return {
    total: contacts.length,
    new: contacts.filter(c => c.status === 'new').length,
    inProgress: contacts.filter(c => c.status === 'in-progress').length,
    resolved: contacts.filter(c => c.status === 'resolved').length,
    archived: contacts.filter(c => c.status === 'archived').length,
  };
}

export function formatStatus(status: ContactStatus): string {
  const statusMap: Record<ContactStatus, string> = {
    'new': 'New',
    'in-progress': 'In Progress',
    'resolved': 'Resolved',
    'archived': 'Archived',
  };
  return statusMap[status];
}

export function formatDate(date: Date): string {
  return format(date, 'MMM d, yyyy h:mm a');
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

export function exportContactsToJSON(contacts: Contact[]): string {
  const exportData = {
    generatedAt: new Date().toISOString(),
    totalContacts: contacts.length,
    contacts: contacts,
  };
  return JSON.stringify(exportData, null, 2);
}

export function exportContactsToCSV(contacts: Contact[]): string {
  const headers = ['ID', 'Name', 'Email', 'Subject', 'Message', 'Phone', 'Company', 'Project Type', 'Status', 'Timestamp'];
  const rows = contacts.map(contact => [
    contact.id,
    contact.name,
    contact.email,
    contact.subject,
    contact.message.replace(/[\n\r]/g, ' '), // Remove newlines
    contact.phone || '',
    contact.company || '',
    contact.projectType || '',
    contact.status,
    contact.timestamp.toISOString(),
  ]);
  
  return [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
  ].join('\n');
}

export function createMailtoLink(contact: Contact): string {
  const subject = `Re: ${contact.subject}`;
  const body = `Hi ${contact.name},\n\nThank you for contacting us!\n\n`;
  return `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  
  URL.revokeObjectURL(url);
}

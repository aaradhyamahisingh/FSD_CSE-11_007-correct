export default { name: 'FixDesk', color: '#8a3b12', tagline: 'Raise a campus complaint and follow it until it is fixed.', chartTitle: 'Tickets by priority',
  pages: [
    { key: 'tickets', title: 'Tickets', addLabel: 'Raise ticket', create: 'any', update: 'admin', remove: 'admin', filter: ['Open', 'In progress', 'Resolved'],
      columns: [{ key: 'title', label: 'Title' }, { key: 'category', label: 'Category' }, { key: 'priority', label: 'Priority' }, { key: 'description', label: 'Details' }, { key: 'status', label: 'Status' }, { key: 'assignee', label: 'Assigned to' }],
      fields: [{ key: 'title', label: 'Title' }, { key: 'category', label: 'Category' }, { key: 'priority', label: 'Priority', options: ['Low', 'Medium', 'High'] }, { key: 'description', label: 'Details', type: 'textarea' },
        { key: 'status', label: 'Status', options: ['Open', 'In progress', 'Resolved'], default: 'Open', adminOnly: true }, { key: 'assignee', label: 'Assigned to', optional: true, adminOnly: true }] },
    { key: 'replies', title: 'Replies', addLabel: 'Add reply', create: 'any', remove: 'admin',
      columns: [{ key: 'ticket.title', label: 'Ticket' }, { key: 'owner.name', label: 'From' }, { key: 'message', label: 'Message' }],
      fields: [{ key: 'ticket', label: 'Ticket', ref: 'tickets' }, { key: 'message', label: 'Message', type: 'textarea' }] }
  ] };

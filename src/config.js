export default { name: 'CampusPass', color: '#7a2e5d', tagline: 'Find a college event and hold your seat.', chartTitle: 'Seats booked per event',
  pages: [
    { key: 'events', title: 'Events', addLabel: 'Add event', create: 'admin', update: 'admin', remove: 'admin',
      columns: [{ key: 'title', label: 'Event' }, { key: 'venue', label: 'Venue' }, { key: 'date', label: 'Date', type: 'date' }, { key: 'booked', label: 'Booked' }, { key: 'seats', label: 'Seats' }],
      fields: [{ key: 'title', label: 'Event name' }, { key: 'venue', label: 'Venue' }, { key: 'date', label: 'Date', type: 'date' }, { key: 'seats', label: 'Seats', type: 'number', min: 1 }] },
    { key: 'registrations', title: 'Registrations', addLabel: 'Register for event', create: 'any', remove: 'any',
      columns: [{ key: 'event.title', label: 'Event' }, { key: 'attendee', label: 'Attendee' }, { key: 'phone', label: 'Phone' }],
      fields: [{ key: 'event', label: 'Event', ref: 'events' }, { key: 'attendee', label: 'Attendee name' }, { key: 'phone', label: 'Phone (10 digits)', type: 'tel' }] }
  ] };

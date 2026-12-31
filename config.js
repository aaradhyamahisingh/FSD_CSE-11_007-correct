export default { name: 'ShelfKeeper', color: '#1f5f5b', tagline: 'Track every book, who has it, and when it is due.', chartTitle: 'Copies by category',
  pages: [
    { key: 'books', title: 'Books', addLabel: 'Add book', create: 'admin', update: 'admin', remove: 'admin',
      columns: [{ key: 'title', label: 'Title' }, { key: 'author', label: 'Author' }, { key: 'category', label: 'Category' }, { key: 'available', label: 'Available' }, { key: 'copies', label: 'Copies' }],
      fields: [{ key: 'title', label: 'Title' }, { key: 'author', label: 'Author' }, { key: 'category', label: 'Category' }, { key: 'copies', label: 'Copies', type: 'number' }] },
    { key: 'loans', title: 'Issued books', addLabel: 'Issue book', create: 'admin', filter: ['Issued', 'Returned'], action: { who: 'admin', label: 'Return', doneWhen: 'Returned' },
      columns: [{ key: 'book.title', label: 'Book' }, { key: 'borrowerEmail', label: 'Borrower' }, { key: 'dueDate', label: 'Due', type: 'date' }, { key: 'status', label: 'Status' }, { key: 'fine', label: 'Fine (₹)' }],
      fields: [{ key: 'book', label: 'Book', ref: 'books' }, { key: 'borrowerEmail', label: 'Borrower email', type: 'email' }, { key: 'dueDate', label: 'Due date', type: 'date' }] }
  ] };

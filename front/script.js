const API_BASE = window.location.protocol === 'file:' ? 'http://localhost:3000' : '';
const BOOKS_URL = `${API_BASE}/api/books`;
const bookForm = document.getElementById('bookForm');
const formStatus = document.getElementById('formStatus');
const activeBooks = document.getElementById('activeBooks');
const returnedBooks = document.getElementById('returnedBooks');
const activeStatus = document.getElementById('activeStatus');
const returnedStatus = document.getElementById('returnedStatus');
const activeCount = document.getElementById('activeCount');
const returnedCount = document.getElementById('returnedCount');

function localDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function prettyDate(value) {
    return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
        year: 'numeric', month: 'short', day: 'numeric'
    });
}

function amount(value) {
    return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(Number(value));
}

function makeCard(book, isReturned) {
    const card = document.createElement('article');
    card.className = `book-card${isReturned ? ' book-card-returned' : ''}`;
    const top = document.createElement('div');
    top.className = 'book-card-top';
    const title = document.createElement('h3');
    title.textContent = book.title;
    const badge = document.createElement('span');
    badge.className = isReturned ? 'badge badge-returned' : book.overdueDays ? 'badge badge-overdue' : 'badge badge-active';
    badge.textContent = isReturned ? 'Returned' : book.overdueDays ? 'Overdue' : 'Borrowed';
    top.append(title, badge);

    const dates = document.createElement('dl');
    dates.className = 'book-dates';
    for (const [label, value] of [['Borrowed', book.borrowDate], ['Due back', book.returnDate]]) {
        const group = document.createElement('div');
        const dt = document.createElement('dt');
        const dd = document.createElement('dd');
        dt.textContent = label;
        dd.textContent = prettyDate(value);
        group.append(dt, dd);
        dates.append(group);
    }
    card.append(top, dates);

    if (isReturned) {
        const note = document.createElement('p');
        note.className = 'return-note';
        note.textContent = book.finePaid
            ? `Returned ${prettyDate(book.returnedAt)} · fine paid: ${amount(book.finePaidAmount)}`
            : `Returned ${prettyDate(book.returnedAt)} · no fine paid`;
        card.append(note);
    } else {
        const footer = document.createElement('div');
        footer.className = 'book-card-footer';
        const fine = document.createElement('p');
        fine.className = book.overdueDays ? 'fine-note fine-note-due' : 'fine-note';
        if (book.overdueDays) {
            fine.textContent = `Fine: ${amount(book.fineAmount)} (${book.overdueDays} overdue ${book.overdueDays === 1 ? 'day' : 'days'} × ${amount(book.finePerDay)}/day)`;
        } else {
            fine.textContent = `Daily fine if overdue: ${amount(book.finePerDay)}`;
        }
        const button = document.createElement('button');
        button.type = 'button';
        button.className = book.overdueDays ? 'button button-warning' : 'button button-primary';
        button.textContent = book.overdueDays ? `Pay fine ${amount(book.fineAmount)} & return` : 'Return book';
        button.addEventListener('click', () => returnBook(book.id, button));
        footer.append(fine, button);
        card.append(footer);
    }
    return card;
}

async function loadBooks() {
    activeStatus.textContent = 'Loading books…';
    returnedStatus.textContent = '';
    activeBooks.replaceChildren();
    returnedBooks.replaceChildren();
    try {
        const response = await fetch(BOOKS_URL);
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.message || 'Could not load books.');
        const active = data.books.filter(book => !book.returned);
        const returned = data.books.filter(book => book.returned);
        activeCount.textContent = active.length;
        returnedCount.textContent = returned.length;

        activeStatus.textContent = active.length ? '' : 'No books are currently borrowed.';
        returnedStatus.textContent = returned.length ? '' : 'Returned books will appear here.';
        for (const book of active) activeBooks.append(makeCard(book, false));
        for (const book of returned) returnedBooks.append(makeCard(book, true));
    } catch (error) {
        activeStatus.textContent = `${error.message} Make sure the server and MySQL are running.`;
        returnedStatus.textContent = '';
    }
}

async function returnBook(id, button) {
    button.disabled = true;
    try {
        const response = await fetch(`${BOOKS_URL}/${id}/return`, { method: 'POST' });
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.message || 'Could not return this book.');
        formStatus.textContent = data.finePaid
            ? `Fine paid and “${data.book.title}” marked returned.`
            : `“${data.book.title}” marked returned.`;
        await loadBooks();
    } catch (error) {
        formStatus.textContent = error.message;
        button.disabled = false;
    }
}

bookForm.addEventListener('submit', async event => {
    event.preventDefault();
    const submitButton = bookForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    formStatus.textContent = 'Saving book…';
    const payload = {
        title: document.getElementById('title').value,
        borrowDate: document.getElementById('borrowDate').value,
        returnDate: document.getElementById('returnDate').value,
        finePerDay: Number(document.getElementById('finePerDay').value)
    };
    try {
        const response = await fetch(BOOKS_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.message || 'Could not add the book.');
        bookForm.reset();
        setDefaultDates();
        formStatus.textContent = 'Borrowed book added.';
        await loadBooks();
    } catch (error) {
        formStatus.textContent = error.message;
    } finally {
        submitButton.disabled = false;
    }
});

function setDefaultDates() {
    const today = new Date();
    const due = new Date(today);
    due.setDate(due.getDate() + 14);
    document.getElementById('borrowDate').value = localDate(today);
    document.getElementById('returnDate').value = localDate(due);
}

document.getElementById('refreshBtn').addEventListener('click', loadBooks);
setDefaultDates();
loadBooks();

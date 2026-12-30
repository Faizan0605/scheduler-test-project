const BorrowedBook = require('../models/borrowedBook');
const { getOverdueInfo } = require('../util/fines');

function isDateOnly(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

exports.getBooks = async (req, res) => {
    try {
        const books = await BorrowedBook.findAll({ order: [['returned', 'ASC'], ['returnDate', 'ASC'], ['id', 'DESC']] });
        const today = new Date().toISOString().slice(0, 10);
        const records = books.map(book => {
            const record = book.toJSON();
            const overdue = record.returned ? { overdueDays: 0, fineAmount: 0 } : getOverdueInfo(record.returnDate, record.finePerDay, today);
            return { ...record, ...overdue };
        });
        return res.status(200).json({ success: true, books: records, today });
    } catch (err) {
        console.error('Failed to load borrowed books:', err.message);
        return res.status(500).json({ success: false, message: 'Could not load borrowed books.' });
    }
};

exports.addBook = async (req, res) => {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const borrowDate = req.body.borrowDate;
    const returnDate = req.body.returnDate;
    const finePerDay = Number(req.body.finePerDay);
    if (!title || title.length > 200 || !isDateOnly(borrowDate) || !isDateOnly(returnDate) || !Number.isFinite(finePerDay) || finePerDay < 0) {
        return res.status(400).json({ success: false, message: 'Enter a book title, valid dates, and a non-negative daily fine amount.' });
    }
    if (returnDate <= borrowDate) {
        return res.status(400).json({ success: false, message: 'The return date must be after the borrow date.' });
    }
    try {
        const book = await BorrowedBook.create({ title, borrowDate, returnDate, finePerDay });
        return res.status(201).json({ success: true, book });
    } catch (err) {
        console.error('Failed to add borrowed book:', err.message);
        return res.status(500).json({ success: false, message: 'Could not add the borrowed book.' });
    }
};

exports.returnBook = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ success: false, message: 'Invalid book id.' });
    }
    try {
        const book = await BorrowedBook.findByPk(id);
        if (!book) return res.status(404).json({ success: false, message: 'Borrowed book not found.' });
        if (book.returned) return res.status(409).json({ success: false, message: 'This book has already been returned.' });

        const today = new Date().toISOString().slice(0, 10);
        const { overdueDays, fineAmount } = getOverdueInfo(book.returnDate, book.finePerDay, today);
        const [updated] = await BorrowedBook.update({
            returned: true,
            returnedAt: today,
            finePaid: fineAmount > 0,
            finePaidAmount: fineAmount
        }, { where: { id, returned: false } });

        if (!updated) return res.status(409).json({ success: false, message: 'This book has already been returned.' });
        const returnedBook = await BorrowedBook.findByPk(id);
        return res.status(200).json({ success: true, book: returnedBook, finePaid: fineAmount > 0, fineAmount, overdueDays });
    } catch (err) {
        console.error('Failed to return borrowed book:', err.message);
        return res.status(500).json({ success: false, message: 'Could not return this book.' });
    }
};

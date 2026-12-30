function getOverdueInfo(returnDate, finePerDay, today = new Date().toISOString().slice(0, 10)) {
    const due = Date.parse(`${returnDate}T00:00:00Z`);
    const current = Date.parse(`${today}T00:00:00Z`);
    const overdueDays = Math.max(0, Math.floor((current - due) / 86400000));
    return { overdueDays, fineAmount: Number((overdueDays * Number(finePerDay)).toFixed(2)) };
}

module.exports = { getOverdueInfo };

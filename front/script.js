const API_BASE = window.location.protocol === 'file:' ? 'http://localhost:3000' : '';
const API_URL = `${API_BASE}/api/slots`;
const slotList = document.getElementById('slotList');
const statusText = document.getElementById('status');
const refreshBtn = document.getElementById('refreshBtn');
const slotForm = document.getElementById('slotForm');
const bookingDialog = document.getElementById('bookingDialog');
const bookingForm = document.getElementById('bookingForm');
const bookingStatus = document.getElementById('bookingStatus');
const bookingsList = document.getElementById('bookingsList');
const bookingsStatus = document.getElementById('bookingsStatus');
let selectedSlotId = null;

function formatTime(value) {
    const [hours, minutes] = value.split(':').map(Number);
    return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })
        .format(new Date(2000, 0, 1, hours, minutes));
}

async function loadSlots() {
    statusText.textContent = 'Loading available times…';
    slotList.replaceChildren();
    try {
        const response = await fetch(API_URL);
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.message || 'Could not load slots.');
        if (!data.availableSlots.length) {
            statusText.textContent = 'No times have been added yet.';
            return;
        }
        statusText.textContent = '';
        for (const slot of data.availableSlots) {
            const row = document.createElement('article');
            row.className = 'slot-row';
            const info = document.createElement('div');
            const time = document.createElement('h3');
            time.textContent = formatTime(slot.time);
            const count = document.createElement('p');
            count.textContent = slot.slots > 0
                ? `${slot.slots} ${slot.slots === 1 ? 'place' : 'places'} available`
                : 'Fully booked';
            info.append(time, count);
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = 'Book';
            button.disabled = slot.slots < 1;
            button.addEventListener('click', () => {
                selectedSlotId = slot.id;
                bookingStatus.textContent = '';
                bookingForm.reset();
                bookingDialog.showModal();
            });
            row.append(info, button);
            slotList.append(row);
        }
    } catch (error) {
        statusText.textContent = `${error.message} Make sure the server and MySQL are running.`;
    }
}

async function loadBookings() {
    bookingsStatus.textContent = 'Loading bookings…';
    bookingsList.replaceChildren();
    try {
        const response = await fetch(`${API_BASE}/api/bookings`);
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.message || 'Could not load bookings.');
        if (!data.bookings.length) {
            bookingsStatus.textContent = 'No users have booked a slot yet.';
            return;
        }
        bookingsStatus.textContent = '';
        for (const booking of data.bookings) {
            const row = document.createElement('article');
            row.className = 'booking-row';
            const info = document.createElement('div');
            const name = document.createElement('h3');
            name.textContent = booking.name;
            const time = document.createElement('p');
            time.textContent = formatTime(booking.time);
            info.append(name, time);
            const link = document.createElement('a');
            link.href = 'https://meet.google.com/abc-defg-hij';
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.textContent = 'Example Google Meet link';
            row.append(info, link);
            bookingsList.append(row);
        }
    } catch (error) {
        bookingsStatus.textContent = error.message;
    }
}

async function bookSlot(id, name, email) {
    try {
        const response = await fetch(`${API_URL}/${id}/book`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email })
        });
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.message || 'Could not book this time.');
        statusText.textContent = `Booked ${formatTime(data.slot.time)}.`;
        bookingDialog.close();
        await loadSlots();
        await loadBookings();
    } catch (error) {
        bookingStatus.textContent = error.message;
    }
}

bookingForm.addEventListener('submit', async event => {
    event.preventDefault();
    const confirmButton = document.getElementById('confirmBooking');
    confirmButton.disabled = true;
    bookingStatus.textContent = 'Saving booking…';
    try {
        await bookSlot(
            selectedSlotId,
            document.getElementById('userName').value,
            document.getElementById('userEmail').value
        );
    } catch (error) {
        bookingStatus.textContent = error.message;
    } finally {
        confirmButton.disabled = false;
    }
});

document.getElementById('cancelBooking').addEventListener('click', () => bookingDialog.close());

slotForm.addEventListener('submit', async event => {
    event.preventDefault();
    const formData = new FormData(slotForm);
    const payload = { time: formData.get('time'), slots: Number(formData.get('slots')) };
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.message || 'Could not add slot.');
        slotForm.reset();
        document.getElementById('slots').value = 1;
        await loadSlots();
    } catch (error) {
        statusText.textContent = error.message;
    }
});

refreshBtn.addEventListener('click', loadSlots);
document.getElementById('refreshBookingsBtn').addEventListener('click', loadBookings);
loadSlots();
loadBookings();

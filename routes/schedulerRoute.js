const express = require('express');
const schedulerController = require('../controllers/schedulerController');

const router = express.Router();

router.get('/slots', schedulerController.getAvailableSlots);
router.get('/bookings', schedulerController.getBookings);
router.post('/slots', schedulerController.createSlot);
router.post('/slots/:id/book', schedulerController.bookSlot);

module.exports = router;

const Scheduler = require('../models/scheduler');
const User = require('../models/user');
const sequelize = require('../util/database');
const { Op, literal } = require('sequelize');

exports.getAvailableSlots = async (req, res) => {
    try {
        const availableSlots = await Scheduler.findAll({
            attributes: ['id', 'time', 'slots'],
            order: [['time', 'ASC']]
        });

        res.status(200).json({ success: true, count: availableSlots.length, availableSlots });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Could not load available slots.' });
    }
};

exports.getBookings = async (req, res) => {
    try {
        const bookings = await User.findAll({
            attributes: ['id', 'name', 'time'],
            order: [['time', 'ASC'], ['name', 'ASC']]
        });
        return res.status(200).json({ success: true, count: bookings.length, bookings });
    } catch (err) {
        return res.status(500).json({ success: false, message: 'Could not load bookings.' });
    }
};

exports.createSlot = async (req, res) => {
    const { time, slots } = req.body;
    if (typeof time !== 'string' || !/^\d{2}:\d{2}(:\d{2})?$/.test(time) || !Number.isInteger(slots) || slots < 0) {
        return res.status(400).json({ success: false, message: 'Provide a time in HH:MM format and a non-negative integer slot count.' });
    }

    try {
        const slot = await Scheduler.create({ time, slots });
        return res.status(201).json({ success: true, slot });
    } catch (err) {
        if (err.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ success: false, message: 'A slot already exists at that time.' });
        }
        return res.status(500).json({ success: false, message: 'Could not create the slot.' });
    }
};

exports.bookSlot = async (req, res) => {
    const id = Number(req.params.id);
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({ success: false, message: 'Invalid slot id.' });
    }
    if (!name || !email) {
        return res.status(400).json({ success: false, message: 'Name and email are required.' });
    }

    try {
        const result = await sequelize.transaction(async transaction => {
            const scheduler = await Scheduler.findByPk(id, { transaction });
            if (!scheduler) return { status: 404, message: 'Slot not found.' };

            const [updated] = await Scheduler.update(
                { slots: literal('slots - 1') },
                { where: { id, slots: { [Op.gt]: 0 } }, transaction }
            );
            if (!updated) {
                return { status: 409, message: 'That time slot is full.' };
            }
            const user = await User.create({ name, email, time: scheduler.time, schedulerId: scheduler.id }, { transaction });
            const slot = await Scheduler.findByPk(id, { attributes: ['id', 'time', 'slots'], transaction });
            return { status: 200, user, slot };
        });

        if (result.message) {
            return res.status(result.status).json({ success: false, message: result.message });
        }
        return res.status(200).json({ success: true, user: result.user, slot: result.slot });
    } catch (err) {
        if (err.name === 'SequelizeValidationError') {
            return res.status(400).json({ success: false, message: 'Enter a valid email address.' });
        }
        return res.status(500).json({ success: false, message: 'Could not book the slot.' });
    }
};

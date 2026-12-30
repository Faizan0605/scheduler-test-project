const { DataTypes } = require('sequelize');
const sequelize = require('../util/database');

const Scheduler = sequelize.define('scheduler', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        allowNull: false,
        unique: true,
        primaryKey: true
    },

    time: {
        type: DataTypes.TIME,
        allowNull: false,
        unique: true
    },

    slots: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    },

    
});

module.exports = Scheduler;
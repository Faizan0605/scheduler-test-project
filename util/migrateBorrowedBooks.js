const { DataTypes } = require('sequelize');
const sequelize = require('./database');
const BorrowedBook = require('../models/borrowedBook');

async function migrateBorrowedBooks() {
    const queryInterface = sequelize.getQueryInterface();
    const table = BorrowedBook.getTableName();
    const columns = await queryInterface.describeTable(table);
    const additions = {
        finePerDay: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
        returned: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        finePaid: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        finePaidAmount: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
        returnedAt: { type: DataTypes.DATEONLY, allowNull: true }
    };

    for (const [name, definition] of Object.entries(additions)) {
        if (!columns[name]) await queryInterface.addColumn(table, name, definition);
    }
}

module.exports = migrateBorrowedBooks;

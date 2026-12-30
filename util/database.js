require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
    process.env.DB_NAME || 'testschema',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || '',
    {
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT || 3306),
        dialect: 'mysql',
        logging: false
    }
);

async function ensureDatabase() {
    const databaseName = process.env.DB_NAME || 'testschema';
    if (!/^[A-Za-z0-9_$-]+$/.test(databaseName)) {
        throw new Error('DB_NAME contains unsupported characters.');
    }
    const admin = new Sequelize(
        '',
        process.env.DB_USER || 'root',
        process.env.DB_PASSWORD || '',
        {
            host: process.env.DB_HOST || 'localhost',
            port: Number(process.env.DB_PORT || 3306),
            dialect: 'mysql',
            logging: false
        }
    );
    try {
        await admin.authenticate();
        await admin.query(`CREATE DATABASE IF NOT EXISTS \`${databaseName}\``);
    } finally {
        await admin.close();
    }
}

module.exports = sequelize;
module.exports.ensureDatabase = ensureDatabase;

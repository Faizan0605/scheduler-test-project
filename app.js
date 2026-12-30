const express = require('express');
const cors = require('cors');
const path = require('path');
const sequelize = require('./util/database');
require('./models/associations');
const schedulerRoute = require('./routes/schedulerRoute');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'front')));

app.get('/api/health', (req, res) => res.json({ success: true }));
app.use('/api', schedulerRoute);

const port = Number(process.env.PORT || 3000);

async function start() {
    try {
        await sequelize.ensureDatabase();
        await sequelize.authenticate();
        await sequelize.sync();
        app.listen(port, () => console.log(`Scheduler is running at http://localhost:${port}`));
    } catch (err) {
        console.error('Could not start the scheduler. Check the MySQL connection and database settings.', err.message);
        process.exitCode = 1;
    }
}

if (require.main === module) start();

module.exports = app;

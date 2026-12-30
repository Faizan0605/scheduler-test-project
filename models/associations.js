const User = require('./user');
const Scheduler = require('./scheduler');

Scheduler.hasMany(User, { foreignKey: { name: 'schedulerId', allowNull: false }, as: 'bookings' });
User.belongsTo(Scheduler, { foreignKey: { name: 'schedulerId', allowNull: false }, as: 'scheduler' });

module.exports = { User, Scheduler };

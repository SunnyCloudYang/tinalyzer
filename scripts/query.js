const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const Event = require('../src/models/Event');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {});
    console.log('MongoDB connected for script');
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
};

const getTotalUsers = async () => {
  const count = await Event.distinct('uid').countDocuments();
  console.log(`Total unique users: ${count}`);
};

const getDAU = async (date) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);

  const count = await Event.distinct('uid', {
    received_at: { $gte: start, $lte: end },
  }).countDocuments();
  console.log(`DAU for ${date}: ${count}`);
};

const main = async () => {
  await connectDB();
  await getTotalUsers();
  const today = new Date().toISOString().split('T')[0];
  await getDAU(today);
  mongoose.connection.close();
};

main();

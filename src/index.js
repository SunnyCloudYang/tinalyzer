const express = require('express');
require('dotenv').config();
const connectDB = require('./db');

// Connect to MongoDB
connectDB();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Tinalyzer server is running!');
});

// API routes
const eventRoutes = require('./routes/events');
const statsRoutes = require('./routes/stats');
app.use('/api/v1', eventRoutes);
app.use('/api/v1/stats', statsRoutes);


app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});

const express = require('express');
const router = express.Router();
const Event = require('../models/Event');

// Middleware for date validation
const validateDates = (req, res, next) => {
  const { startDate, endDate } = req.query;
  if (!startDate || !endDate) {
    return res.status(400).json({ error: 'startDate and endDate are required' });
  }
  if (isNaN(new Date(startDate)) || isNaN(new Date(endDate))) {
    return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD.' });
  }
  next();
};

/**
 * GET /api/v1/stats/summary
 * Provides a summary of total users and DAU for the last 24 hours.
 */
router.get('/summary', async (req, res) => {
  try {
    const totalUsers = await Event.distinct('uid').countDocuments();

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const dau = await Event.distinct('uid', {
      received_at: { $gte: yesterday },
    }).countDocuments();

    res.json({ totalUsers, dau });
  } catch (err) {
    res.status(500).json({ error: 'server_error' });
  }
});

/**
 * GET /api/v1/stats/dau-trend
 * Provides daily active users trend over a specified date range.
 * Query params: startDate, endDate (YYYY-MM-DD)
 */
router.get('/dau-trend', validateDates, async (req, res) => {
  try {
    const startDate = new Date(req.query.startDate);
    startDate.setUTCHours(0, 0, 0, 0);
    const endDate = new Date(req.query.endDate);
    endDate.setUTCHours(23, 59, 59, 999);

    const trend = await Event.aggregate([
      { $match: { received_at: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$received_at', timezone: 'UTC' } },
            uid: '$uid',
          },
        },
      },
      { $group: { _id: '$_id.date', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, date: '$_id', count: 1 } },
    ]);

    res.json(trend);
  } catch (err) {
    res.status(500).json({ error: 'server_error' });
  }
});

/**
 * GET /api/v1/stats/version-distribution
 * Provides the distribution of unique users across different versions.
 */
router.get('/version-distribution', async (req, res) => {
  try {
    const distribution = await Event.aggregate([
      { $group: { _id: '$version', uids: { $addToSet: '$uid' } } },
      { $project: { _id: 0, version: '$_id', userCount: { $size: '$uids' } } },
      { $sort: { userCount: -1 } },
    ]);
    res.json(distribution);
  } catch (err) {
    res.status(500).json({ error: 'server_error' });
  }
});

/**
 * GET /api/v1/stats/event-trend
 * Provides the trend for a specific event over a date range.
 * Query params: eventName, startDate, endDate
 */
router.get('/event-trend', validateDates, async (req, res) => {
    const { eventName } = req.query;
    if (!eventName) {
        return res.status(400).json({ error: 'eventName is required' });
    }

    try {
        const startDate = new Date(req.query.startDate);
        startDate.setUTCHours(0, 0, 0, 0);
        const endDate = new Date(req.query.endDate);
        endDate.setUTCHours(23, 59, 59, 999);

        const trend = await Event.aggregate([
            { $match: { event_name: eventName, received_at: { $gte: startDate, $lte: endDate } } },
            { 
                $group: { 
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$received_at', timezone: 'UTC' } },
                    count: { $sum: 1 } 
                } 
            },
            { $sort: { _id: 1 } },
            { $project: { _id: 0, date: '$_id', count: 1 } },
        ]);
        res.json(trend);
    } catch (err) {
        res.status(500).json({ error: 'server_error' });
    }
});


module.exports = router;

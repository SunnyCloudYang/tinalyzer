const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const Event = require('../models/Event');

// Rate limiting middleware
const limiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 10, // limit each UID to 10 requests per windowMs
  keyGenerator: (req) => {
    return req.body.uid;
  },
  message: { error: 'too_many_requests' },
});


// POST /api/v1/event
router.post('/event', limiter, async (req, res) => {
  const { uid, version, event_name, data, timestamp } = req.body;

  if (!uid || !version) {
    return res.status(400).json({ error: 'missing_uid_or_version' });
  }

  try {
    const newEvent = new Event({
      uid,
      version,
      event_name,
      data,
      received_at: timestamp ? new Date(timestamp) : new Date(),
    });

    await newEvent.save();
    res.status(202).json({ status: 'accepted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'server_error' });
  }
});

module.exports = router;

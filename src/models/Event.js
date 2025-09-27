const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  uid: {
    type: String,
    required: true,
    index: true,
  },
  version: {
    type: String,
    required: true,
  },
  event_name: {
    type: String,
    required: true,
    default: 'plugin_heartbeat',
    index: true,
  },
  data: {
    type: Object,
    default: {},
  },
  received_at: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

// Composite index for DAU and total user queries
EventSchema.index({ uid: 1, received_at: -1 });

module.exports = mongoose.model('Event', EventSchema);

const mongoose = require('mongoose');

const subscriberSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      default: ''
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      default: ''
    },
    source: {
      type: String,
      default: 'frontend'
    },
    subscribedAt: {
      type: Date,
      default: Date.now
    }
  },
  { collection: 'subscribers' }
);

module.exports = mongoose.model('Subscriber', subscriberSchema);

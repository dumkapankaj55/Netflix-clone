const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    titles: {
      type: [String],
      default: []
    },
    genres: {
      type: [String],
      default: []
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  { collection: 'recommendations' }
);

module.exports = mongoose.model('Recommendation', recommendationSchema);

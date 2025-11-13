const mongoose = require('mongoose');
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      // Not required because of OAuth
      type: String,
      required: false,
    },
    displayName: {
      // Will be 'John Doe' from Google or 'john' from 'john@example.com'
      type: String,
      required: true,
      trim: true,
    },
    provider: {
      type: String,
      required: true,
      enum: ['local', 'google'],
      default: 'local',
    },
    googleId: {
      type: String,
      sparse: true, // This allows null values to not violate 'unique'
      unique: true,
    },
    googleImg: String,
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
  }
);

module.exports = mongoose.model('User', userSchema);
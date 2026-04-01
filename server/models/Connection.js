const mongoose = require('mongoose');

const connectionSchema = new mongoose.Schema(
  {
    intern: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    idNumber: {
      type: String,
      required: true,
    },
    department: {
      type: String,
      required: true,
    },
    supervisorEmail: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'declined'],
      default: 'pending',
    },
    declineReason: {
      type: String,
      default: '',
    },
    dateSent: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Connection', connectionSchema);

const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  ticketId: {
    type: String,
    required: true,
    unique: true
  },
  eventId: {
    type: String,
    default: ""
  },
  eventTitle: {
    type: String,
    default: ""
  },
  category: {
    type: String,
    default: ""
  },
  venue: {
    type: String,
    default: ""
  },
  eventDate: {
    type: String,
    default: ""
  },
  eventTime: {
    type: String,
    default: ""
  },
  seat: {
    type: String,
    default: ""
  },
  price: {
    type: Number,
    default: 0
  },
  occasion: {
    type: String,
    default: ""
  },
  used: {
    type: Boolean,
    default: false
  },
  scannedAt: {
    type: Date,
    default: null
  }
},{
  timestamps:true
});

module.exports = mongoose.model("Ticket", ticketSchema);

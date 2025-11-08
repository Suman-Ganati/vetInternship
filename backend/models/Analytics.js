const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  totalMealsShared: { type: Number, default: 0 },
  totalUsers: { type: Number, default: 0 },
  totalDonors: { type: Number, default: 0 },
  totalReceivers: { type: Number, default: 0 },
  totalVolunteers: { type: Number, default: 0 },
  estimatedCO2Saved: { type: Number, default: 0 }, // in kg
  citiesActive: { type: Number, default: 0 },
  lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Analytics', analyticsSchema);
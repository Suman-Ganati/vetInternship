const mongoose = require('mongoose');

const foodListingSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, maxlength: 500 },
  quantity: { type: String, required: true }, // e.g., "20 plates", "5kg"
  foodType: { 
    type: String, 
    enum: ['veg', 'non-veg', 'vegan', 'eggetarian'], 
    required: true 
  },
  category: {
    type: String,
    enum: ['cooked', 'raw', 'packed', 'fruits', 'other'],
    default: 'cooked'
  },
  expiryTime: { type: Date, required: true },
  images: [{ type: String }], // Cloudinary URLs
  status: { 
    type: String, 
    enum: ['available', 'claimed', 'picked-up', 'delivered', 'expired', 'cancelled'], 
    default: 'available' 
  },
  location: {
    address: { type: String, required: true },
    coordinates: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true } // [longitude, latitude]
    }
  },
  donor: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  receiver: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  assignedVolunteer: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  pickupTime: { type: Date },
  deliveryTime: { type: Date },
  isSafeFood: { type: Boolean, default: false },
  qrCode: { type: String }, // QR code data URL
  views: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

foodListingSchema.index({ 'location.coordinates': '2dsphere' });
foodListingSchema.index({ status: 1, expiryTime: 1 });

module.exports = mongoose.model('FoodListing', foodListingSchema);
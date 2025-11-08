const FoodListing = require('../models/FoodListing');
const User = require('../models/User');
const Notification = require('../models/Notification');
const QRCode = require('qrcode');
const { cloudinary } = require('../config/cloudinary');

// @desc    Create food listing
// @route   POST /api/food
exports.createFoodListing = async (req, res) => {
  try {
    const { title, description, quantity, foodType, category, expiryTime, address, coordinates, isSafeFood } = req.body;

    // Upload images to Cloudinary
    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const result = await new Promise((resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            { folder: 'annapurna/food', resource_type: 'auto' },
            (error, result) => {
              if (error) reject(error);
              else resolve(result);
            }
          );
          uploadStream.end(file.buffer);
        });
        imageUrls.push(result.secure_url);
      }
    }

    // Create food listing
    const foodListing = await FoodListing.create({
      title,
      description,
      quantity,
      foodType,
      category,
      expiryTime,
      images: imageUrls,
      location: {
        address,
        coordinates: {
          type: 'Point',
          coordinates: coordinates ? JSON.parse(coordinates) : [0, 0]
        }
      },
      donor: req.user.id,
      isSafeFood: isSafeFood || false
    });

    // Generate QR Code
    const qrData = JSON.stringify({
      id: foodListing._id,
      title: foodListing.title,
      donor: req.user.name,
      createdAt: foodListing.createdAt
    });
    const qrCode = await QRCode.toDataURL(qrData);
    foodListing.qrCode = qrCode;
    await foodListing.save();

    // Update user stats
    await User.findByIdAndUpdate(req.user.id, { $inc: { totalDonations: 1 } });

    // Notify nearby receivers (simplified - in production, use geospatial query)
    // TODO: Implement push notifications to nearby users

    res.status(201).json({ success: true, data: foodListing });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all food listings
// @route   GET /api/food
exports.getAllFoodListings = async (req, res) => {
  try {
    const { status, foodType, lat, lng, radius } = req.query;

    let query = { status: 'available' }; // Only show available by default
    if (status) query.status = status;
    if (foodType) query.foodType = foodType;

    // Location-based search
    if (lat && lng) {
      const maxDistance = radius ? parseInt(radius) * 1000 : 10000; // Default 10km
      query['location.coordinates'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: maxDistance
        }
      };
    }

    const foodListings = await FoodListing.find(query)
      .populate('donor', 'name phone location rating')
      .sort('-createdAt')
      .limit(50);

    res.json({ success: true, count: foodListings.length, data: foodListings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single food listing
// @route   GET /api/food/:id
exports.getFoodListing = async (req, res) => {
  try {
    const foodListing = await FoodListing.findById(req.params.id)
      .populate('donor receiver assignedVolunteer', 'name phone email location rating');

    if (!foodListing) {
      return res.status(404).json({ success: false, message: 'Food listing not found' });
    }

    // Increment view count
    foodListing.views += 1;
    await foodListing.save();

    res.json({ success: true, data: foodListing });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Claim food
// @route   PUT /api/food/:id/claim
exports.claimFood = async (req, res) => {
  try {
    const foodListing = await FoodListing.findById(req.params.id);

    if (!foodListing) {
      return res.status(404).json({ success: false, message: 'Food listing not found' });
    }

    if (foodListing.status !== 'available') {
      return res.status(400).json({ success: false, message: 'Food is not available' });
    }

    if (foodListing.donor.toString() === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot claim your own listing' });
    }

    foodListing.status = 'claimed';
    foodListing.receiver = req.user.id;
    await foodListing.save();

    // Create notification for donor
    await Notification.create({
      user: foodListing.donor,
      type: 'food_claimed',
      title: 'Food Claimed!',
      message: `${req.user.name} has claimed your food listing: ${foodListing.title}`,
      link: `/food/${foodListing._id}`
    });

    // Update user stats
    await User.findByIdAndUpdate(req.user.id, { $inc: { totalReceived: 1 } });

    // Send SMS notification (optional)
    // const { sendSMS } = require('../utils/sms');
    // sendSMS(foodListing.donor.phone, `Your food "${foodListing.title}" has been claimed!`);

    res.json({ success: true, data: foodListing });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update food status
// @route   PUT /api/food/:id/status
exports.updateFoodStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const foodListing = await FoodListing.findById(req.params.id);

    if (!foodListing) {
      return res.status(404).json({ success: false, message: 'Food listing not found' });
    }

    // Only donor, receiver, or assigned volunteer can update
    const allowedUsers = [
      foodListing.donor.toString(),
      foodListing.receiver?.toString(),
      foodListing.assignedVolunteer?.toString()
    ];

    if (!allowedUsers.includes(req.user.id)) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    foodListing.status = status;
    if (status === 'delivered') {
      foodListing.deliveryTime = new Date();
    }
    await foodListing.save();

    // Create notification
    const notificationData = {
      user: req.user.id,
      type: 'system',
      title: `Food ${status}`,
      message: `Food listing "${foodListing.title}" status updated to ${status}`,
      link: `/food/${foodListing._id}`
    };

    if (status === 'delivered') {
      notificationData.title = 'Food Delivered!';
      notificationData.message = `Your food "${foodListing.title}" has been successfully delivered!`;
    }

    await Notification.create(notificationData);

    res.json({ success: true, data: foodListing });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete food listing
// @route   DELETE /api/food/:id
exports.deleteFoodListing = async (req, res) => {
  try {
    const foodListing = await FoodListing.findById(req.params.id);

    if (!foodListing) {
      return res.status(404).json({ success: false, message: 'Food listing not found' });
    }

    if (foodListing.donor.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await FoodListing.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Food listing deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
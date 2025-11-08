const User = require('../models/User');
const FoodListing = require('../models/FoodListing');
const Analytics = require('../models/Analytics');

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalDonors = await User.countDocuments({ role: 'donor' });
    const totalReceivers = await User.countDocuments({ role: 'receiver' });
    const totalVolunteers = await User.countDocuments({ role: 'volunteer' });

    const totalListings = await FoodListing.countDocuments();
    const activeListings = await FoodListing.countDocuments({ status: 'available' });
    const completedListings = await FoodListing.countDocuments({ status: 'delivered' });

    // Calculate meals shared
    const deliveredListings = await FoodListing.find({ status: 'delivered' });
    let totalMealsShared = 0;
    deliveredListings.forEach(listing => {
      const match = listing.quantity.match(/\d+/);
      if (match) totalMealsShared += parseInt(match[0]);
    });

    // Estimate CO2 saved (1 meal = ~0.5kg CO2)
    const estimatedCO2Saved = totalMealsShared * 0.5;

    // Update analytics
    await Analytics.findOneAndUpdate(
      {},
      {
        totalMealsShared,
        totalUsers,
        totalDonors,
        totalReceivers,
        totalVolunteers,
        estimatedCO2Saved,
        lastUpdated: new Date()
      },
      { upsert: true }
    );

    res.json({
      success: true,
      data: {
        totalUsers,
        totalDonors,
        totalReceivers,
        totalVolunteers,
        totalListings,
        activeListings,
        completedListings,
        totalMealsShared,
        estimatedCO2Saved: estimatedCO2Saved.toFixed(2)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort('-createdAt');
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify user
// @route   PUT /api/admin/users/:id/verify
exports.verifyUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { verified: true },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Also delete their listings
    await FoodListing.deleteMany({ donor: req.params.id });

    res.json({ success: true, message: 'User and their listings deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all food listings (admin)
// @route   GET /api/admin/listings
exports.getAllFoodListingsAdmin = async (req, res) => {
  try {
    const listings = await FoodListing.find()
      .populate('donor receiver assignedVolunteer', 'name email phone')
      .sort('-createdAt');

    res.json({ success: true, count: listings.length, data: listings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
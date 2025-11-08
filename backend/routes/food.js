const express = require('express');
const { upload } = require('../config/cloudinary');
const { protect, authorize } = require('../middleware/auth');
const {
  createFoodListing,
  getAllFoodListings,
  getFoodListing,
  claimFood,
  updateFoodStatus,
  deleteFoodListing
} = require('../controllers/foodController');
const { generateTaxReceipt } = require('../controllers/receiptController');

const router = express.Router();

router.route('/')
  .get(getAllFoodListings)
  .post(protect, authorize('donor', 'admin'), upload.array('images', 5), createFoodListing);

router.route('/:id')
  .get(getFoodListing)
  .delete(protect, deleteFoodListing);

router.put('/:id/claim', protect, authorize('receiver', 'admin'), claimFood);
router.put('/:id/status', protect, updateFoodStatus);
router.get('/:id/receipt', protect, generateTaxReceipt);

module.exports = router;
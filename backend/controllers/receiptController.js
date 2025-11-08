const PDFDocument = require('pdfkit');
const FoodListing = require('../models/FoodListing');
const User = require('../models/User');

// @desc    Generate tax receipt PDF
// @route   GET /api/food/:id/receipt
exports.generateTaxReceipt = async (req, res) => {
  try {
    const foodListing = await FoodListing.findById(req.params.id)
      .populate('donor', 'name email phone location');

    if (!foodListing) {
      return res.status(404).json({ success: false, message: 'Food listing not found' });
    }

    if (foodListing.donor._id.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (foodListing.status !== 'delivered') {
      return res.status(400).json({ 
        success: false, 
        message: 'Tax receipt can only be generated for delivered food' 
      });
    }

    // Create PDF
    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=receipt-${foodListing._id}.pdf`);

    doc.pipe(res);

    // Header
    doc.fontSize(20).text('ANNAPURNA', { align: 'center' });
    doc.fontSize(12).text('Community Food Sharing Network', { align: 'center' });
    doc.moveDown();
    doc.fontSize(16).text('Tax Donation Receipt', { align: 'center', underline: true });
    doc.moveDown(2);

    // Receipt Details
    doc.fontSize(12);
    doc.text(`Receipt No: ANP-${foodListing._id}`);
    doc.text(`Date: ${new Date().toLocaleDateString('en-IN')}`);
    doc.moveDown();

    // Donor Details
    doc.text('Donor Details:', { underline: true });
    doc.text(`Name: ${foodListing.donor.name}`);
    doc.text(`Email: ${foodListing.donor.email}`);
    doc.text(`Phone: ${foodListing.donor.phone}`);
    doc.moveDown();

    // Donation Details
    doc.text('Donation Details:', { underline: true });
    doc.text(`Item: ${foodListing.title}`);
    doc.text(`Quantity: ${foodListing.quantity}`);
    doc.text(`Type: ${foodListing.foodType}`);
    doc.text(`Donation Date: ${foodListing.deliveryTime.toLocaleDateString('en-IN')}`);
    doc.moveDown();

    // Tax Info
    doc.text('This donation is eligible for tax deduction under Section 80G of the Income Tax Act, 1961.');
    doc.moveDown(2);

    // Footer
    doc.text('Thank you for your generosity in fighting hunger!', { align: 'center', italics: true });

    doc.end();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
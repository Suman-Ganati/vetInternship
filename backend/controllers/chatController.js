const Chat = require('../models/Chat');
const FoodListing = require('../models/FoodListing');

// @desc    Create or get chat for food listing
// @route   POST /api/chat
exports.createOrGetChat = async (req, res) => {
  try {
    const { foodListingId } = req.body;

    const foodListing = await FoodListing.findById(foodListingId);
    if (!foodListing) {
      return res.status(404).json({ success: false, message: 'Food listing not found' });
    }

    // Check if chat already exists
    let chat = await Chat.findOne({ foodListing: foodListingId })
      .populate('participants', 'name avatar')
      .populate('messages.sender', 'name avatar');

    if (!chat) {
      // Create new chat with donor, receiver, and volunteer (if assigned)
      const participants = [foodListing.donor];
      if (foodListing.receiver) participants.push(foodListing.receiver);
      if (foodListing.assignedVolunteer) participants.push(foodListing.assignedVolunteer);

      chat = await Chat.create({
        foodListing: foodListingId,
        participants: [...new Set(participants)] // Remove duplicates
      });

      chat = await chat.populate('participants', 'name avatar');
    }

    res.json({ success: true, data: chat });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Send message
// @route   POST /api/chat/message
exports.sendMessage = async (req, res) => {
  try {
    const { chatId, content } = req.body;

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ success: false, message: 'Chat not found' });
    }

    // Check if user is participant
    if (!chat.participants.includes(req.user.id)) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    chat.messages.push({
      sender: req.user.id,
      content
    });

    await chat.save();
    await chat.populate('messages.sender', 'name avatar');

    // Emit via Socket.io
    const { io } = require('../server');
    io.to(chatId).emit('receive-message', {
      chatId,
      message: chat.messages[chat.messages.length - 1]
    });

    res.json({ success: true, data: chat.messages[chat.messages.length - 1] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get chat messages
// @route   GET /api/chat/:chatId/messages
exports.getMessages = async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId)
      .populate('messages.sender', 'name avatar');

    if (!chat) {
      return res.status(404).json({ success: false, message: 'Chat not found' });
    }

    res.json({ success: true, data: chat.messages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
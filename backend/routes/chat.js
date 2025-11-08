const express = require('express');
const { protect } = require('../middleware/auth');
const { createOrGetChat, sendMessage, getMessages } = require('../controllers/chatController');

const router = express.Router();

router.use(protect);

router.post('/', createOrGetChat);
router.post('/message', sendMessage);
router.get('/:chatId/messages', getMessages);

module.exports = router;
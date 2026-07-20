const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const User = require('../models/User');
const { getIO } = require('../config/socket');

// @desc    Get neighborhood chat history
// @route   GET /api/chat
// @access  Private
const getChatHistory = async (req, res) => {
  try {
    if (!req.user.neighborhood) {
      return res.status(400).json({ message: 'User is not assigned to a neighborhood.' });
    }

    const messages = await Message.find({ neighborhood: req.user.neighborhood })
      .populate('author', 'name role')
      .sort({ createdAt: 1 })
      .limit(100);

    return res.json(messages);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Post a new chat message (Neighborhood or DM)
// @route   POST /api/chat
// @access  Private
const postMessage = async (req, res) => {
  try {
    const { content, conversationId, recipientId } = req.body;
    if (!content) {
      return res.status(400).json({ message: 'Message content is required.' });
    }

    let messageData = {
      author: req.user._id,
      content
    };
    
    let isDM = false;
    let conversation = null;

    if (conversationId || recipientId) {
      isDM = true;
      if (conversationId) {
        conversation = await Conversation.findById(conversationId);
      } else if (recipientId) {
        // Find existing conversation between these two
        conversation = await Conversation.findOne({
          participants: { $all: [req.user._id, recipientId] }
        });
        
        if (!conversation) {
          conversation = await Conversation.create({
            participants: [req.user._id, recipientId]
          });
        }
      }

      if (!conversation) {
        return res.status(404).json({ message: 'Conversation not found.' });
      }

      messageData.conversation = conversation._id;
    } else {
      // Neighborhood public chat
      if (!req.user.neighborhood) {
        return res.status(400).json({ message: 'User is not assigned to a neighborhood.' });
      }
      messageData.neighborhood = req.user.neighborhood;
    }

    const message = await Message.create(messageData);
    const populated = await Message.findById(message._id).populate('author', 'name role');

    const io = getIO();
    const { getActiveUsers } = require('../config/socket');

    if (isDM) {
      // Update conversation lastMessage
      conversation.lastMessage = message._id;
      conversation.updatedAt = new Date();
      await conversation.save();

      // Emit to participants
      const activeUsers = getActiveUsers();
      conversation.participants.forEach(pId => {
        const socketId = activeUsers.get(pId.toString());
        if (socketId) {
          io.to(socketId).emit('chat:new_dm', populated);
        }
      });
    } else {
      // Broadcast to neighborhood
      io.to(req.user.neighborhood.toString()).emit('chat:new', populated);
    }

    return res.status(201).json(populated);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Get user's conversations (Inbox)
// @route   GET /api/chat/conversations
// @access  Private
const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({ participants: req.user._id })
      .populate('participants', 'name role')
      .populate('lastMessage')
      .sort({ updatedAt: -1 });

    return res.json(conversations);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Get messages for a specific conversation
// @route   GET /api/chat/conversations/:id/messages
// @access  Private
const getConversationMessages = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    if (!conversation.participants.includes(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const messages = await Message.find({ conversation: conversation._id })
      .populate('author', 'name role')
      .sort({ createdAt: 1 })
      .limit(100);

    return res.json(messages);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// @desc    Get or create conversation with a user
// @route   POST /api/chat/conversations
// @access  Private
const getOrCreateConversation = async (req, res) => {
  try {
    const { recipientId } = req.body;
    if (!recipientId) {
      return res.status(400).json({ message: 'recipientId is required' });
    }

    let conversation = await Conversation.findOne({
      participants: { $all: [req.user._id, recipientId] }
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [req.user._id, recipientId]
      });
    }

    return res.json(conversation);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getChatHistory,
  postMessage,
  getConversations,
  getConversationMessages,
  getOrCreateConversation
};

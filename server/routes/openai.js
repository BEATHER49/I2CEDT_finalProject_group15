const express = require('express');
const router = express.Router();
const openaiController = require('../controllers/openaiController');

// Route to handle OpenAI API requests
router.post('/generate', openaiController.generateResponse);

module.exports = router;
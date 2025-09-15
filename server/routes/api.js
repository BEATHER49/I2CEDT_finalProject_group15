const express = require('express');
const router = express.Router();
const dbController = require('../controllers/dbController');
const openaiController = require('../controllers/openaiController');

// Example route for getting data from MongoDB
router.get('/data', dbController.getData);

// Example route for creating data in MongoDB
router.post('/data', dbController.createData);

// Update a history item
router.put('/data/:id', dbController.updateData);

// Delete a history item
router.delete('/data/:id', dbController.deleteData);

module.exports = router;
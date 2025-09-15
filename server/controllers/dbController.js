// Update a history item
// Update a history item
exports.updateData = async (req, res) => {
  try {
    const { id } = req.params;
    const { original_text, polite_text, level, favorite } = req.body; // include favorite
    const updated = await PoliteText.findByIdAndUpdate(
      id,
      { original_text, polite_text, level, favorite }, // save it
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to update data." });
  }
};

// Delete a history item
exports.deleteData = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await PoliteText.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ error: "Not found" });
    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete data." });
  }
};
// dbController.js
const mongoose = require("mongoose");
const PoliteText = require("../models/PoliteText");

exports.createData = async (req, res) => {
  try {
    const { original_text, polite_text, level } = req.body;
    const newRecord = new PoliteText({ original_text, polite_text, level });
    await newRecord.save();
    res.status(201).json(newRecord);
  } catch (err) {
    res.status(500).json({ error: "Failed to save data." });
  }
};

exports.getData = async (req, res) => {
  try {
    const records = await PoliteText.find({}).sort({ created_at: -1 });
    res.status(200).json(records);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch data." });
  }
};

// Only export createData and getData

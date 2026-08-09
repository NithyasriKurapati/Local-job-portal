const express = require("express");
const Category = require("../models/Category");
const Job = require("../models/Job");

const router = express.Router();

// @desc    Get all job categories
// @route   GET /api/categories
// @access  Public
router.get("/", async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    if (categories.length === 0) {
      return res.status(200).json({ success: true, categories: Job.CATEGORIES.map((name) => ({ name })) });
    }
    res.status(200).json({ success: true, categories });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

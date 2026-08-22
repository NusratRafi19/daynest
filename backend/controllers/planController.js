const Plan = require("../models/planModel");

// Get all plans for logged-in user
const getPlans = async (req, res) => {
  try {
    const plans = await Plan.find({ user: req.userId }).sort({ date: 1 });
    res.json(plans);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch plans" });
  }
};

// Add new plan
const addPlan = async (req, res) => {
  try {
    const { title, date } = req.body;

    if (!title || !date) {
      return res.status(400).json({ message: "Title and date are required" });
    }

    const plan = await Plan.create({
      title,
      date,
      user: req.userId,
    });

    res.status(201).json(plan);
  } catch (err) {
    res.status(500).json({ message: "Failed to add plan" });
  }
};

// Delete plan
const deletePlan = async (req, res) => {
  try {
    const plan = await Plan.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!plan) {
      return res.status(404).json({ message: "Plan not found" });
    }

    res.json({ message: "Plan deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete plan" });
  }
};

module.exports = {
  getPlans,
  addPlan,
  deletePlan,
};
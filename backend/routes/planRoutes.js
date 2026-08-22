const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");
const { getPlans, addPlan, deletePlan } = require("../controllers/planController");

router.route("/")
  .get(protect, getPlans)
  .post(protect, addPlan);

router.route("/:id")
  .delete(protect, deletePlan);

module.exports = router;
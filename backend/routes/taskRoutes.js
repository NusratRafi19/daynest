const express = require("express");
const router = express.Router();

const protect = require("../middleware/auth");

const {
  getTasks,
  addTask,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");

// Get all tasks & Add new task
router.route("/")
  .get(protect, getTasks)
  .post(protect, addTask);

// Update & Delete task
router.route("/:id")
  .put(protect, updateTask)
  .delete(protect, deleteTask);

module.exports = router;
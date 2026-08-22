const Task = require("../models/taskModel");

// Get all tasks for logged-in user
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.userId }).sort({
      createdAt: -1,
    });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({
      message: "Failed to fetch tasks",
    });
  }
};

// Add new task
const addTask = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({
        message: "Task text is required",
      });
    }

    const task = await Task.create({
      text,
      completed: false,
      completedAt: null,
      user: req.userId,
    });

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({
      message: "Failed to add task",
    });
  }
};

// Update task
const updateTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.userId,
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    Object.assign(task, req.body);

    await task.save();

    res.json(task);
  } catch (err) {
    res.status(500).json({
      message: "Failed to update task",
    });
  }
};

// Delete task
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    res.json({
      message: "Task deleted successfully",
    });
  } catch (err) {
    res.status(500).json({
      message: "Failed to delete task",
    });
  }
};

module.exports = {
  getTasks,
  addTask,
  updateTask,
  deleteTask,
};
const Task = require('../models/task.model');

// Simple in-memory cache
let cache = { data: null, timestamp: null };
const CACHE_TTL = 60 * 1000; // 60 seconds

const invalidateCache = () => { cache = { data: null, timestamp: null }; };

// GET ALL TASKS (with caching)
exports.getAllTasks = async (req, res) => {
  try {
    const now = Date.now();
    if (cache.data && (now - cache.timestamp) < CACHE_TTL) {
      return res.json({ source: 'cache', data: cache.data });
    }

    const tasks = await Task.find({ userId: req.user.id });
    cache = { data: tasks, timestamp: now };
    res.json({ source: 'database', data: tasks });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// CREATE TASK
exports.createTask = async (req, res) => {
  try {
    const task = new Task({ ...req.body, userId: req.user.id });
    await task.save();
    invalidateCache(); // clear cache
    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// UPDATE TASK
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    invalidateCache(); // clear cache
    res.json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE TASK
exports.deleteTask = async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    invalidateCache(); // clear cache
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// GET ONE TASK
exports.getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    res.json(task);
  } catch (err) {
    res.status(404).json({ message: 'Task not found' });
  }
};
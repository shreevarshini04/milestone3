const mongoose = require("mongoose");
const Task = require("../models/taskModel");

const validStatuses = ["Pending", "In Progress", "Completed"];
const validPriorities = ["Low", "Medium", "High"];

exports.createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    if (!title || !title.trim()) return res.status(400).json({ success: false, message: "Title is required" });
    const task = await Task.create({ title, description, status, priority, dueDate: dueDate || null });
    res.status(201).json({ success: true, message: "Task created successfully", data: task });
  } catch (error) { next(error); }
};

exports.getTasks = async (req, res, next) => {
  try {
    const { status, priority, search, sort } = req.query;
    const filter = {};
    if (status) {
      if (!validStatuses.includes(status)) return res.status(400).json({ success: false, message: "Invalid status value" });
      filter.status = status;
    }
    if (priority) {
      if (!validPriorities.includes(priority)) return res.status(400).json({ success: false, message: "Invalid priority value" });
      filter.priority = priority;
    }
    if (search) filter.title = { $regex: search, $options: "i" };
    const sortOptions = sort === "oldest" ? { createdAt: 1 } :
      sort === "dueDate" ? { dueDate: 1 } : { createdAt: -1 };
    const tasks = await Task.find(filter).sort(sortOptions);
    res.status(200).json({ success: true, count: tasks.length, data: tasks });
  } catch (error) { next(error); }
};

exports.getTaskById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid task ID" });
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.status(200).json({ success: true, data: task });
  } catch (error) { next(error); }
};

exports.updateTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid task ID" });
    const allowed = ["title", "description", "status", "priority", "dueDate"];
    const updates = {};
    for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
    if (updates.title !== undefined && !String(updates.title).trim()) {
      return res.status(400).json({ success: false, message: "Title cannot be empty" });
    }
    const task = await Task.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.status(200).json({ success: true, message: "Task updated successfully", data: task });
  } catch (error) { next(error); }
};

exports.deleteTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid task ID" });
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.status(200).json({ success: true, message: "Task deleted successfully" });
  } catch (error) { next(error); }
};

exports.getStats = async (req, res, next) => {
  try {
    const [total, pending, inProgress, completed] = await Promise.all([
      Task.countDocuments(), Task.countDocuments({ status: "Pending" }),
      Task.countDocuments({ status: "In Progress" }), Task.countDocuments({ status: "Completed" })
    ]);
    res.status(200).json({ success: true, data: { total, pending, inProgress, completed } });
  } catch (error) { next(error); }
};

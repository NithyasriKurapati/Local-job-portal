const User = require("../models/User");
const Job = require("../models/Job");
const Application = require("../models/Application");
const Report = require("../models/Report");

// @desc    Get all users (with optional role filter & pagination)
// @route   GET /api/admin/users
// @access  Private (admin)
const getAllUsers = async (req, res, next) => {
  try {
    const { role, page = 1, limit = 20, keyword } = req.query;
    const query = {};
    if (role) query.role = role;
    if (keyword) {
      query.$or = [
        { name: new RegExp(keyword, "i") },
        { email: new RegExp(keyword, "i") },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a (fake) user
// @route   DELETE /api/admin/users/:id
// @access  Private (admin)
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    if (user.role === "admin") {
      return res.status(400).json({ success: false, message: "Cannot delete an admin account" });
    }

    await Job.deleteMany({ employer: user._id });
    await Application.deleteMany({ $or: [{ worker: user._id }, { employer: user._id }] });
    await user.deleteOne();

    res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user active status (suspend / activate)
// @route   PUT /api/admin/users/:id/toggle-status
// @access  Private (admin)
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    user.isActive = !user.isActive;
    await user.save();
    res.status(200).json({ success: true, message: `User ${user.isActive ? "activated" : "suspended"}`, user: user.toSafeObject() });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all jobs (admin view)
// @route   GET /api/admin/jobs
// @access  Private (admin)
const getAllJobsAdmin = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, keyword } = req.query;
    const query = {};
    if (status) query.status = status;
    if (keyword) query.title = new RegExp(keyword, "i");

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));

    const jobs = await Job.find(query)
      .populate("employer", "name companyName email")
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    const total = await Job.countDocuments(query);

    res.status(200).json({
      success: true,
      count: jobs.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a spam/fake job
// @route   DELETE /api/admin/jobs/:id
// @access  Private (admin)
const deleteJobAdmin = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }
    await Application.deleteMany({ job: job._id });
    await job.deleteOne();
    res.status(200).json({ success: true, message: "Job deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark a job as spam
// @route   PUT /api/admin/jobs/:id/mark-spam
// @access  Private (admin)
const markJobSpam = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }
    job.isSpam = !job.isSpam;
    await job.save();
    res.status(200).json({ success: true, message: `Job ${job.isSpam ? "marked as spam" : "unmarked"}`, job });
  } catch (error) {
    next(error);
  }
};

// @desc    Dashboard analytics summary
// @route   GET /api/admin/dashboard
// @access  Private (admin)
const getDashboardStats = async (req, res, next) => {
  try {
    const [totalWorkers, totalEmployers, totalJobs, openJobs, closedJobs, totalApplications, pendingApplications, acceptedApplications, spamJobs] =
      await Promise.all([
        User.countDocuments({ role: "worker" }),
        User.countDocuments({ role: "employer" }),
        Job.countDocuments({}),
        Job.countDocuments({ status: "open" }),
        Job.countDocuments({ status: "closed" }),
        Application.countDocuments({}),
        Application.countDocuments({ status: "pending" }),
        Application.countDocuments({ status: "accepted" }),
        Job.countDocuments({ isSpam: true }),
      ]);

    const jobsByCategory = await Job.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const recentJobs = await Job.find({}).sort({ createdAt: -1 }).limit(5).populate("employer", "name companyName");
    const recentUsers = await User.find({}).sort({ createdAt: -1 }).limit(5).select("name email role createdAt");

    res.status(200).json({
      success: true,
      stats: {
        totalWorkers,
        totalEmployers,
        totalUsers: totalWorkers + totalEmployers,
        totalJobs,
        openJobs,
        closedJobs,
        spamJobs,
        totalApplications,
        pendingApplications,
        acceptedApplications,
        jobsByCategory,
      },
      recentJobs,
      recentUsers,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  deleteUser,
  toggleUserStatus,
  getAllJobsAdmin,
  deleteJobAdmin,
  markJobSpam,
  getDashboardStats,
};

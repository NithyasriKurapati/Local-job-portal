const User = require("../models/User");
const Job = require("../models/Job");
const SavedJob = require("../models/SavedJob");

// @desc    Update logged-in user's profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const {
      name,
      phone,
      skills,
      experience,
      companyName,
      companyAddress,
      village,
      town,
      district,
      state,
      latitude,
      longitude,
    } = req.body;

    if (name) user.name = name;
    if (phone) user.phone = phone;

    if (user.role === "worker") {
      if (skills) {
        user.skills = Array.isArray(skills)
          ? skills
          : String(skills).split(",").map((s) => s.trim()).filter(Boolean);
      }
      if (experience) {
        user.experience = Array.isArray(experience) ? experience : user.experience;
      }
    }

    if (user.role === "employer") {
      if (companyName) user.companyName = companyName;
      if (companyAddress) user.companyAddress = companyAddress;
    }

    user.location = {
      village: village ?? user.location?.village,
      town: town ?? user.location?.town,
      district: district ?? user.location?.district,
      state: state ?? user.location?.state,
      latitude: latitude !== undefined ? Number(latitude) : user.location?.latitude,
      longitude: longitude !== undefined ? Number(longitude) : user.location?.longitude,
    };

    const updated = await user.save();

    res.status(200).json({ success: true, message: "Profile updated", user: updated.toSafeObject() });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload profile photo (worker) or company logo (employer)
// @route   POST /api/users/upload-photo
// @access  Private
const uploadPhoto = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }

    const filePath = `/uploads/${req.file.filename}`;
    const user = await User.findById(req.user._id);

    if (user.role === "employer") {
      user.companyLogo = filePath;
    } else {
      user.profilePhoto = filePath;
    }

    await user.save();

    res.status(200).json({ success: true, message: "Photo uploaded", filePath, user: user.toSafeObject() });
  } catch (error) {
    next(error);
  }
};

// @desc    Save a job for later
// @route   POST /api/users/save-job/:jobId
// @access  Private (worker)
const saveJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    const existing = await SavedJob.findOne({ worker: req.user._id, job: jobId });
    if (existing) {
      return res.status(400).json({ success: false, message: "Job already saved" });
    }

    await SavedJob.create({ worker: req.user._id, job: jobId });

    res.status(201).json({ success: true, message: "Job saved" });
  } catch (error) {
    next(error);
  }
};

// @desc    Unsave a job
// @route   DELETE /api/users/save-job/:jobId
// @access  Private (worker)
const unsaveJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    await SavedJob.findOneAndDelete({ worker: req.user._id, job: jobId });
    res.status(200).json({ success: true, message: "Job removed from saved list" });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all saved jobs for logged-in worker
// @route   GET /api/users/saved-jobs
// @access  Private (worker)
const getSavedJobs = async (req, res, next) => {
  try {
    const saved = await SavedJob.find({ worker: req.user._id }).populate({
      path: "job",
      populate: { path: "employer", select: "name companyName companyLogo" },
    });

    res.status(200).json({ success: true, count: saved.length, savedJobs: saved });
  } catch (error) {
    next(error);
  }
};

module.exports = { updateProfile, uploadPhoto, saveJob, unsaveJob, getSavedJobs };

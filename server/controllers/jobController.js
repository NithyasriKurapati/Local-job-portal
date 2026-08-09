const Job = require("../models/Job");
const Application = require("../models/Application");
const { getDistanceKm } = require("../utils/distance");

// @desc    Create a new job posting
// @route   POST /api/jobs
// @access  Private (employer)
const createJob = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      dailyWage,
      village,
      town,
      district,
      state,
      latitude,
      longitude,
      workingHours,
      date,
      phone,
      workersRequired,
      deadline,
    } = req.body;

    if (!title || !description || !category || !dailyWage || !district || !state || !date || !phone || !deadline) {
      return res.status(400).json({ success: false, message: "Please fill all required fields" });
    }

    const job = await Job.create({
      title,
      description,
      category,
      dailyWage,
      location: { village, town, district, state, latitude, longitude },
      workingHours,
      date,
      employer: req.user._id,
      phone,
      workersRequired,
      deadline,
    });

    res.status(201).json({ success: true, message: "Job posted successfully", job });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all jobs with search, filter & pagination
// @route   GET /api/jobs
// @access  Public
const getJobs = async (req, res, next) => {
  try {
    const {
      keyword,
      category,
      district,
      state,
      minWage,
      maxWage,
      status,
      page = 1,
      limit = 10,
      lat,
      lng,
      radiusKm,
      sort,
    } = req.query;

    const query = { isSpam: false };

    if (keyword) {
      query.$text = { $search: keyword };
    }
    if (category) query.category = category;
    if (district) query["location.district"] = new RegExp(district, "i");
    if (state) query["location.state"] = new RegExp(state, "i");
    if (status) {
      query.status = status;
    } else {
      query.status = "open";
    }
    if (minWage || maxWage) {
      query.dailyWage = {};
      if (minWage) query.dailyWage.$gte = Number(minWage);
      if (maxWage) query.dailyWage.$lte = Number(maxWage);
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));
    const skip = (pageNum - 1) * limitNum;

    let sortOption = { createdAt: -1 };
    if (sort === "wage_asc") sortOption = { dailyWage: 1 };
    if (sort === "wage_desc") sortOption = { dailyWage: -1 };
    if (sort === "deadline") sortOption = { deadline: 1 };

    let jobs = await Job.find(query)
      .populate("employer", "name companyName companyLogo phone")
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum);

    const total = await Job.countDocuments(query);

    // If lat/lng provided, compute distance and optionally filter by radius
    if (lat && lng) {
      jobs = jobs
        .map((job) => {
          const distanceKm = getDistanceKm(
            Number(lat),
            Number(lng),
            job.location?.latitude,
            job.location?.longitude
          );
          return { ...job.toObject(), distanceKm };
        })
        .filter((job) => (radiusKm ? job.distanceKm === null || job.distanceKm <= Number(radiusKm) : true))
        .sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
    }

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

// @desc    Get nearby jobs based on worker's saved location
// @route   GET /api/jobs/nearby
// @access  Private (worker)
const getNearbyJobs = async (req, res, next) => {
  try {
    const { latitude, longitude } = req.user.location || {};
    const radiusKm = Number(req.query.radiusKm) || 25;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        message: "Please update your profile location to see nearby jobs",
      });
    }

    const jobs = await Job.find({ status: "open", isSpam: false }).populate(
      "employer",
      "name companyName companyLogo phone"
    );

    const nearby = jobs
      .map((job) => {
        const distanceKm = getDistanceKm(latitude, longitude, job.location?.latitude, job.location?.longitude);
        return { ...job.toObject(), distanceKm };
      })
      .filter((job) => job.distanceKm !== null && job.distanceKm <= radiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);

    res.status(200).json({ success: true, count: nearby.length, jobs: nearby });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single job by ID
// @route   GET /api/jobs/:id
// @access  Public
const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      "employer",
      "name companyName companyLogo phone email"
    );

    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    res.status(200).json({ success: true, job });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a job
// @route   PUT /api/jobs/:id
// @access  Private (employer - owner only)
const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized to edit this job" });
    }

    const fields = [
      "title",
      "description",
      "category",
      "dailyWage",
      "workingHours",
      "date",
      "phone",
      "workersRequired",
      "deadline",
      "status",
    ];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) job[field] = req.body[field];
    });

    const { village, town, district, state, latitude, longitude } = req.body;
    job.location = {
      village: village ?? job.location.village,
      town: town ?? job.location.town,
      district: district ?? job.location.district,
      state: state ?? job.location.state,
      latitude: latitude !== undefined ? Number(latitude) : job.location.latitude,
      longitude: longitude !== undefined ? Number(longitude) : job.location.longitude,
    };

    const updated = await job.save();

    res.status(200).json({ success: true, message: "Job updated", job: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a job
// @route   DELETE /api/jobs/:id
// @access  Private (employer - owner only)
const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    if (job.employer.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized to delete this job" });
    }

    await Application.deleteMany({ job: job._id });
    await job.deleteOne();

    res.status(200).json({ success: true, message: "Job deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// @desc    Close a job (stop accepting applications)
// @route   PUT /api/jobs/:id/close
// @access  Private (employer - owner only)
const closeJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    job.status = "closed";
    await job.save();

    res.status(200).json({ success: true, message: "Job closed", job });
  } catch (error) {
    next(error);
  }
};

// @desc    Get jobs posted by logged-in employer
// @route   GET /api/jobs/employer/my-jobs
// @access  Private (employer)
const getMyJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ employer: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: jobs.length, jobs });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createJob,
  getJobs,
  getNearbyJobs,
  getJobById,
  updateJob,
  deleteJob,
  closeJob,
  getMyJobs,
};

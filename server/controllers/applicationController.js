const Application = require("../models/Application");
const Job = require("../models/Job");
const Notification = require("../models/Notification");

// @desc    Apply for a job
// @route   POST /api/applications/:jobId
// @access  Private (worker)
const applyForJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const { message } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    if (job.status !== "open") {
      return res.status(400).json({ success: false, message: "This job is no longer accepting applications" });
    }

    const existing = await Application.findOne({ job: jobId, worker: req.user._id });
    if (existing) {
      return res.status(400).json({ success: false, message: "You have already applied for this job" });
    }

    const application = await Application.create({
      job: jobId,
      worker: req.user._id,
      employer: job.employer,
      message,
    });

    await Notification.create({
      user: job.employer,
      title: "New Job Application",
      message: `${req.user.name} applied for your job "${job.title}"`,
      type: "application",
      link: `/employer/jobs/${job._id}/applicants`,
    });

    res.status(201).json({ success: true, message: "Application submitted", application });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel an application (worker)
// @route   DELETE /api/applications/:id
// @access  Private (worker)
const cancelApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({ success: false, message: "Application not found" });
    }

    if (application.worker.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    application.status = "cancelled";
    await application.save();

    res.status(200).json({ success: true, message: "Application cancelled" });
  } catch (error) {
    next(error);
  }
};

// @desc    Get applications for logged-in worker
// @route   GET /api/applications/my-applications
// @access  Private (worker)
const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ worker: req.user._id })
      .populate({
        path: "job",
        populate: { path: "employer", select: "name companyName companyLogo" },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: applications.length, applications });
  } catch (error) {
    next(error);
  }
};

// @desc    Get applicants for a specific job (employer)
// @route   GET /api/applications/job/:jobId
// @access  Private (employer - owner only)
const getJobApplicants = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    const applications = await Application.find({ job: req.params.jobId })
      .populate("worker", "name email phone profilePhoto skills experience location")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: applications.length, applications });
  } catch (error) {
    next(error);
  }
};

// @desc    Accept a worker's application
// @route   PUT /api/applications/:id/accept
// @access  Private (employer - owner only)
const acceptApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id).populate("job");

    if (!application) {
      return res.status(404).json({ success: false, message: "Application not found" });
    }

    if (application.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    application.status = "accepted";
    await application.save();

    await Notification.create({
      user: application.worker,
      title: "Application Accepted",
      message: `Your application for "${application.job.title}" has been accepted!`,
      type: "application",
      link: `/worker/applications`,
    });

    res.status(200).json({ success: true, message: "Application accepted", application });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject a worker's application
// @route   PUT /api/applications/:id/reject
// @access  Private (employer - owner only)
const rejectApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id).populate("job");

    if (!application) {
      return res.status(404).json({ success: false, message: "Application not found" });
    }

    if (application.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    application.status = "rejected";
    await application.save();

    await Notification.create({
      user: application.worker,
      title: "Application Rejected",
      message: `Your application for "${application.job.title}" was rejected.`,
      type: "application",
      link: `/worker/applications`,
    });

    res.status(200).json({ success: true, message: "Application rejected", application });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyForJob,
  cancelApplication,
  getMyApplications,
  getJobApplicants,
  acceptApplication,
  rejectApplication,
};

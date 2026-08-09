const express = require("express");
const {
  createJob,
  getJobs,
  getNearbyJobs,
  getJobById,
  updateJob,
  deleteJob,
  closeJob,
  getMyJobs,
} = require("../controllers/jobController");
const { protect } = require("../middleware/auth");
const { authorize } = require("../middleware/role");

const router = express.Router();

router.get("/", getJobs);
router.get("/nearby", protect, authorize("worker"), getNearbyJobs);
router.get("/employer/my-jobs", protect, authorize("employer"), getMyJobs);
router.get("/:id", getJobById);

router.post("/", protect, authorize("employer"), createJob);
router.put("/:id", protect, authorize("employer"), updateJob);
router.delete("/:id", protect, authorize("employer", "admin"), deleteJob);
router.put("/:id/close", protect, authorize("employer"), closeJob);

module.exports = router;

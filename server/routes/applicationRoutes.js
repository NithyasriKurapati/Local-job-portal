const express = require("express");
const {
  applyForJob,
  cancelApplication,
  getMyApplications,
  getJobApplicants,
  acceptApplication,
  rejectApplication,
} = require("../controllers/applicationController");
const { protect } = require("../middleware/auth");
const { authorize } = require("../middleware/role");

const router = express.Router();

router.post("/:jobId", protect, authorize("worker"), applyForJob);
router.delete("/:id", protect, authorize("worker"), cancelApplication);
router.get("/my-applications", protect, authorize("worker"), getMyApplications);

router.get("/job/:jobId", protect, authorize("employer"), getJobApplicants);
router.put("/:id/accept", protect, authorize("employer"), acceptApplication);
router.put("/:id/reject", protect, authorize("employer"), rejectApplication);

module.exports = router;

const express = require("express");
const {
  updateProfile,
  uploadPhoto,
  saveJob,
  unsaveJob,
  getSavedJobs,
} = require("../controllers/userController");
const { protect } = require("../middleware/auth");
const { authorize } = require("../middleware/role");
const upload = require("../middleware/upload");

const router = express.Router();

router.put("/profile", protect, updateProfile);
router.post("/upload-photo", protect, upload.single("photo"), uploadPhoto);

router.post("/save-job/:jobId", protect, authorize("worker"), saveJob);
router.delete("/save-job/:jobId", protect, authorize("worker"), unsaveJob);
router.get("/saved-jobs", protect, authorize("worker"), getSavedJobs);

module.exports = router;

const express = require("express");
const router = express.Router();
const {
  createGrievance,
  getMyGrievances,
  getAllGrievances,
  getGrievanceById,
  updateStatus,
  assignGrievance,
  addComment,
  exportGrievances,
  deleteGrievance,
} = require("../controllers/grievanceController");
const { protect, authorize } = require("../middleware/auth");
const upload = require("../middleware/upload");

router.use(protect);

router.post("/", upload.array("attachments", 5), createGrievance);
router.get("/my", getMyGrievances);
router.get("/export", authorize("admin"), exportGrievances);
router.get("/", authorize("hr", "manager", "admin"), getAllGrievances);
router.get("/:id", getGrievanceById);
router.patch("/:id/status", authorize("hr", "manager", "admin"), updateStatus);
router.patch("/:id/assign", authorize("hr", "manager", "admin"), assignGrievance);
router.post("/:id/comments", addComment);
router.delete("/:id", authorize("admin"), deleteGrievance);

module.exports = router;

const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const {
  generateInterviewReportController,
  getInterviewReportByIdController,
  getAllInterviewReportsController, // Add this if you have it
} = require("../controllers/interview.controller");
const upload = require("../middlewares/file.middleware");

const interviewRouter = express.Router();

// POST - Generate interview report
interviewRouter.post(
  "/",
  authMiddleware.authUser,
  upload.single("resume"),
  generateInterviewReportController,
);

// GET - Interview report by ID
interviewRouter.get(
  "/report/:interviewId",
  authMiddleware.authUser,
  getInterviewReportByIdController,
);

// GET - All interview reports for logged-in user
interviewRouter.get(
  "/",
  authMiddleware.authUser,
  getAllInterviewReportsController,
);

module.exports = interviewRouter;

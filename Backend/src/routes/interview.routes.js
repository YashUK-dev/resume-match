const express = require("express");
const { rateLimit } = require("express-rate-limit");
const authMiddleware = require("../middlewares/auth.middleware");
const {
  generateInterviewReportController,
  getInterviewReportByIdController,
  getAllInterviewReportsController,
} = require("../controllers/interview.controller");
const upload = require("../middlewares/file.middleware");

const interviewRouter = express.Router();

const aiReportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "AI report generation limit reached. Please try again later." },
});

// POST - Generate interview report
interviewRouter.post(
  "/",
  authMiddleware.authUser,
  aiReportLimiter,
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

const mongoose = require("mongoose");
const { z } = require("zod");
const pdfParse = require("pdf-parse");
const generateInterviewReport = require("../services/ai.service");
const interviewReportModel = require("../models/interviewReport.model");

const reportInputSchema = z.object({
  jobDescription: z
    .string()
    .trim()
    .min(10, "Job description is too short")
    .max(15000, "Job description is too long"),
  selfDescription: z
    .string()
    .trim()
    .max(5000, "Self description is too long")
    .optional()
    .default(""),
});

async function generateInterviewReportController(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Resume PDF file is required" });
    }

    const parsed = reportInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0]?.message || "Invalid input",
      });
    }

    const { selfDescription, jobDescription } = parsed.data;
    const resumeContent = await new pdfParse.PDFParse(
      Uint8Array.from(req.file.buffer),
    ).getText();

    const interViewReportByAi = await generateInterviewReport({
      resume: resumeContent.text,
      selfDescription,
      jobDescription,
    });

    const interviewReport = await interviewReportModel.create({
      user: req.user.id,
      resume: resumeContent.text,
      selfDescription,
      jobDescription,
      ...interViewReportByAi,
    });

    return res.status(201).json({
      message: "Interview report generated successfully.",
      interviewReport,
    });
  } catch (error) {
    console.error("Error generating interview report:", error);
    return res.status(500).json({
      message: "Error generating interview report",
      ...(process.env.NODE_ENV !== "production" && { error: error.message }),
    });
  }
}

// Get interviewReport by interviewId
async function getInterviewReportByIdController(req, res) {
  try {
    const { interviewId } = req.params;
    if (!mongoose.isValidObjectId(interviewId)) {
      return res.status(400).json({ message: "Invalid interview report ID" });
    }

    const interviewReport = await interviewReportModel.findOne({
      _id: interviewId,
      user: req.user.id,
    });

    if (!interviewReport) {
      return res.status(404).json({
        message: "Interview report not found.",
      });
    }

    return res.status(200).json({
      message: "Interview report fetched successfully",
      interviewReport,
    });
  } catch (error) {
    console.error("Error fetching interview report:", error);
    return res.status(500).json({
      message: "Error fetching interview report",
      ...(process.env.NODE_ENV !== "production" && { error: error.message }),
    });
  }
}

// Get all interview reports for logged-in user
async function getAllInterviewReportsController(req, res) {
  try {
    const interviewReports = await interviewReportModel
      .find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .select(
        "-resume -selfDescription -jobDescription -__v -technicalQuestions -behaviouralQuestions -skillGaps -prepPlan",
      );

    if (!interviewReports || interviewReports.length === 0) {
      return res.status(404).json({
        message: "No interview reports found.",
      });
    }

    return res.status(200).json({
      message: "Interview reports fetched successfully",
      interviewReports,
    });
  } catch (error) {
    console.error("Error fetching interview reports:", error);
    return res.status(500).json({
      message: "Error fetching interview reports",
      ...(process.env.NODE_ENV !== "production" && { error: error.message }),
    });
  }
}

module.exports = {
  generateInterviewReportController,
  getInterviewReportByIdController,
  getAllInterviewReportsController,
};

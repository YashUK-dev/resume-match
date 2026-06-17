const mongoose = require("mongoose");

/**
 *-job description
 *-resume text
 *-self descr
 *-match score
 technical qns [{}]
 behaviour qns []
 skil gaps []
 prep plan  :[{}]
 */

const techQuestionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, "Technical question is required"],
    },
    intention: {
      type: String,
      required: [true, "Intention behind the question is required"],
    },
    answer: {
      type: String,
      required: [true, "Answer to the technical question is required"],
    },
  },
  {
    _id: false,
  },
);

const behaviouralQuestionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, "Behavioural question is required"],
    },
    intention: {
      type: String,
      required: [true, "Intention behind the question is required"],
    },
    answer: {
      type: String,
      required: [true, "Answer to the behavioural question is required"],
    },
  },
  {
    _id: false,
  },
);

const skillGapSchema = new mongoose.Schema(
  {
    skill: {
      type: String,
      required: [true, "Skill gap is required"],
    },
    severity: {
      type: String,
      enum: ["Low", "Medium", "High"],
      required: [true, "Severity of the skill gap is required"],
    },
  },
  {
    _id: false,
  },
);

const prepPlanSchema = new mongoose.Schema({
  day: {
    type: Number,
    required: [true, "Day number is required"],
  },
  focusArea: {
    type: String,
    required: [true, "Focus area for the day is required"],
  },
  tasks: [
    {
      type: String,
      required: [true, "Task for the day is required"],
    },
  ],
});

const interviewReportSchema = new mongoose.Schema(
  {
    jobDescription: {
      type: String,
      required: [true, "Job description is required"],
    },
    resume: {
      type: String,
    },
    selfDescription: {
      type: String,
    },
    matchScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    technicalQuestions: [techQuestionSchema],
    behaviouralQuestions: [behaviouralQuestionSchema],
    skillGaps: [skillGapSchema],
    prepPlan: [prepPlanSchema],
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    title: {
      type: String,
      required: [true, "title is required"],
    },
  },

  {
    timestamps: true,
  },
);

const InterviewReportModel = mongoose.model(
  "InterviewReport",
  interviewReportSchema,
);

module.exports = InterviewReportModel;

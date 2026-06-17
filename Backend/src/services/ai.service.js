const { GoogleGenAI } = require("@google/genai");
const { z } = require("zod");
const { zodToJsonSchema } = require("zod-to-json-schema");

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_GENAI_API_KEY,
});

const interviewReportSchema = z.object({
  matchScore: z
    .number()
    .describe(
      "A score between 0 to 100 indicating how well the candidate's resume matches the job description",
    ),

  technicalQuestions: z
    .array(
      z.object({
        question: z
          .string()
          .describe("The technical question asked during the interview"),
        intention: z
          .string()
          .describe(
            "The intention of the interviewer behind asking this question",
          ),
        answer: z
          .string()
          .describe("How to answer this question, what points to cover"),
      }),
    )
    .describe("Technical questions that can be asked in the interview"),

  behaviouralQuestions: z
    .array(
      // ✅ fixed typo: behvaviouralQuestions → behaviouralQuestions
      z.object({
        question: z
          .string()
          .describe("The behavioural question asked during the interview"),
        intention: z
          .string()
          .describe(
            "The intention of the interviewer behind asking this question",
          ),
        answer: z
          .string()
          .describe("How to answer this question, what points to cover"),
      }),
    )
    .describe("Behavioural questions that can be asked in the interview"),

  skillGaps: z
    .array(
      z.object({
        skill: z.string().describe("The skill which the candidate is lacking"), // ✅ skills → skill
        severity: z
          .enum(["Low", "Medium", "High"])
          .describe("How important this skill is"),
      }),
    )
    .describe("List of skill gaps with their severity"),

  prepPlan: z
    .array(
      z.object({
        day: z
          .number()
          .describe("The day number in the preparation plan, starting from 1"), // ✅ days → day
        focusArea: z.string().describe("The main focus of this day"), // ✅ focus → focusArea
        tasks: z
          .array(z.string())
          .describe("List of tasks to complete on this day"), // ✅ task → tasks
      }),
    )
    .describe("A day-wise preparation plan for the candidate"),
  title: z
    .string()
    .describe(
      "The title of the job for which the interview report is generated",
    ),
});

async function generateInterviewReport({
  resume,
  selfDescription,
  jobDescription,
}) {
  const prompt = `Generate an interview report for a candidate with the following details:
                        Resume: ${resume}
                        Self Description: ${selfDescription}
                        Job Description: ${jobDescription}
`;
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "object",
        properties: {
          title: {
            type: "string",
            description:
              "The title of the job for which the interview report is generated",
          },
          matchScore: {
            type: "number",
            description:
              "A score between 0 to 100 indicating how well the candidate's resume matches the job description",
          },
          technicalQuestions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                question: { type: "string" },
                intention: { type: "string" },
                answer: { type: "string" },
              },
              required: ["question", "intention", "answer"],
            },
          },
          behaviouralQuestions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                question: { type: "string" },
                intention: { type: "string" },
                answer: { type: "string" },
              },
              required: ["question", "intention", "answer"],
            },
          },
          skillGaps: {
            type: "array",
            items: {
              type: "object",
              properties: {
                skill: { type: "string" },
                severity: { type: "string", enum: ["Low", "Medium", "High"] },
              },
              required: ["skill", "severity"],
            },
          },
          prepPlan: {
            type: "array",
            items: {
              type: "object",
              properties: {
                day: { type: "number" },
                focusArea: { type: "string" },
                tasks: { type: "array", items: { type: "string" } },
              },
              required: ["day", "focusArea", "tasks"],
            },
          },
        },
        required: [
          "matchScore",
          "technicalQuestions",
          "behaviouralQuestions",
          "skillGaps",
          "prepPlan",
        ],
      },
    },
  });
  // console.log("Raw Gemini response:", response.text); // ✅ add this

  return JSON.parse(response.text);
}

module.exports = generateInterviewReport;

const parseResume = require("../utils/resumeParser");
const generateInterViewReport = require("../services/ai.service");
const interviewReportModel = require("../models/interviewReport.model");

/**
 * @route POST /api/interview
 * @description Generate new interview report on the basis of user self description, resume pdf, job description
 */
async function generateInterViewReportController(req, res) {
  let resumeContent;

  // Extract resume text
  try {
    resumeContent = await parseResume(req.file);
  } catch {
    return res.status(422).json({
      message:
        "Cannot read this resume. Upload a valid, unlocked PDF, DOC or DOCX.",
    });
  }

  // Check for empty resume
  if (!resumeContent.text) {
    return res.status(422).json({
      message: "No readable text found. Upload a resume with selectable text.",
    });
  }

  try {
    const { selfDescription, jobDescription } = req.body;

    // Generate AI interview report
    const interviewReportByAi = await generateInterViewReport({
      resume: resumeContent.text,
      selfDescription,
      jobDescription,
    });

    // Save report to database
    const interviewReport = await interviewReportModel.create({
      user: req.user.id,
      resume: resumeContent.text,
      selfDescription,
      jobDescription,
      ...interviewReportByAi,
    });

    res.status(201).json({
      message: "Interview Report generated successfully.",
      interviewReport,
    });
  } catch (error) {
    console.error("Interview report generation failed:", {
      name: error.name,
      status: error.status,
    });

    res.status(500).json({
      message: "An error occurred while generating the interview report.",
    });
  }
}

async function getInterviewReportByIdController(req, res) {
  const { interviewId } = req.params;

  const interviewReport = await interviewReportModel.findOne({
    _id: interviewId,
    user: req.user.id,
  });

  if (!interviewReport) {
    return res.status(404).json({
      message: "Interview report not found.",
    });
  }

  res.status(200).json({
    message: "Interview report fetched successfully",
    interviewReport,
  });
}

/**
 * @description Controller to get all interview reports of logged in user.
 */

async function getAllInterviewReportsController(req, res) {
  const interviewReports = await interviewReportModel
    .find({ user: req.user.id })
    .sort({ createdAt: -1 })
    .select(
      "-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan",
    );

  res.status(200).json({
    message: "Interview reports fetched successfully",
    interviewReports,
  });
}
module.exports = {
  generateInterViewReportController,
  getInterviewReportByIdController,
  getAllInterviewReportsController,
};

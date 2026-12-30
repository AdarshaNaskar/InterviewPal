const express = require("express");
const authMiddleware = require("../middlewares/auth.middleware");
const interviewController = require("../controllers/interview.controller");
const uploadResume = require("../middlewares/file.middleware");

const interviewRouter = express.Router();

/**
 * @route POST /api/interview
 * @description Generate new interview report on the basis of user self description, resume pdf, job description
 * @access private
 */
interviewRouter.post(
  "/",
  authMiddleware.authUser,
  uploadResume,
  interviewController.generateInterViewReportController,
);

/**
 * @route GET /api/interview/:interviewId
 * @description Get interview report by interviewId
 * @access private
 */
interviewRouter.get(
  "/report/:interviewId",
  authMiddleware.authUser,
  interviewController.getInterviewReportByIdController,
);

/**
 * @route GET /api/interview/
 * @description Get all interview reports by logged in user
 * @access private
 */
interviewRouter.get(
  "/",
  authMiddleware.authUser,
  interviewController.getAllInterviewReportsController,
);

module.exports = interviewRouter;

const express = require("express");
const { rateLimit } = require("express-rate-limit");
const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middlewares/auth.middleware");

const authRouter = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many authentication attempts. Please try again in 15 minutes." },
});

authRouter.post("/register", authLimiter, authController.registerController);

authRouter.post("/login", authLimiter, authController.loginController);

authRouter.get("/logout", authController.logoutController);

authRouter.get(
  "/get-me",
  authMiddleware.authUser,
  authController.getMeController,
);

module.exports = authRouter;

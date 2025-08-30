import express from "express";
const router = express.Router();
import passport from "passport";
import wrapAsync from "../utils/wrapAsync.js";
import User from "../models/user.js";
import * as userController from "../controllers/users.js";
import { saveRedirectUrl } from "../middleware.js";

// SIGNUP ROUTES
router
  .route("/signup")
  .get(userController.renderSignupForm)
  .post(wrapAsync(userController.signup));

// LOGIN ROUTES
router
  .route("/login")
  .get(userController.renderLoginForm)
  .post(
    saveRedirectUrl,
    passport.authenticate("local", {
      failureRedirect: "/login",
      failureFlash: true,
    }),
    userController.login
  );

// LOGOUT ROUTE
router.get("/logout", userController.logout);

export default router;
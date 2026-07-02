import express from "express";
const router = express.Router();
import wrapAsync from "../utils/wrapAsync.js";
import { isLoggedIn, isOwner, validateListing, isHost } from "../middleware.js";
import * as listingController from "../controllers/listings.js";
import multer from 'multer';
import { storage } from "../CloudConfig.js";
const upload = multer({ storage });

// /listings/
router
  .route("/")
  .get(wrapAsync(listingController.index))
  .post(
    isLoggedIn,
    isHost,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.createListing)
  );

// /listings/new
router.get("/new", isLoggedIn, isHost, listingController.renderNewForm);

// /listings/:id
router
  .route("/:id")
  .get(wrapAsync(listingController.showListing))
  .put(
    isLoggedIn,
    isOwner,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.updateListing)
  )
  .delete(isLoggedIn, isOwner, wrapAsync(listingController.destroyListing));

// /listings/:id/edit
router.get("/:id/edit", isLoggedIn, isOwner, wrapAsync(listingController.renderEditForm));

// /listings/:id/toggle-availability
router.post("/:id/toggle-availability", isLoggedIn, isOwner, wrapAsync(listingController.toggleAvailability));

export default router;
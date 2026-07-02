import express from "express";
const router = express.Router({ mergeParams: true });
import wrapAsync from "../utils/wrapAsync.js";
import { isLoggedIn } from "../middleware.js";
import * as bookingController from "../controllers/bookings.js";

router.get("/checkout", isLoggedIn, wrapAsync(bookingController.renderCheckout));
router.post("/book", isLoggedIn, wrapAsync(bookingController.processBooking));
router.get("/receipt/:bookingId", isLoggedIn, wrapAsync(bookingController.renderReceipt));
router.post("/:bookingId/cancel", isLoggedIn, wrapAsync(bookingController.cancelBooking));

export default router;

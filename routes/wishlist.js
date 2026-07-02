import express from "express";
const router = express.Router();
import wrapAsync from "../utils/wrapAsync.js";
import { isLoggedIn } from "../middleware.js";
import * as wishlistController from "../controllers/wishlist.js";

router.get("/", isLoggedIn, wrapAsync(wishlistController.showWishlist));
router.post("/toggle/:listingId", isLoggedIn, wrapAsync(wishlistController.toggleWishlist));

export default router;

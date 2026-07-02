import User from "../models/user.js";
import Listing from "../models/listing.js";

export const toggleWishlist = async (req, res) => {
  const { listingId } = req.params;
  const user = await User.findById(req.user._id);

  const index = user.wishlist.indexOf(listingId);
  if (index === -1) {
    // Add to wishlist
    user.wishlist.push(listingId);
    await user.save();
    return res.json({ saved: true });
  } else {
    // Remove from wishlist
    user.wishlist.splice(index, 1);
    await user.save();
    return res.json({ saved: false });
  }
};

export const showWishlist = async (req, res) => {
  const user = await User.findById(req.user._id).populate("wishlist");
  const listings = user.wishlist || [];
  res.render("wishlist/index.ejs", { listings });
};

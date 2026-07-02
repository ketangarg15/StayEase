import mongoose from "mongoose";
import initData from "./data.js";
import Listing from "../models/listing.js";

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
main()
  .then(() => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}

const categories = ["trending", "rooms", "iconic cities", "mountains", "castles", "amazing pools", "camping", "farms", "arctic", "domes", "boats"];

const initDB = async () => {
  await Listing.deleteMany({});
  initData.data = initData.data.map((obj) => ({
    ...obj,
    owner: "688df3c13b570bb0a8120641",
    category: obj.category || categories[Math.floor(Math.random() * categories.length)],
    geometry: obj.geometry || { type: "Point", coordinates: [75.7872, 26.9124] }
  }));
  await Listing.insertMany(initData.data);
  console.log("data was initialized");
};

initDB();
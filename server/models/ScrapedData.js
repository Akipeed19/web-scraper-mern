const mongoose = require("mongoose");

const scrapedSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    url: {
      type: String,
      required: [true, "URL is required"],
      trim: true,
      validate: {
        validator: (v) => /^https?:\/\/.+/i.test(v),
        message: "URL must start with http:// or https://",
      },
    },
    title: { type: String, default: "" },
    description: { type: String, default: "" },
    headings: { type: [String], default: [] },
    links: { type: [String], default: [] },
    images: { type: [String], default: [] },
  },
  { timestamps: true }
);

// Third argument forces the collection name: scraped_data
module.exports = mongoose.model("ScrapedData", scrapedSchema, "scraped_data");

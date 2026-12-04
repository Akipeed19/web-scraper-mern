const axios = require("axios");
const cheerio = require("cheerio");
const ScrapedData = require("../models/ScrapedData");
const validateUrl = require("../utils/validateUrl");

const absolute = (href, base) => {
  try {
    return new URL(href, base).href;
  } catch {
    return null;
  }
};
const unique = (arr) => [...new Set(arr.filter(Boolean))];

// POST /api/scrape  -> scrape a URL and INSERT the result
exports.scrapeUrl = async (req, res, next) => {
  try {
    const url = await validateUrl((req.body.url || "").trim());

    let html;
    try {
      const resp = await axios.get(url, {
        timeout: 10000,
        maxContentLength: 5 * 1024 * 1024,
        maxRedirects: 3,
        headers: { "User-Agent": "Mozilla/5.0 (compatible; WebScraperBot/1.0)" },
      });
      html = resp.data;
    } catch (err) {
      const e = new Error(
        err.response
          ? `The website responded with status ${err.response.status}`
          : "Could not fetch that website (timeout or connection error)"
      );
      e.statusCode = 400;
      throw e;
    }
    if (typeof html !== "string") {
      const e = new Error("That URL did not return an HTML page");
      e.statusCode = 400;
      throw e;
    }

    const $ = cheerio.load(html);
    const record = await ScrapedData.create({
      user: req.user._id,
      url,
      title: $("title").first().text().trim(),
      description:
        $('meta[name="description"]').attr("content") ||
        $('meta[property="og:description"]').attr("content") ||
        "",
      headings: $("h1, h2, h3")
        .map((i, el) => $(el).text().replace(/\s+/g, " ").trim())
        .get()
        .filter(Boolean)
        .slice(0, 100),
      links: unique($("a[href]").map((i, el) => absolute($(el).attr("href"), url)).get()).slice(0, 50),
      images: unique($("img[src]").map((i, el) => absolute($(el).attr("src"), url)).get()).slice(0, 20),
    });
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
};

// GET /api/scrape  -> RETRIEVE all records of the logged-in user
exports.getAll = async (req, res, next) => {
  try {
    const records = await ScrapedData.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(records);
  } catch (err) {
    next(err);
  }
};

// GET /api/scrape/stats -> summarize the logged-in user's saved records
exports.getStats = async (req, res, next) => {
  try {
    const [stats] = await ScrapedData.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: null,
          pages: { $sum: 1 },
          headings: { $sum: { $size: { $ifNull: ["$headings", []] } } },
          links: { $sum: { $size: { $ifNull: ["$links", []] } } },
        },
      },
    ]);

    res.json({
      pages: stats?.pages || 0,
      headings: stats?.headings || 0,
      links: stats?.links || 0,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/scrape/:id  -> RETRIEVE one record
exports.getOne = async (req, res, next) => {
  try {
    const rec = await ScrapedData.findOne({ _id: req.params.id, user: req.user._id });
    if (!rec) return res.status(404).json({ message: "Record not found" });
    res.json(rec);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/scrape/:id  -> DELETE one record
exports.remove = async (req, res, next) => {
  try {
    const rec = await ScrapedData.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!rec) return res.status(404).json({ message: "Record not found" });
    res.json({ message: "Record deleted" });
  } catch (err) {
    next(err);
  }
};

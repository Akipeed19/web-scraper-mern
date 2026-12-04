const router = require("express").Router();
const { scrapeUrl, getAll, getStats, getOne, remove } = require("../controllers/scrapeController");
const auth = require("../middleware/auth");

router.use(auth); // every scrape route is private

router.route("/").post(scrapeUrl).get(getAll);
router.get("/stats", getStats);
router.route("/:id").get(getOne).delete(remove);

module.exports = router;

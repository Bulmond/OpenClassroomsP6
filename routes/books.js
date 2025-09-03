const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const sharp = require("../middleware/sharp-config");
const multer = require("../middleware/multer-config");

const bookCtrl = require("../controllers/books");

router.get("/", bookCtrl.getAllBooks);
router.get("/bestrating", bookCtrl.getBestRating);
router.get("/:id", bookCtrl.getOneBook);
router.post("/:id/rating", auth, bookCtrl.createRating);
router.delete("/:id", auth, bookCtrl.deleteBook);
router.post("/", auth, multer, sharp, bookCtrl.createBook);
router.put("/:id", auth, multer, sharp, bookCtrl.updateBook);

module.exports = router;

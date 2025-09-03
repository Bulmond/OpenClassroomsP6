const { error } = require("console");
const Book = require("../models/book");
const getAverage = require("../utils/average");
const fs = require("fs");

exports.getAllBooks = (req, res, next) => {
    Book.find()
        .then((books) => res.status(200).json(books))
        .catch((error) => res.status(404).json({ error }));
};

exports.getOneBook = (req, res, next) => {
    Book.findOne({ _id: req.params.id })
        .then((book) => res.status(200).json(book))
        .catch((error) => res.status(404).json({ error }));
};

exports.getBestRating = (req, res, next) => {
    Book.find()
        .sort({ averageRating: -1 })
        .limit(3)
        .then((books) => res.status(200).json(books))
        .catch((error) => res.status(404).json({ error }));
};

exports.createRating = (req, res, next) => {
    if (req.body.rating <= 5 && req.body.rating >= 0) {
        const ratingObject = { ...req.body, grade: req.body.rating };
        delete ratingObject._id;

        Book.findOne({ _id: req.params.id })
            .then((book) => {
                const newRatings = book.ratings;
                const userIdArray = newRatings.map((ratings) => ratings.userId);

                if (userIdArray.includes(req.auth.userId)) {
                    res.status(403).json({ message: "Unauthorized Request" });
                } else {
                    newRatings.push(ratingObject);

                    const grades = newRatings.map((ratings) => ratings.grade);
                    const averageGrades = getAverage(grades);
                    book.averageRating = averageGrades;
                    Book.updateOne(
                        { _id: req.params.id },
                        {
                            ratings: newRatings,
                            averageRating: averageGrades,
                            _id: req.params.id,
                        }
                    )
                        .then(() => res.status(201).json())
                        .catch((error) => res.status(400).json({ error }));
                    res.status(200).json(book);
                }
            })
            .catch((error) => res.status(404).json({ error }));
    } else {
        res.status(400).json({ error });
    }
};

exports.updateBook = (req, res, next) => {
    const bookObject = req.file
        ? {
              ...JSON.parse(req.body.book),
              imageUrl: `${req.protocol}://${req.get(
                  "host"
              )}/images/optimized_${req.file.filename}`,
          }
        : { ...req.body };

    delete bookObject._userId;
    Book.findOne({ _id: req.params.id })
        .then((book) => {
            if (book.userId != req.auth.userId) {
                res.status(401).json({ message: "Unauthorized Request" });
            } else {
                Book.updateOne(
                    { _id: req.params.id },
                    { ...bookObject, _id: req.params.id }
                )
                    .then(() =>
                        res.status(200).json({ message: "Object modified." })
                    )
                    .catch((error) => res.status(401).json({ error }));
            }
        })
        .catch((error) => {
            res.status(400).json({ error });
        });
};

exports.deleteBook = (req, res, next) => {
    Book.findOne({ _id: req.params.id })
        .then((book) => {
            if (book.userId != req.auth.userId) {
                res.status(403).json({ message: "Unauthorized Request" });
            } else {
                const filename = book.imageUrl.split("/images/")[1];
                fs.unlink(`images/${filename}`, () => {
                    Book.deleteOne({ _id: req.params.id })
                        .then(() => {
                            res.status(200).json({
                                message: "Object deleted.",
                            });
                        })
                        .catch((error) => res.status(401).json({ error }));
                });
            }
        })
        .catch((error) => {
            res.status(500).json({ error });
        });
};

exports.createBook = (req, res, next) => {
    const bookObject = JSON.parse(req.body.book);
    delete bookObject._id;
    delete bookObject._userId;
    const book = new Book({
        ...bookObject,
        userId: req.auth.userId,
        imageUrl: `${req.protocol}://${req.get("host")}/images/optimized_${
            req.file.filename
        }`,
    });

    book.save()
        .then(() => {
            res.status(201).json({ message: "Object saved." });
        })
        .catch((error) => {
            res.status(400).json({ error });
        });
};

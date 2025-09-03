const sharp = require("sharp");
const path = require("path");
const fs = require("fs");

module.exports = (req, res, next) => {
    if (!req.file) return next();
    const filePath = req.file.path;
    const fileName = req.file.filename;
    const newFilePath = path.join("images", `optimized_${fileName}`);

    sharp(filePath)
        .resize({ width: 206, height: 260 })
        .webp({ quality: 50 })
        .toFile(newFilePath)
        .then(() => {
            fs.unlink(filePath, () => {
                req.file.path = newFilePath;
                next();
            });
        })
        .catch((error) => res.status(500).json({ error }));
};

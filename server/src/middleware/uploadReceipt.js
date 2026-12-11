const multer = require("multer");

const storage = multer.memoryStorage();

const allowedMimeTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf"
];

const uploadReceipt = multer({
    storage,

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    },

    fileFilter: (req, file, callback) => {
        if (!allowedMimeTypes.includes(file.mimetype)) {
            return callback(
                new Error(
                    "Only JPG, PNG, WebP and PDF receipts are allowed."
                )
            );
        }

        callback(null, true);
    }
});

module.exports = uploadReceipt;

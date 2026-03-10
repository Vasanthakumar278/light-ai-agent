const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { generatePoster } = require('./posterGenerator');
const { initSchedule, getScheduleStatus } = require('./scheduler');

const router = express.Router();

// Ensure upload + generated folders exist so the scheduler never 500 on startup
const UPLOAD_DIR = path.join(__dirname, 'uploads');
const GENERATED_DIR = path.join(__dirname, 'generated');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
if (!fs.existsSync(GENERATED_DIR)) fs.mkdirSync(GENERATED_DIR, { recursive: true });


// Multer storage setup
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, 'uploads'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, 'img-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { files: 7 } // Strictly 7 files limit
});

/**
 * @route POST /schedule
 * @desc Upload 7 images and schedule them
 */
router.post('/schedule', upload.array('images', 7), async (req, res) => {
    try {
        const { startDate, uploadTime } = req.body;

        if (!req.files || req.files.length !== 7) {
            return res.status(400).json({ status: 'error', message: 'Exactly 7 images are required.' });
        }

        if (!startDate || !uploadTime) {
            return res.status(400).json({ status: 'error', message: 'Start date and upload time are required.' });
        }

        const processedImages = [];

        // Simulate AI Generation for each uploaded image
        for (let i = 0; i < req.files.length; i++) {
            const file = req.files[i];
            const dayNum = i + 1;
            const generatedFileName = `poster-day-${dayNum}-${Date.now()}${path.extname(file.originalname)}`;

            // This takes 2 seconds per mock generation
            const generationResult = await generatePoster(file.path, generatedFileName);

            processedImages.push({
                day: dayNum,
                originalName: file.originalname,
                uploadPath: `/poster-scheduler/uploads/${file.filename}`,
                generatedPath: generationResult.path,
                status: 'Generated', // initial state right after generation
            });
        }

        // Initialize Cron schedule
        initSchedule(startDate, uploadTime, processedImages);

        res.status(200).json({
            status: 'success',
            message: 'Images successfully uploaded, generated, and scheduled.',
            schedule: getScheduleStatus()
        });

    } catch (error) {
        console.error('[Scheduler Controller Error]', error);
        res.status(500).json({ status: 'error', message: 'Internal server error during scheduling.' });
    }
});

/**
 * @route GET /status
 * @desc Get current schedule status
 */
router.get('/status', (req, res) => {
    try {
        res.status(200).json(getScheduleStatus());
    } catch (e) {
        console.error('ERROR IN /status GET:', e);
        res.status(500).json({ status: 'error', message: e.message });
    }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const upload = require('../middleware/upload');

router.post('/generate-ad', aiController.generateAd);
router.post('/target-audience', aiController.targetAudience);
router.post('/adapt-platform', aiController.adaptPlatform);
router.post('/voice-narration', aiController.generateVoice);
router.post('/poster-to-video', aiController.posterToVideo);
router.post('/run-simulation', aiController.runSimulation);
router.post('/upload-image', upload.single('image'), aiController.uploadImage);

module.exports = router;

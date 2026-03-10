const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');

router.get('/', scheduleController.getAll);
router.get('/campaign/:campaignId', scheduleController.getByCampaign);
router.post('/', scheduleController.create);

module.exports = router;

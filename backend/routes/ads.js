const express = require('express');
const router = express.Router();
const adController = require('../controllers/adController');

router.get('/', adController.getAll);
router.get('/campaign/:campaignId', adController.getByCampaign);
router.post('/', adController.create);

module.exports = router;

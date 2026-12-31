const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { getStats, setGoal } = require('../controllers/statsController');

router.use(auth);
router.get('/', getStats);
router.put('/goal', setGoal);

module.exports = router;

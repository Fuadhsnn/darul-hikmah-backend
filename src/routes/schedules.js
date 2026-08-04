const express = require('express');
const router = express.Router();
const scheduleController = require('../controllers/scheduleController');
const { authenticate } = require('../middleware/auth');

router.get('/',    scheduleController.getAll);
router.post('/',   authenticate, scheduleController.create);
router.put('/:id', authenticate, scheduleController.update);
router.delete('/:id', authenticate, scheduleController.destroy);

module.exports = router;

const express = require('express');
const router = express.Router();
const activityController = require('../controllers/activityController');
const { authenticate } = require('../middleware/auth');

router.get('/',    activityController.getAll);
router.get('/:id', activityController.getById);
router.post('/',   authenticate, activityController.create);
router.put('/:id', authenticate, activityController.update);
router.delete('/:id', authenticate, activityController.destroy);

module.exports = router;

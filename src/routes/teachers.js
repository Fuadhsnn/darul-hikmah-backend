const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacherController');
const { authenticate } = require('../middleware/auth');

router.get('/',    teacherController.getAll);
router.get('/:id', teacherController.getById);
router.post('/',   authenticate, teacherController.create);
router.put('/:id', authenticate, teacherController.update);
router.delete('/:id', authenticate, teacherController.destroy);

module.exports = router;

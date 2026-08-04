const express = require('express');
const router = express.Router();
const galleryController = require('../controllers/galleryController');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/',    galleryController.getAll);
router.post('/',   authenticate, upload.single('image'), galleryController.create);
router.put('/:id', authenticate, upload.single('image'), galleryController.update);
router.delete('/:id', authenticate, galleryController.destroy);

module.exports = router;

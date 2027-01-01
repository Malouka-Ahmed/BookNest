const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const {
  getWishlist,
  checkBook,
  addToWishlist,
  removeFromWishlist,
} = require('../controllers/wishlistController');

router.use(auth);
router.get('/', getWishlist);
router.get('/book/:bookId', checkBook);
router.post('/', addToWishlist);
router.delete('/:bookId', removeFromWishlist);

module.exports = router;

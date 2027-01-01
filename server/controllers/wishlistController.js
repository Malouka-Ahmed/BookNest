const mongoose = require('mongoose');
const Wishlist = require('../models/Wishlist');
const Book = require('../models/Book');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// GET /api/wishlist
exports.getWishlist = async (req, res) => {
  try {
    const items = await Wishlist.find({ user: req.userId }).populate('book').sort({ createdAt: -1 });
    res.json(items.filter((i) => i.book)); // skip entries whose book was deleted
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/wishlist/book/:bookId
exports.checkBook = async (req, res) => {
  try {
    if (!isValidId(req.params.bookId)) return res.status(400).json({ message: 'Invalid book id' });
    const found = await Wishlist.exists({ user: req.userId, book: req.params.bookId });
    res.json({ wishlisted: Boolean(found) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/wishlist  { bookId }
exports.addToWishlist = async (req, res) => {
  try {
    const { bookId } = req.body;
    if (!isValidId(bookId)) return res.status(400).json({ message: 'Invalid book id' });
    if (!(await Book.exists({ _id: bookId }))) return res.status(404).json({ message: 'Book not found' });

    // Adding twice is harmless
    await Wishlist.updateOne(
      { user: req.userId, book: bookId },
      { $setOnInsert: { user: req.userId, book: bookId } },
      { upsert: true }
    );
    res.status(201).json({ wishlisted: true });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// DELETE /api/wishlist/:bookId
exports.removeFromWishlist = async (req, res) => {
  try {
    if (!isValidId(req.params.bookId)) return res.status(400).json({ message: 'Invalid book id' });
    await Wishlist.deleteOne({ user: req.userId, book: req.params.bookId });
    res.json({ wishlisted: false });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
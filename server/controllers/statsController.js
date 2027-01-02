const mongoose = require('mongoose');
const UserBook = require('../models/UserBook');
const ReadingGoal = require('../models/ReadingGoal');

// GET /api/stats?year=2026
exports.getStats = async (req, res) => {
  try {
    const year = parseInt(req.query.year, 10) || new Date().getFullYear();
    if (year < 2000 || year > 2100) return res.status(400).json({ message: 'Invalid year' });

    const userId = new mongoose.Types.ObjectId(req.userId);
    const start = new Date(Date.UTC(year, 0, 1));
    const end = new Date(Date.UTC(year + 1, 0, 1));
    const completedMatch = { user: userId, status: 'completed', finishedAt: { $gte: start, $lt: end } };

    const [perMonthRaw, genresRaw, pagesRaw, statusRaw, goal, ratingsRaw, daysRaw] = await Promise.all([
      UserBook.aggregate([
        { $match: completedMatch },
        { $group: { _id: { $month: '$finishedAt' }, count: { $sum: 1 } } },
      ]),
      UserBook.aggregate([
        { $match: completedMatch },
        { $lookup: { from: 'books', localField: 'book', foreignField: '_id', as: 'book' } },
        { $unwind: '$book' },
        { $group: { _id: '$book.genre', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
      UserBook.aggregate([
        { $match: completedMatch },
        { $lookup: { from: 'books', localField: 'book', foreignField: '_id', as: 'book' } },
        { $unwind: '$book' },
        { $group: { _id: null, pages: { $sum: { $ifNull: ['$book.pages', 0] } } } },
      ]),
      UserBook.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      ReadingGoal.findOne({ user: req.userId, year }),
            UserBook.aggregate([
        { $match: { ...completedMatch, rating: { $exists: true, $ne: null } } },
        { $group: { _id: '$rating', count: { $sum: 1 } } },
      ]),
      UserBook.aggregate([
        { $match: { ...completedMatch, startedAt: { $exists: true, $ne: null } } },
        {
          $group: {
            _id: null,
            avg: { $avg: { $divide: [{ $subtract: ['$finishedAt', '$startedAt'] }, 86400000] } },
          },
        },
      ]),
    ]);

    const perMonth = Array(12).fill(0);
    perMonthRaw.forEach((m) => { perMonth[m._id - 1] = m.count; });

    const statusCounts = { reading: 0, completed: 0, wantToRead: 0 };
    statusRaw.forEach((s) => {
      if (s._id === 'reading') statusCounts.reading = s.count;
      if (s._id === 'completed') statusCounts.completed = s.count;
      if (s._id === 'want-to-read') statusCounts.wantToRead = s.count;
    });
        // Ratings grouped into half-star buckets: index 0 = 0.5 stars ... index 9 = 5 stars
    const ratingDist = Array(10).fill(0);
    let ratingSum = 0;
    let ratingCount = 0;
    ratingsRaw.forEach((r) => {
      const idx = Math.min(9, Math.max(0, Math.round(r._id * 2) - 1));
      ratingDist[idx] += r.count;
      ratingSum += r._id * r.count;
      ratingCount += r.count;
    });

    res.json({
      year,
      completed: perMonth.reduce((a, b) => a + b, 0),
      pages: pagesRaw[0]?.pages || 0,
      perMonth,
      topGenres: genresRaw.map((g) => ({ genre: g._id, count: g.count })),
      statusCounts,
      goal: goal ? { year: goal.year, target: goal.target } : null,
      avgRating: ratingCount ? Math.round((ratingSum / ratingCount) * 100) / 100 : 0,
      avgDays: daysRaw[0] ? Math.round(daysRaw[0].avg * 10) / 10 : 0,
      ratingDist,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PUT /api/stats/goal  { year, target }
exports.setGoal = async (req, res) => {
  try {
    const year = parseInt(req.body.year, 10);
    const target = parseInt(req.body.target, 10);

    if (!year || year < 2000 || year > 2100) return res.status(400).json({ message: 'Invalid year' });
    if (!target || target < 1 || target > 1000) {
      return res.status(400).json({ message: 'Goal must be a number from 1 to 1000' });
    }

    const goal = await ReadingGoal.findOneAndUpdate(
      { user: req.userId, year },
      { target },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.json({ year: goal.year, target: goal.target });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
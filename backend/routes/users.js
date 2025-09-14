import express from 'express';
import {
  updateUserProfile,
  addToWatchlist,
  removeFromWatchlist,
  getWatchlist,
  addToWatchHistory,
  getWatchHistory,
  updatePreferences,
  saveQuizResults,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', updateUserProfile);

// @route   GET /api/users/watchlist
// @desc    Get user watchlist
// @access  Private
router.get('/watchlist', getWatchlist);

// @route   POST /api/users/watchlist
// @desc    Add movie to watchlist
// @access  Private
router.post('/watchlist', addToWatchlist);

// @route   DELETE /api/users/watchlist/:id
// @desc    Remove movie from watchlist
// @access  Private
router.delete('/watchlist/:id', removeFromWatchlist);

// @route   GET /api/users/history
// @desc    Get user watch history
// @access  Private
router.get('/history', getWatchHistory);

// @route   POST /api/users/history
// @desc    Add movie to watch history
// @access  Private
router.post('/history', addToWatchHistory);

// @route   PUT /api/users/preferences
// @desc    Update user preferences
// @access  Private
router.put('/preferences', updatePreferences);

// @route   POST /api/users/quiz
// @desc    Save personality quiz results
// @access  Private
router.post('/quiz', saveQuizResults);

export default router;
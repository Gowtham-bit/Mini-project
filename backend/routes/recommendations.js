import express from 'express';
import {
  getContentBasedRecommendations,
  getCollaborativeRecommendations,
  getHybridRecommendations,
  getTimeBasedRecommendations,
  getChatbotRecommendations,
} from '../controllers/recommendationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// @route   GET /api/recommendations/content-based/:movieId
// @desc    Get content-based recommendations for a movie
// @access  Private
router.get('/content-based/:movieId', getContentBasedRecommendations);

// @route   GET /api/recommendations/collaborative
// @desc    Get collaborative filtering recommendations for user
// @access  Private
router.get('/collaborative', getCollaborativeRecommendations);

// @route   GET /api/recommendations/hybrid
// @desc    Get hybrid recommendations for user
// @access  Private
router.get('/hybrid', getHybridRecommendations);

// @route   GET /api/recommendations/time-based
// @desc    Get time-based recommendations
// @access  Private
router.get('/time-based', getTimeBasedRecommendations);

// @route   POST /api/recommendations/chatbot
// @desc    Get recommendations from chatbot
// @access  Private
router.post('/chatbot', getChatbotRecommendations);

export default router;
import express from 'express';
import {
  getPopularMovies,
  searchMovies,
  getMovieDetails,
  getMoviesByGenre,
  getTrendingMovies,
} from '../controllers/movieController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// @route   GET /api/movies/popular
// @desc    Get popular movies
// @access  Public
router.get('/popular', getPopularMovies);

// @route   GET /api/movies/trending
// @desc    Get trending movies
// @access  Public
router.get('/trending', getTrendingMovies);

// @route   GET /api/movies/search
// @desc    Search movies by title
// @access  Public
router.get('/search', searchMovies);

// @route   GET /api/movies/genre/:id
// @desc    Get movies by genre
// @access  Public
router.get('/genre/:id', getMoviesByGenre);

// @route   GET /api/movies/:id
// @desc    Get movie details by ID
// @access  Public
router.get('/:id', getMovieDetails);

export default router;
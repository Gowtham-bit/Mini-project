import fetch from 'node-fetch';
import Movie from '../models/Movie.js';

// TMDB API base URL and key
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_API_KEY = process.env.TMDB_API_KEY;

// Helper function to fetch data from TMDB API
const fetchFromTMDB = async (endpoint, params = {}) => {
  const queryParams = new URLSearchParams({
    api_key: TMDB_API_KEY,
    ...params,
  });

  const response = await fetch(`${TMDB_BASE_URL}${endpoint}?${queryParams}`);
  
  if (!response.ok) {
    throw new Error(`TMDB API error: ${response.status}`);
  }
  
  return await response.json();
};

// @desc    Get popular movies
// @route   GET /api/movies/popular
// @access  Public
export const getPopularMovies = async (req, res) => {
  try {
    const page = req.query.page || 1;
    const data = await fetchFromTMDB('/movie/popular', { page });
    
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get trending movies
// @route   GET /api/movies/trending
// @access  Public
export const getTrendingMovies = async (req, res) => {
  try {
    const timeWindow = req.query.time || 'week'; // day or week
    const data = await fetchFromTMDB(`/trending/movie/${timeWindow}`);
    
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Search movies by title
// @route   GET /api/movies/search
// @access  Public
export const searchMovies = async (req, res) => {
  try {
    const query = req.query.query;
    const page = req.query.page || 1;
    
    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }
    
    const data = await fetchFromTMDB('/search/movie', { query, page });
    
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get movies by genre
// @route   GET /api/movies/genre/:id
// @access  Public
export const getMoviesByGenre = async (req, res) => {
  try {
    const genreId = req.params.id;
    const page = req.query.page || 1;
    
    const data = await fetchFromTMDB('/discover/movie', { 
      with_genres: genreId,
      page,
      sort_by: 'popularity.desc'
    });
    
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get movie details by ID
// @route   GET /api/movies/:id
// @access  Public
export const getMovieDetails = async (req, res) => {
  try {
    const movieId = req.params.id;
    
    // Fetch movie details
    const movieDetails = await fetchFromTMDB(`/movie/${movieId}`, {
      append_to_response: 'credits,videos,keywords,recommendations'
    });
    
    // Check if movie exists in our database
    let movie = await Movie.findOne({ tmdbId: movieId });
    
    // If not, create it
    if (!movie) {
      // Extract relevant data for our database
      const { id, title, overview, genres, vote_average, poster_path, release_date } = movieDetails;
      const director = movieDetails.credits.crew.find(person => person.job === 'Director');
      const cast = movieDetails.credits.cast.slice(0, 10).map(actor => actor.name);
      const keywords = movieDetails.keywords.keywords.map(keyword => keyword.name);
      
      movie = await Movie.create({
        tmdbId: id,
        title,
        overview,
        genres: genres.map(g => g.name),
        rating: vote_average,
        posterPath: poster_path,
        releaseDate: release_date,
        director: director ? director.name : '',
        cast,
        keywords,
      });
    }
    
    // Return TMDB data (more comprehensive)
    res.json(movieDetails);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};
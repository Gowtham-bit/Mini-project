import Movie from '../models/Movie.js';
import User from '../models/User.js';
import fetch from 'node-fetch';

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

// @desc    Get content-based recommendations for a movie
// @route   GET /api/recommendations/content-based/:movieId
// @access  Private
export const getContentBasedRecommendations = async (req, res) => {
  try {
    const movieId = req.params.movieId;
    
    // Get movie recommendations from TMDB API
    const data = await fetchFromTMDB(`/movie/${movieId}/recommendations`);
    
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get collaborative filtering recommendations for user
// @route   GET /api/recommendations/collaborative
// @access  Private
export const getCollaborativeRecommendations = async (req, res) => {
  try {
    // Get user's watch history
    const user = await User.findById(req.user._id);
    
    if (!user.watchHistory || user.watchHistory.length === 0) {
      return res.status(400).json({ 
        message: 'Not enough watch history for recommendations' 
      });
    }
    
    // Get movies similar to those in user's watch history
    // This is a simplified version of collaborative filtering
    // In a real app, you would use a more sophisticated algorithm
    const watchedMovieIds = user.watchHistory.map(item => item.movie);
    
    // Get a random movie from watch history to get recommendations
    const randomIndex = Math.floor(Math.random() * watchedMovieIds.length);
    const randomMovieId = watchedMovieIds[randomIndex];
    
    // Get movie from database
    const movie = await Movie.findById(randomMovieId);
    
    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }
    
    // Get recommendations from TMDB API
    const data = await fetchFromTMDB(`/movie/${movie.tmdbId}/recommendations`);
    
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get hybrid recommendations for user
// @route   GET /api/recommendations/hybrid
// @access  Private
export const getHybridRecommendations = async (req, res) => {
  try {
    // Get user's preferences and watch history
    const user = await User.findById(req.user._id);
    
    // If user has preferences, use them for discovery
    if (user.preferences && user.preferences.genres && user.preferences.genres.length > 0) {
      // Get movies based on user's preferred genres
      const genreIds = user.preferences.genres.join('|');
      
      const data = await fetchFromTMDB('/discover/movie', {
        with_genres: genreIds,
        sort_by: 'popularity.desc',
        page: 1
      });
      
      return res.json(data);
    }
    
    // If user has quiz results, use them
    if (user.quizResults && Object.keys(user.quizResults).length > 0) {
      // Map quiz results to genres
      // This is a simplified example - in a real app, you would have a more sophisticated mapping
      const genreMapping = {
        action: 28,
        adventure: 12,
        comedy: 35,
        drama: 18,
        horror: 27,
        romance: 10749,
        scifi: 878,
        thriller: 53
      };
      
      const genreIds = [];
      
      // Extract genres from quiz results
      for (const [key, value] of Object.entries(user.quizResults)) {
        if (value > 3 && genreMapping[key]) { // If rating > 3 (out of 5)
          genreIds.push(genreMapping[key]);
        }
      }
      
      if (genreIds.length > 0) {
        const data = await fetchFromTMDB('/discover/movie', {
          with_genres: genreIds.join('|'),
          sort_by: 'popularity.desc',
          page: 1
        });
        
        return res.json(data);
      }
    }
    
    // Fallback to popular movies if no preferences or quiz results
    const data = await fetchFromTMDB('/movie/popular');
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get time-based recommendations
// @route   GET /api/recommendations/time-based
// @access  Private
export const getTimeBasedRecommendations = async (req, res) => {
  try {
    // Get current date and time
    const now = new Date();
    const hour = now.getHours();
    
    let recommendationType;
    
    // Morning: Family-friendly content
    if (hour >= 6 && hour < 12) {
      recommendationType = 'family';
    }
    // Afternoon: Action and adventure
    else if (hour >= 12 && hour < 18) {
      recommendationType = 'action';
    }
    // Evening: Drama and romance
    else if (hour >= 18 && hour < 22) {
      recommendationType = 'drama';
    }
    // Night: Thriller and horror
    else {
      recommendationType = 'thriller';
    }
    
    // Map recommendation type to genre IDs
    const genreMapping = {
      family: '10751', // Family
      action: '28|12', // Action and Adventure
      drama: '18|10749', // Drama and Romance
      thriller: '53|27' // Thriller and Horror
    };
    
    // Get recommendations based on time of day
    const data = await fetchFromTMDB('/discover/movie', {
      with_genres: genreMapping[recommendationType],
      sort_by: 'popularity.desc',
      page: 1
    });
    
    res.json({
      time_of_day: recommendationType,
      results: data
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get recommendations from chatbot
// @route   POST /api/recommendations/chatbot
// @access  Private
export const getChatbotRecommendations = async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }
    
    // Simple keyword extraction from user message
    // In a real app, you would use NLP or a language model API
    const keywords = extractKeywords(message.toLowerCase());
    
    if (keywords.length === 0) {
      return res.status(400).json({ 
        message: 'Could not understand your request. Please try again with more details.' 
      });
    }
    
    // Map keywords to genres or search queries
    let searchResults;
    
    // Check for genre keywords
    const genreKeywords = {
      action: 28,
      adventure: 12,
      comedy: 35,
      drama: 18,
      horror: 27,
      romance: 10749,
      scifi: 878,
      thriller: 53,
      fantasy: 14,
      mystery: 9648,
      documentary: 99,
      animation: 16,
      family: 10751
    };
    
    const matchedGenres = [];
    
    for (const keyword of keywords) {
      for (const [genre, id] of Object.entries(genreKeywords)) {
        if (keyword.includes(genre)) {
          matchedGenres.push(id);
        }
      }
    }
    
    // If genres matched, get movies by genre
    if (matchedGenres.length > 0) {
      searchResults = await fetchFromTMDB('/discover/movie', {
        with_genres: matchedGenres.join('|'),
        sort_by: 'popularity.desc',
        page: 1
      });
    } 
    // Otherwise, search by keywords
    else {
      // Join keywords with spaces for search
      const query = keywords.join(' ');
      searchResults = await fetchFromTMDB('/search/movie', { query });
    }
    
    res.json({
      message: `Here are some recommendations based on "${message}"`,
      results: searchResults
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Helper function to extract keywords from user message
const extractKeywords = (message) => {
  // List of common words to filter out
  const stopWords = ['i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', 'your', 'yours', 
                    'yourself', 'yourselves', 'he', 'him', 'his', 'himself', 'she', 'her', 'hers', 
                    'herself', 'it', 'its', 'itself', 'they', 'them', 'their', 'theirs', 'themselves', 
                    'what', 'which', 'who', 'whom', 'this', 'that', 'these', 'those', 'am', 'is', 'are', 
                    'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'having', 'do', 'does', 
                    'did', 'doing', 'a', 'an', 'the', 'and', 'but', 'if', 'or', 'because', 'as', 'until', 
                    'while', 'of', 'at', 'by', 'for', 'with', 'about', 'against', 'between', 'into', 
                    'through', 'during', 'before', 'after', 'above', 'below', 'to', 'from', 'up', 'down', 
                    'in', 'out', 'on', 'off', 'over', 'under', 'again', 'further', 'then', 'once', 'here', 
                    'there', 'when', 'where', 'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more', 
                    'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so', 
                    'than', 'too', 'very', 's', 't', 'can', 'will', 'just', 'don', 'should', 'now', 
                    'movie', 'movies', 'film', 'films', 'watch', 'watching', 'like', 'recommend', 
                    'recommendation', 'recommendations', 'suggest', 'suggestion', 'suggestions'];
  
  // Split message into words and filter out stop words
  const words = message.split(/\s+/);
  const filteredWords = words.filter(word => {
    // Remove punctuation
    const cleanWord = word.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, '');
    // Check if word is not a stop word and has length > 2
    return cleanWord.length > 2 && !stopWords.includes(cleanWord);
  });
  
  return filteredWords;
};
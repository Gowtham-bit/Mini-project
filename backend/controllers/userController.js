import User from '../models/User.js';

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      
      // Update password if provided
      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user watchlist
// @route   GET /api/users/watchlist
// @access  Private
export const getWatchlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('watchlist');

    if (user) {
      res.json(user.watchlist);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Add movie to watchlist
// @route   POST /api/users/watchlist
// @access  Private
export const addToWatchlist = async (req, res) => {
  try {
    const { movieId } = req.body;
    
    if (!movieId) {
      return res.status(400).json({ message: 'Movie ID is required' });
    }

    const user = await User.findById(req.user._id);

    // Check if movie already in watchlist
    if (user.watchlist.includes(movieId)) {
      return res.status(400).json({ message: 'Movie already in watchlist' });
    }

    // Add to watchlist
    user.watchlist.push(movieId);
    await user.save();

    res.status(201).json({ message: 'Movie added to watchlist', watchlist: user.watchlist });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Remove movie from watchlist
// @route   DELETE /api/users/watchlist/:id
// @access  Private
export const removeFromWatchlist = async (req, res) => {
  try {
    const movieId = req.params.id;
    const user = await User.findById(req.user._id);

    // Check if movie is in watchlist
    if (!user.watchlist.includes(movieId)) {
      return res.status(400).json({ message: 'Movie not in watchlist' });
    }

    // Remove from watchlist
    user.watchlist = user.watchlist.filter(id => id.toString() !== movieId);
    await user.save();

    res.json({ message: 'Movie removed from watchlist', watchlist: user.watchlist });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user watch history
// @route   GET /api/users/history
// @access  Private
export const getWatchHistory = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('watchHistory.movie');

    if (user) {
      res.json(user.watchHistory);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Add movie to watch history
// @route   POST /api/users/history
// @access  Private
export const addToWatchHistory = async (req, res) => {
  try {
    const { movieId } = req.body;
    
    if (!movieId) {
      return res.status(400).json({ message: 'Movie ID is required' });
    }

    const user = await User.findById(req.user._id);

    // Add to watch history with timestamp
    user.watchHistory.push({
      movie: movieId,
      watchedAt: Date.now(),
    });

    await user.save();

    res.status(201).json({ message: 'Movie added to watch history' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update user preferences
// @route   PUT /api/users/preferences
// @access  Private
export const updatePreferences = async (req, res) => {
  try {
    const { genres, actors, directors } = req.body;
    const user = await User.findById(req.user._id);

    if (user) {
      // Update preferences
      if (genres) user.preferences.genres = genres;
      if (actors) user.preferences.actors = actors;
      if (directors) user.preferences.directors = directors;

      await user.save();

      res.json({ message: 'Preferences updated', preferences: user.preferences });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Save personality quiz results
// @route   POST /api/users/quiz
// @access  Private
export const saveQuizResults = async (req, res) => {
  try {
    const { results } = req.body;
    
    if (!results) {
      return res.status(400).json({ message: 'Quiz results are required' });
    }

    const user = await User.findById(req.user._id);

    // Save quiz results
    user.quizResults = results;
    await user.save();

    res.status(201).json({ message: 'Quiz results saved', quizResults: user.quizResults });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};
import { useState, useEffect } from 'react';
import { moviesAPI } from '../services/api';
import MovieGrid from '../components/MovieGrid';
import { userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const HomePage = () => {
  const [popularMovies, setPopularMovies] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [watchlist, setWatchlist] = useState([]);
  const { userInfo } = useAuth();

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch popular movies
        const popularResponse = await moviesAPI.getPopular();
        setPopularMovies(popularResponse.data.results);

        // Fetch trending movies
        const trendingResponse = await moviesAPI.getTrending();
        setTrendingMovies(trendingResponse.data.results);

        // Fetch user's watchlist if logged in
        if (userInfo) {
          const watchlistResponse = await userAPI.getWatchlist();
          setWatchlist(watchlistResponse.data);
        }
      } catch (err) {
        setError('Failed to fetch movies. Please try again later.');
        console.error('Error fetching movies:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [userInfo]);

  const handleAddToWatchlist = async (movieId) => {
    if (!userInfo) {
      // Redirect to login if not logged in
      return;
    }

    try {
      await userAPI.addToWatchlist(movieId);
      // Update watchlist
      const watchlistResponse = await userAPI.getWatchlist();
      setWatchlist(watchlistResponse.data);
    } catch (err) {
      console.error('Error adding to watchlist:', err);
    }
  };

  const handleRemoveFromWatchlist = async (movieId) => {
    try {
      await userAPI.removeFromWatchlist(movieId);
      // Update watchlist
      const watchlistResponse = await userAPI.getWatchlist();
      setWatchlist(watchlistResponse.data);
    } catch (err) {
      console.error('Error removing from watchlist:', err);
    }
  };

  return (
    <div className="container mx-auto px-4">
      <section className="mb-12">
        <h1 className="text-4xl font-bold mb-8 text-white">Welcome to MovieMind</h1>
        <p className="text-xl text-gray-300 mb-6">
          Your personal movie recommendation system. Discover new movies tailored to your taste.
        </p>
      </section>

      <MovieGrid
        movies={trendingMovies}
        title="Trending This Week"
        loading={loading}
        error={error}
        watchlist={watchlist}
        onAddToWatchlist={handleAddToWatchlist}
        onRemoveFromWatchlist={handleRemoveFromWatchlist}
      />

      <MovieGrid
        movies={popularMovies}
        title="Popular Movies"
        loading={loading}
        error={error}
        watchlist={watchlist}
        onAddToWatchlist={handleAddToWatchlist}
        onRemoveFromWatchlist={handleRemoveFromWatchlist}
      />
    </div>
  );
};

export default HomePage;
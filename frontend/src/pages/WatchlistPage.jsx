import { useState, useEffect } from 'react';
import { userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import MovieGrid from '../components/MovieGrid';
import { Link } from 'react-router-dom';

const WatchlistPage = () => {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { userInfo, isAuthenticated } = useAuth();

  useEffect(() => {
    const fetchWatchlist = async () => {
      if (!isAuthenticated) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await userAPI.getWatchlist();
        setWatchlist(response.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching watchlist:', err);
        setError('Failed to load your watchlist. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchWatchlist();
  }, [isAuthenticated]);

  const handleRemoveFromWatchlist = async (movieId) => {
    try {
      await userAPI.removeFromWatchlist(movieId);
      setWatchlist(watchlist.filter(movie => movie.id !== movieId));
    } catch (err) {
      console.error('Error removing from watchlist:', err);
      setError('Failed to remove movie from watchlist. Please try again.');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="bg-gray-800 rounded-lg p-8 max-w-md mx-auto">
          <h1 className="text-3xl font-bold mb-4">Sign In Required</h1>
          <p className="text-gray-300 mb-6">
            You need to be signed in to view and manage your watchlist.
          </p>
          <div className="flex justify-center space-x-4">
            <Link
              to="/login"
              className="bg-primary hover:bg-primary-hover text-white font-bold py-2 px-6 rounded-lg transition duration-300"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-6 rounded-lg transition duration-300"
            >
              Register
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white">My Watchlist</h1>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : error ? (
        <div className="bg-red-500 bg-opacity-20 border border-red-500 text-white p-4 rounded-lg mb-6">
          {error}
        </div>
      ) : watchlist.length === 0 ? (
        <div className="text-center py-16">
          <h2 className="text-2xl font-semibold mb-4">Your watchlist is empty</h2>
          <p className="text-gray-400 mb-8 max-w-md mx-auto">
            Start exploring movies and add them to your watchlist to keep track of what you want to watch.
          </p>
          <Link
            to="/movies"
            className="bg-primary hover:bg-primary-hover text-white font-bold py-2 px-6 rounded-lg transition duration-300"
          >
            Explore Movies
          </Link>
        </div>
      ) : (
        <>
          <p className="text-gray-400 mb-6">
            You have {watchlist.length} {watchlist.length === 1 ? 'movie' : 'movies'} in your watchlist.
          </p>
          <MovieGrid
            movies={watchlist}
            loading={false}
            error={null}
            watchlist={watchlist.map(movie => movie.id)}
            onRemoveFromWatchlist={handleRemoveFromWatchlist}
            showRemoveButton={true}
          />
        </>
      )}
    </div>
  );
};

export default WatchlistPage;
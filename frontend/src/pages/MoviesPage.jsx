import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { moviesAPI, userAPI } from '../services/api';
import MovieGrid from '../components/MovieGrid';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { MagnifyingGlassIcon as SearchIcon } from '@heroicons/react/24/outline';

const MoviesPage = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [watchlist, setWatchlist] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [selectedGenre, setSelectedGenre] = useState('');
  const [genres, setGenres] = useState([]);
  const [sortBy, setSortBy] = useState('popularity.desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  
  const location = useLocation();
  const { userInfo } = useAuth();

  const sortOptions = [
    { value: 'popularity.desc', label: 'Most Popular' },
    { value: 'vote_average.desc', label: 'Highest Rated' },
    { value: 'release_date.desc', label: 'Newest' },
    { value: 'release_date.asc', label: 'Oldest' },
  ];

  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const response = await moviesAPI.getGenres();
        setGenres(response.data.genres);
      } catch (err) {
        console.error('Error fetching genres:', err);
      }
    };

    fetchGenres();
  }, []);

  // Parse search query from URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const search = params.get('search');
    if (search) {
      setSearchQuery(search);
    } else {
      setSearchQuery('');
    }
  }, [location.search]);

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        setError(null);
        let response;

        if (searchQuery) {
          // Search for movies
          setIsSearching(true);
          response = await moviesAPI.searchMovies({
            query: searchQuery,
            page: currentPage,
          });
        } else {
          // Fetch movies with filters
          response = await moviesAPI.discover({
            page: currentPage,
            sort_by: sortBy,
            with_genres: selectedGenre,
          });
        }

        setMovies(response.data.results);
        setTotalPages(response.data.total_pages);
        setIsSearching(false);

        // Fetch user's watchlist if logged in
        if (userInfo) {
          const watchlistResponse = await userAPI.getWatchlist();
          setWatchlist(watchlistResponse.data);
        }
      } catch (err) {
        setError('Failed to fetch movies. Please try again later.');
        console.error('Error fetching movies:', err);
        setIsSearching(false);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [currentPage, selectedGenre, sortBy, userInfo, searchQuery]);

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

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo(0, 0);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    // Remove search parameter from URL without navigating
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.delete('search');
    window.history.pushState({}, '', newUrl);
  };

  return (
    <div className="container mx-auto px-4">
      {searchQuery ? (
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Search Results: "{searchQuery}"</h1>
          <button 
            onClick={handleClearSearch}
            className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center"
          >
            <span>Clear Search</span>
          </button>
        </div>
      ) : (
        <h1 className="text-3xl font-bold mb-8 text-white">Explore Movies</h1>
      )}
      
      {/* Filters - Only show when not searching */}
      {!searchQuery && (
        <div className="flex flex-wrap gap-4 mb-8">
        <div className="w-full md:w-auto">
          <label htmlFor="genre" className="block text-sm font-medium text-gray-300 mb-2">
            Genre
          </label>
          <select
            id="genre"
            value={selectedGenre}
            onChange={(e) => {
              setSelectedGenre(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-gray-700 text-white rounded-md px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Genres</option>
            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
        </div>
        
        <div className="w-full md:w-auto">
          <label htmlFor="sortBy" className="block text-sm font-medium text-gray-300 mb-2">
            Sort By
          </label>
          <select
            id="sortBy"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-gray-700 text-white rounded-md px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      )}

      <MovieGrid
        movies={movies}
        loading={loading}
        error={error}
        watchlist={watchlist}
        onAddToWatchlist={handleAddToWatchlist}
        onRemoveFromWatchlist={handleRemoveFromWatchlist}
      />

      {/* Pagination */}
      {!loading && !error && totalPages > 0 && (
        <div className="flex justify-center items-center space-x-2 my-8">
          <Button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            variant="secondary"
          >
            Previous
          </Button>
          
          <span className="text-white">
            Page {currentPage} of {Math.min(totalPages, 500)}
          </span>
          
          <Button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === Math.min(totalPages, 500)}
            variant="secondary"
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};

export default MoviesPage;
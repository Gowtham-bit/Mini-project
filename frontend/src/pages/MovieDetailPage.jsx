import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { moviesAPI, userAPI } from '../services/api';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { StarIcon } from '@heroicons/react/20/solid';
import { PlusIcon, CheckIcon, ClockIcon, CalendarIcon, FilmIcon, UserGroupIcon } from '@heroicons/react/24/outline';

const MovieDetailPage = () => {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [similarMovies, setSimilarMovies] = useState([]);
  const [userRating, setUserRating] = useState(0);
  
  const { userInfo } = useAuth();

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch movie details
        const response = await moviesAPI.getMovieById(id);
        setMovie(response.data);

        // Fetch similar movies
        const similarResponse = await moviesAPI.getSimilarMovies(id);
        setSimilarMovies(similarResponse.data.results.slice(0, 6));

        // Check if movie is in user's watchlist
        if (userInfo) {
          const watchlistResponse = await userAPI.getWatchlist();
          const isInWatchlist = watchlistResponse.data.some(m => m.id === parseInt(id));
          setInWatchlist(isInWatchlist);

          // Get user's rating for this movie if any
          try {
            const ratingResponse = await userAPI.getMovieRating(id);
            if (ratingResponse.data && ratingResponse.data.rating) {
              setUserRating(ratingResponse.data.rating);
            }
          } catch (err) {
            // No rating found, ignore error
          }
        }
      } catch (err) {
        setError('Failed to fetch movie details. Please try again later.');
        console.error('Error fetching movie details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMovieDetails();
  }, [id, userInfo]);

  const handleAddToWatchlist = async () => {
    if (!userInfo) return;

    try {
      await userAPI.addToWatchlist(id);
      setInWatchlist(true);
    } catch (err) {
      console.error('Error adding to watchlist:', err);
    }
  };

  const handleRemoveFromWatchlist = async () => {
    try {
      await userAPI.removeFromWatchlist(id);
      setInWatchlist(false);
    } catch (err) {
      console.error('Error removing from watchlist:', err);
    }
  };

  const handleRateMovie = async (rating) => {
    if (!userInfo) return;

    try {
      await userAPI.rateMovie(id, rating);
      setUserRating(rating);
    } catch (err) {
      console.error('Error rating movie:', err);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-700 rounded w-1/4 mx-auto mb-8"></div>
          <div className="h-96 bg-gray-700 rounded mb-8"></div>
          <div className="h-4 bg-gray-700 rounded w-3/4 mx-auto mb-4"></div>
          <div className="h-4 bg-gray-700 rounded w-1/2 mx-auto"></div>
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold text-white mb-4">
          {error || 'Movie not found'}
        </h2>
        <Button to="/movies">Back to Movies</Button>
      </div>
    );
  }

  const backdropUrl = movie.backdrop_path
    ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
    : null;
  
  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : 'https://via.placeholder.com/500x750?text=No+Poster';

  return (
    <div className="relative">
      {/* Backdrop Image */}
      {backdropUrl && (
        <div className="absolute top-0 left-0 w-full h-[500px] z-0">
          <div 
            className="w-full h-full bg-cover bg-center" 
            style={{ 
              backgroundImage: `url(${backdropUrl})`,
              boxShadow: 'inset 0 -100px 100px -100px #111827'
            }}
          >
            <div className="absolute inset-0 bg-black bg-opacity-70"></div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-12 relative z-10">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Movie Poster */}
          <div className="md:w-1/3 lg:w-1/4">
            <img 
              src={posterUrl} 
              alt={movie.title} 
              className="w-full h-auto rounded-lg shadow-lg"
            />
            
            <div className="mt-6 space-y-4">
              {userInfo ? (
                <Button
                  onClick={inWatchlist ? handleRemoveFromWatchlist : handleAddToWatchlist}
                  fullWidth
                >
                  {inWatchlist ? (
                    <>
                      <CheckIcon className="h-5 w-5 mr-2" />
                      In Watchlist
                    </>
                  ) : (
                    <>
                      <PlusIcon className="h-5 w-5 mr-2" />
                      Add to Watchlist
                    </>
                  )}
                </Button>
              ) : (
                <Button to="/login" fullWidth>
                  Login to Add to Watchlist
                </Button>
              )}
            </div>
          </div>
          
          {/* Movie Details */}
          <div className="md:w-2/3 lg:w-3/4">
            <h1 className="text-4xl font-bold text-white mb-2">{movie.title}</h1>
            
            {movie.tagline && (
              <p className="text-xl text-gray-300 italic mb-6">{movie.tagline}</p>
            )}
            
            <div className="flex flex-wrap items-center gap-4 mb-6">
              {movie.release_date && (
                <div className="flex items-center text-gray-300">
                  <CalendarIcon className="h-5 w-5 mr-1" />
                  {new Date(movie.release_date).getFullYear()}
                </div>
              )}
              
              {movie.runtime && (
                <div className="flex items-center text-gray-300">
                  <ClockIcon className="h-5 w-5 mr-1" />
                  {Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m
                </div>
              )}
              
              {movie.vote_average > 0 && (
                <div className="flex items-center bg-yellow-600 text-white px-2 py-1 rounded">
                  <StarIcon className="h-5 w-5 mr-1" />
                  {movie.vote_average.toFixed(1)}
                </div>
              )}
            </div>
            
            {/* Genres */}
            {movie.genres && movie.genres.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {movie.genres.map(genre => (
                  <span 
                    key={genre.id} 
                    className="bg-gray-700 text-gray-200 px-3 py-1 rounded-full text-sm"
                  >
                    {genre.name}
                  </span>
                ))}
              </div>
            )}
            
            {/* Overview */}
            <div className="mb-8">
              <h2 className="text-2xl font-semibold text-white mb-4">Overview</h2>
              <p className="text-gray-300 leading-relaxed">{movie.overview}</p>
            </div>
            
            {/* User Rating */}
            {userInfo && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-white mb-4">Rate This Movie</h2>
                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => handleRateMovie(rating)}
                      className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors ${
                        rating <= userRating
                          ? 'bg-yellow-600 text-white'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      {rating}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {/* Cast */}
            {movie.credits && movie.credits.cast && movie.credits.cast.length > 0 && (
              <div className="mb-8">
                <h2 className="text-2xl font-semibold text-white mb-4">Cast</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {movie.credits.cast.slice(0, 6).map(person => (
                    <div key={person.id} className="text-center">
                      <div className="w-full aspect-square bg-gray-700 rounded-full overflow-hidden mb-2">
                        {person.profile_path ? (
                          <img 
                            src={`https://image.tmdb.org/t/p/w200${person.profile_path}`} 
                            alt={person.name}
                            className="w-full h-full object-cover" 
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <UserGroupIcon className="h-12 w-12 text-gray-500" />
                          </div>
                        )}
                      </div>
                      <p className="text-white font-medium truncate">{person.name}</p>
                      <p className="text-gray-400 text-sm truncate">{person.character}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Similar Movies */}
            {similarMovies.length > 0 && (
              <div>
                <h2 className="text-2xl font-semibold text-white mb-4">Similar Movies</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {similarMovies.map(movie => (
                    <a 
                      key={movie.id} 
                      href={`/movie/${movie.id}`}
                      className="block group"
                    >
                      <div className="relative aspect-[2/3] bg-gray-800 rounded-lg overflow-hidden mb-2">
                        {movie.poster_path ? (
                          <img 
                            src={`https://image.tmdb.org/t/p/w200${movie.poster_path}`} 
                            alt={movie.title}
                            className="w-full h-full object-cover group-hover:opacity-75 transition-opacity" 
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <FilmIcon className="h-12 w-12 text-gray-500" />
                          </div>
                        )}
                      </div>
                      <p className="text-white font-medium truncate">{movie.title}</p>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieDetailPage;
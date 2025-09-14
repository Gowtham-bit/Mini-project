import { useState } from 'react';
import { Link } from 'react-router-dom';
import { StarIcon, PlusIcon, CheckIcon } from '@heroicons/react/24/solid';

const MovieCard = ({ movie, inWatchlist = false, onAddToWatchlist, onRemoveFromWatchlist }) => {
  const [isHovered, setIsHovered] = useState(false);

  // Format the release date
  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Handle watchlist actions
  const handleWatchlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (inWatchlist) {
      onRemoveFromWatchlist && onRemoveFromWatchlist(movie.id);
    } else {
      onAddToWatchlist && onAddToWatchlist(movie.id);
    }
  };

  return (
    <Link 
      to={`/movie/${movie.id}`}
      className="relative rounded-lg overflow-hidden shadow-lg bg-gray-800 transition-transform duration-300 hover:scale-105"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative aspect-[2/3] overflow-hidden">
        {movie.poster_path ? (
          <img
            src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
            alt={movie.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-700 text-gray-400">
            No Image Available
          </div>
        )}
        
        {/* Rating badge */}
        <div className="absolute top-2 left-2 bg-black bg-opacity-70 rounded-full px-2 py-1 flex items-center">
          <StarIcon className="h-4 w-4 text-yellow-400 mr-1" />
          <span className="text-white text-xs font-bold">
            {movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}
          </span>
        </div>
        
        {/* Watchlist button */}
        {(onAddToWatchlist || onRemoveFromWatchlist) && (
          <button
            onClick={handleWatchlistClick}
            className="absolute top-2 right-2 bg-black bg-opacity-70 rounded-full p-1.5 hover:bg-opacity-90 transition-colors"
          >
            {inWatchlist ? (
              <CheckIcon className="h-5 w-5 text-green-500" />
            ) : (
              <PlusIcon className="h-5 w-5 text-white" />
            )}
          </button>
        )}
        
        {/* Hover overlay with description */}
        {isHovered && (
          <div className="absolute inset-0 bg-black bg-opacity-75 flex flex-col justify-end p-4 transition-opacity duration-300">
            <h3 className="text-white font-bold text-lg mb-1 line-clamp-2">{movie.title}</h3>
            <p className="text-gray-300 text-sm mb-2">{formatDate(movie.release_date)}</p>
            <p className="text-gray-300 text-sm line-clamp-3">{movie.overview}</p>
          </div>
        )}
      </div>
      
      {/* Title shown when not hovered */}
      {!isHovered && (
        <div className="p-3">
          <h3 className="text-white font-bold text-lg mb-1 line-clamp-2">{movie.title}</h3>
          <p className="text-gray-400 text-sm">{formatDate(movie.release_date)}</p>
        </div>
      )}
    </Link>
  );
};

export default MovieCard;
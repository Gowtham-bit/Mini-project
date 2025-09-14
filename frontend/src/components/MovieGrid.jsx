import MovieCard from './MovieCard';

const MovieGrid = ({ movies, title, loading, error, watchlist = [], onAddToWatchlist, onRemoveFromWatchlist }) => {
  // Check if a movie is in the watchlist
  const isInWatchlist = (movieId) => {
    return watchlist.some(item => item === movieId || item.id === movieId);
  };

  return (
    <div className="my-8">
      {title && <h2 className="text-2xl font-bold text-white mb-6">{title}</h2>}
      
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : error ? (
        <div className="bg-red-500 text-white p-4 rounded-md">
          <p>{error}</p>
        </div>
      ) : movies && movies.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              inWatchlist={isInWatchlist(movie.id)}
              onAddToWatchlist={onAddToWatchlist}
              onRemoveFromWatchlist={onRemoveFromWatchlist}
            />
          ))}
        </div>
      ) : (
        <div className="bg-gray-800 text-gray-300 p-8 rounded-md text-center">
          <p>No movies found.</p>
        </div>
      )}
    </div>
  );
};

export default MovieGrid;
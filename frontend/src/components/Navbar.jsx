import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { MagnifyingGlassIcon as SearchIcon, UserIcon, Bars3Icon as MenuIcon, XMarkIcon as XIcon, ChatBubbleLeftRightIcon as ChatIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { userInfo, isAuthenticated } = useAuth();

  const handleSearch = (e) => {
    e?.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/movies?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setShowSearchResults(false);
    }
  };

  const handleSearchChange = async (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    if (query.trim().length >= 2) {
      setIsSearching(true);
      try {
        // Simulate API call with timeout
        setTimeout(() => {
          // This would be replaced with an actual API call in production
          const mockResults = [
            { id: 1, title: query + ' Movie 1', poster_path: '/placeholder.jpg' },
            { id: 2, title: query + ' Movie 2', poster_path: '/placeholder.jpg' },
            { id: 3, title: query + ' Movie 3', poster_path: '/placeholder.jpg' },
          ];
          setSearchResults(mockResults);
          setShowSearchResults(true);
          setIsSearching(false);
        }, 500);
      } catch (error) {
        console.error('Search error:', error);
        setIsSearching(false);
      }
    } else {
      setShowSearchResults(false);
    }
  };
  
  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchResults(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  // Reset search when location changes
  useEffect(() => {
    setSearchQuery('');
    setShowSearchResults(false);
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    navigate('/');
  };
  
  const handleResultClick = (movieId) => {
    navigate(`/movie/${movieId}`);
    setShowSearchResults(false);
    setSearchQuery('');
  };

  return (
    <nav className="bg-gray-900 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center">
              <span className="text-xl font-bold">MovieMind</span>
            </Link>
            <div className="hidden md:ml-6 md:flex md:space-x-4">
              <Link to="/" className="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-700">
                Home
              </Link>
              <Link to="/movies" className="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-700">
                Movies
              </Link>
              <Link to="/recommendations" className="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-700">
                Recommendations
              </Link>
              <Link to="/quiz" className="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-700">
                Personality Quiz
              </Link>
              <Link to="/chatbot" className="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-700">
                MovieMind AI
              </Link>
            </div>
          </div>
          <div className="flex items-center">
            <div className="hidden md:block relative" ref={searchRef}>
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search movies..."
                    className="bg-gray-800 rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
                    value={searchQuery}
                    onChange={handleSearchChange}
                  />
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    {isSearching ? (
                      <div className="h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <SearchIcon className="h-5 w-5 text-gray-400" />
                    )}
                  </div>
                  {searchQuery.trim() && (
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => {
                        setSearchQuery('');
                        setShowSearchResults(false);
                      }}
                    >
                      <XIcon className="h-4 w-4 text-gray-400 hover:text-white" />
                    </button>
                  )}
                </div>
              </form>
              
              {/* Search Results Dropdown */}
              {showSearchResults && searchResults.length > 0 && (
                <div className="absolute mt-2 w-80 bg-gray-800 rounded-md shadow-lg py-1 z-20 max-h-96 overflow-y-auto">
                  {searchResults.map((movie) => (
                    <div
                      key={movie.id}
                      className="px-4 py-2 hover:bg-gray-700 cursor-pointer flex items-center"
                      onClick={() => handleResultClick(movie.id)}
                    >
                      <div className="w-10 h-14 bg-gray-700 rounded overflow-hidden flex-shrink-0 mr-3">
                        {movie.poster_path ? (
                          <img
                            src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`}
                            alt={movie.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-600 text-xs text-gray-400">
                            No Image
                          </div>
                        )}
                      </div>
                      <div className="flex-1 truncate">{movie.title}</div>
                    </div>
                  ))}
                  <div className="px-4 py-2 border-t border-gray-700">
                    <button
                      onClick={handleSearch}
                      className="w-full text-center text-blue-400 hover:text-blue-300 text-sm"
                    >
                      See all results for "{searchQuery}"
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div className="ml-4 flex items-center md:ml-6">
              {userInfo ? (
                <div className="relative">
                  <button
                    onClick={() => navigate('/profile')}
                    className="flex items-center text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-white"
                  >
                    <UserIcon className="h-8 w-8 rounded-full p-1 bg-gray-700" />
                  </button>
                  <div className="hidden group-hover:block absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10">
                    <Link
                      to="/profile"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Your Profile
                    </Link>
                    <Link
                      to="/watchlist"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Watchlist
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Sign out
                    </button>
                  </div>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  Sign In
                </Link>
              )}
            </div>
            <div className="-mr-2 flex md:hidden">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              >
                <span className="sr-only">Open main menu</span>
                {isOpen ? (
                  <XIcon className="block h-6 w-6" aria-hidden="true" />
                ) : (
                  <MenuIcon className="block h-6 w-6" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <Link
              to="/"
              className="block px-3 py-2 rounded-md text-base font-medium hover:bg-gray-700"
              onClick={() => setIsOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/movies"
              className="block px-3 py-2 rounded-md text-base font-medium hover:bg-gray-700"
              onClick={() => setIsOpen(false)}
            >
              Movies
            </Link>
            <Link
              to="/recommendations"
              className="block px-3 py-2 rounded-md text-base font-medium hover:bg-gray-700"
              onClick={() => setIsOpen(false)}
            >
              Recommendations
            </Link>
            <Link
              to="/quiz"
              className="block px-3 py-2 rounded-md text-base font-medium hover:bg-gray-700"
              onClick={() => setIsOpen(false)}
            >
              Personality Quiz
            </Link>
          </div>
          <div className="pt-4 pb-3 border-t border-gray-700">
            <form onSubmit={handleSearch} className="px-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search movies..."
                  className="bg-gray-800 w-full rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={searchQuery}
                  onChange={handleSearchChange}
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  {isSearching ? (
                    <div className="h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <SearchIcon className="h-5 w-5 text-gray-400" />
                  )}
                </div>
                {searchQuery.trim() && (
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => {
                      setSearchQuery('');
                      setShowSearchResults(false);
                    }}
                  >
                    <XIcon className="h-4 w-4 text-gray-400 hover:text-white" />
                  </button>
                )}
              </div>
            </form>
            {userInfo ? (
              <div className="mt-3 px-2 space-y-1">
                <Link
                  to="/profile"
                  className="block px-3 py-2 rounded-md text-base font-medium hover:bg-gray-700"
                  onClick={() => setIsOpen(false)}
                >
                  Your Profile
                </Link>
                <Link
                  to="/watchlist"
                  className="block px-3 py-2 rounded-md text-base font-medium hover:bg-gray-700"
                  onClick={() => setIsOpen(false)}
                >
                  Watchlist
                </Link>
                <Link
                  to="/chatbot"
                  className="block px-3 py-2 rounded-md text-base font-medium hover:bg-gray-700"
                  onClick={() => setIsOpen(false)}
                >
                  MovieMind AI
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setIsOpen(false);
                  }}
                  className="block w-full text-left px-3 py-2 rounded-md text-base font-medium hover:bg-gray-700"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="mt-3 px-2">
                <Link
                  to="/login"
                  className="block w-full text-center bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-md text-base font-medium"
                  onClick={() => setIsOpen(false)}
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
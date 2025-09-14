import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import MovieGrid from '../components/MovieGrid';
import Button from '../components/Button';
import FormInput from '../components/FormInput';

const ProfilePage = () => {
  const { userInfo, updateProfile, logout } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [watchlist, setWatchlist] = useState([]);
  const [watchlistLoading, setWatchlistLoading] = useState(true);
  const [watchlistError, setWatchlistError] = useState(null);

  useEffect(() => {
    if (userInfo) {
      setName(userInfo.name || '');
      setEmail(userInfo.email || '');
    }
  }, [userInfo]);

  useEffect(() => {
    const fetchWatchlist = async () => {
      if (!userInfo) return;

      try {
        setWatchlistLoading(true);
        setWatchlistError(null);
        const response = await userAPI.getWatchlist();
        setWatchlist(response.data);
      } catch (err) {
        setWatchlistError('Failed to fetch your watchlist. Please try again later.');
        console.error('Error fetching watchlist:', err);
      } finally {
        setWatchlistLoading(false);
      }
    };

    fetchWatchlist();
  }, [userInfo]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSuccessMessage('');
    
    // Validation
    if (password && password.length < 6) {
      setFormError('Password must be at least 6 characters');
      return;
    }
    
    if (password && password !== confirmPassword) {
      setFormError('Passwords do not match');
      return;
    }
    
    try {
      setLoading(true);
      await updateProfile({
        name,
        email,
        password: password || undefined,
      });
      setSuccessMessage('Profile updated successfully');
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to update profile');
      console.error('Update profile error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromWatchlist = async (movieId) => {
    try {
      await userAPI.removeFromWatchlist(movieId);
      // Update watchlist
      const response = await userAPI.getWatchlist();
      setWatchlist(response.data);
    } catch (err) {
      console.error('Error removing from watchlist:', err);
    }
  };

  if (!userInfo) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold text-white mb-4">Please log in to view your profile</h2>
        <Button to="/login">Go to Login</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-white">Your Profile</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Information */}
        <div className="lg:col-span-1">
          <div className="bg-gray-800 rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-6 text-white">Account Information</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {formError && (
                <div className="bg-red-500 text-white p-3 rounded-md text-sm">
                  {formError}
                </div>
              )}
              
              {successMessage && (
                <div className="bg-green-500 text-white p-3 rounded-md text-sm">
                  {successMessage}
                </div>
              )}
              
              <FormInput
                id="name"
                label="Name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              
              <FormInput
                id="email"
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              
              <FormInput
                id="password"
                label="New Password (leave blank to keep current)"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              
              <FormInput
                id="confirmPassword"
                label="Confirm New Password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={!password}
              />
              
              <div className="flex space-x-4">
                <Button
                  type="submit"
                  disabled={loading}
                >
                  {loading ? 'Updating...' : 'Update Profile'}
                </Button>
                
                <Button
                  type="button"
                  variant="danger"
                  onClick={logout}
                >
                  Logout
                </Button>
              </div>
            </form>
          </div>
        </div>
        
        {/* Watchlist */}
        <div className="lg:col-span-2">
          <h2 className="text-xl font-semibold mb-6 text-white">Your Watchlist</h2>
          
          <MovieGrid
            movies={watchlist}
            loading={watchlistLoading}
            error={watchlistError}
            watchlist={watchlist.map(movie => movie.id)}
            onRemoveFromWatchlist={handleRemoveFromWatchlist}
            emptyMessage="Your watchlist is empty. Start adding movies you want to watch!"
          />
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
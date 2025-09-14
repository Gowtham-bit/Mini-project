import { useState, useEffect } from 'react';
import { recommendationsAPI, userAPI } from '../services/api';
import MovieGrid from '../components/MovieGrid';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

const RecommendationsPage = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [watchlist, setWatchlist] = useState([]);
  const [recommendationType, setRecommendationType] = useState('content-based');
  const [message, setMessage] = useState('');
  
  const { userInfo } = useAuth();

  const recommendationTypes = [
    { value: 'content-based', label: 'Based on Your Taste' },
    { value: 'collaborative', label: 'People Like You Also Watched' },
    { value: 'hybrid', label: 'Smart Mix' },
    { value: 'time-based', label: 'Trending Now' },
  ];

  useEffect(() => {
    const fetchRecommendations = async () => {
      if (!userInfo) {
        setError('Please log in to get personalized recommendations');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        setMessage('');

        // Fetch recommendations based on selected type
        let response;
        switch (recommendationType) {
          case 'content-based':
            // Get user's watchlist or watch history to use as a base for recommendations
            const watchlistResponse = await userAPI.getWatchlist();
            const userWatchlist = watchlistResponse.data;
            
            if (userWatchlist && userWatchlist.length > 0) {
              // Use the first movie in the watchlist for recommendations
              const movieId = userWatchlist[0].tmdbId;
              response = await recommendationsAPI.getContentBased(movieId);
              setMessage('Recommendations based on movies you liked');
            } else {
              // Fallback to trending if no watchlist
              response = await recommendationsAPI.getTimeBased();
              setMessage('Popular movies right now (add movies to your watchlist for personalized recommendations)');
            }
            break;
          case 'collaborative':
            response = await recommendationsAPI.getCollaborative();
            setMessage('Movies enjoyed by users with similar taste');
            break;
          case 'hybrid':
            response = await recommendationsAPI.getHybrid();
            setMessage('Our best recommendations using multiple algorithms');
            break;
          case 'time-based':
            response = await recommendationsAPI.getTimeBased();
            setMessage('Popular movies right now');
            break;
          default:
            response = await recommendationsAPI.getContentBased();
            setMessage('Recommendations based on movies you liked');
        }

        setRecommendations(response.data);

        // Fetch user's watchlist
        const watchlistResponse = await userAPI.getWatchlist();
        setWatchlist(watchlistResponse.data);
      } catch (err) {
        setError('Failed to fetch recommendations. Please try again later.');
        console.error('Error fetching recommendations:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [recommendationType, userInfo]);

  const handleAddToWatchlist = async (movieId) => {
    if (!userInfo) return;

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

  const handleChatbotRecommendation = async () => {
    try {
      setLoading(true);
      setError(null);
      setMessage('Generating recommendations based on your conversation...');
      
      // This would be connected to a chat interface in a real app
      const userMessage = 'I want to watch something with action and comedy, but not too violent';
      
      const response = await recommendationsAPI.getChatbotRecommendations(userMessage);
      setRecommendations(response.data);
      setMessage(`Recommendations based on: "${userMessage}"`);
    } catch (err) {
      setError('Failed to get chatbot recommendations. Please try again.');
      console.error('Error with chatbot recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4">
      <h1 className="text-3xl font-bold mb-8 text-white">Your Recommendations</h1>
      
      {!userInfo && (
        <div className="bg-blue-600 text-white p-4 rounded-md mb-8">
          <p>Please log in to get personalized movie recommendations.</p>
        </div>
      )}
      
      {/* Recommendation Type Selector */}
      <div className="mb-8">
        <div className="flex flex-wrap gap-3 mb-4">
          {recommendationTypes.map((type) => (
            <Button
              key={type.value}
              onClick={() => setRecommendationType(type.value)}
              variant={recommendationType === type.value ? 'primary' : 'secondary'}
            >
              {type.label}
            </Button>
          ))}
          
          <Button 
            onClick={handleChatbotRecommendation}
            variant={recommendationType === 'chatbot' ? 'primary' : 'secondary'}
          >
            Ask MovieMind
          </Button>
        </div>
        
        {message && <p className="text-gray-300 italic">{message}</p>}
      </div>

      <MovieGrid
        movies={recommendations}
        loading={loading}
        error={error}
        watchlist={watchlist}
        onAddToWatchlist={handleAddToWatchlist}
        onRemoveFromWatchlist={handleRemoveFromWatchlist}
      />

      {!loading && !error && recommendations.length === 0 && userInfo && (
        <div className="text-center py-12">
          <h3 className="text-xl text-gray-300 mb-4">No recommendations available yet</h3>
          <p className="text-gray-400">
            Try rating more movies or explore different recommendation types.
          </p>
        </div>
      )}
    </div>
  );
};

export default RecommendationsPage;
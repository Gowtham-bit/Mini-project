import { useState, useEffect, useRef } from 'react';
import { recommendationsAPI } from '../services/api';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { PaperAirplaneIcon } from '@heroicons/react/24/solid';
import MovieGrid from '../components/MovieGrid';

const ChatbotPage = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  
  const { userInfo } = useAuth();

  // Add initial bot message when component mounts
  useEffect(() => {
    setMessages([
      {
        id: 'welcome',
        sender: 'bot',
        text: 'Hi there! I\'m MovieMind, your AI movie recommendation assistant. Tell me what kind of movie you\'re in the mood for, or ask me for recommendations based on your preferences!',
        timestamp: new Date(),
      },
    ]);
  }, []);

  // Scroll to bottom of messages when new messages are added
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    
    if (!input.trim()) return;
    
    const userMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: input.trim(),
      timestamp: new Date(),
    };
    
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    
    try {
      // Get chatbot response
      const response = await recommendationsAPI.getChatbotRecommendations(userMessage.text);
      
      // Add bot response message
      const botMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: response.data.message || 'Here are some movies you might enjoy!',
        timestamp: new Date(),
      };
      
      setMessages((prev) => [...prev, botMessage]);
      
      // Set recommendations if any
      if (response.data.recommendations && response.data.recommendations.length > 0) {
        setRecommendationsLoading(true);
        setRecommendations(response.data.recommendations);
        setRecommendationsLoading(false);
      }
    } catch (err) {
      console.error('Error getting chatbot response:', err);
      
      // Add error message
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: 'Sorry, I had trouble processing your request. Please try again.',
        timestamp: new Date(),
        isError: true,
      };
      
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Example suggestions for users
  const suggestions = [
    'I want to watch something funny',
    'Recommend a sci-fi movie from the last 5 years',
    'What are some good thriller movies?',
    'I like movies similar to The Godfather',
    'Show me family-friendly movies',
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-white">Chat with MovieMind</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chat Interface */}
        <div className="lg:col-span-2 bg-gray-800 rounded-lg shadow-lg overflow-hidden flex flex-col h-[600px]">
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${message.sender === 'user'
                    ? 'bg-blue-600 text-white'
                    : message.isError
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-700 text-white'}`}
                >
                  <p className="whitespace-pre-wrap">{message.text}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          
          {/* Input Area */}
          <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-700 bg-gray-800">
            <div className="flex space-x-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask MovieMind for recommendations..."
                className="flex-1 bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows="2"
                disabled={loading}
              />
              <Button
                type="submit"
                disabled={loading || !input.trim()}
                className="self-end"
              >
                {loading ? (
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <PaperAirplaneIcon className="h-5 w-5" />
                )}
              </Button>
            </div>
          </form>
        </div>
        
        {/* Suggestions and Info */}
        <div className="space-y-6">
          {/* Suggestions */}
          <div className="bg-gray-800 rounded-lg shadow-lg p-4">
            <h2 className="text-xl font-semibold mb-4 text-white">Try asking about:</h2>
            <div className="space-y-2">
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setInput(suggestion);
                  }}
                  className="w-full text-left p-2 rounded-md bg-gray-700 text-white hover:bg-gray-600 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
          
          {/* Info */}
          <div className="bg-gray-800 rounded-lg shadow-lg p-4">
            <h2 className="text-xl font-semibold mb-4 text-white">About MovieMind</h2>
            <p className="text-gray-300">
              MovieMind uses AI to understand your preferences and provide personalized movie recommendations.
              You can ask for specific genres, themes, or even describe your mood to get tailored suggestions.
            </p>
          </div>
        </div>
      </div>
      
      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div className="mt-12">
          <h2 className="text-2xl font-semibold mb-6 text-white">Your Recommendations</h2>
          <MovieGrid
            movies={recommendations}
            loading={recommendationsLoading}
            error={null}
            watchlist={[]}
          />
        </div>
      )}
    </div>
  );
};

export default ChatbotPage;
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { recommendationsAPI } from '../services/api';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

const QuizPage = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const { userInfo } = useAuth();
  const navigate = useNavigate();

  // Quiz questions
  const questions = [
    {
      id: 'mood',
      question: 'What kind of mood are you in today?',
      options: [
        { value: 'happy', label: 'Happy and upbeat' },
        { value: 'relaxed', label: 'Relaxed and calm' },
        { value: 'thoughtful', label: 'Thoughtful and introspective' },
        { value: 'excited', label: 'Excited and energetic' },
        { value: 'sad', label: 'Sad or melancholic' },
      ],
    },
    {
      id: 'genre',
      question: 'Which movie genre do you generally prefer?',
      options: [
        { value: 'action', label: 'Action and Adventure' },
        { value: 'comedy', label: 'Comedy' },
        { value: 'drama', label: 'Drama' },
        { value: 'scifi', label: 'Science Fiction and Fantasy' },
        { value: 'horror', label: 'Horror and Thriller' },
        { value: 'romance', label: 'Romance' },
      ],
    },
    {
      id: 'pace',
      question: 'What pace of movie do you prefer?',
      options: [
        { value: 'fast', label: 'Fast-paced and exciting' },
        { value: 'medium', label: 'Balanced pace' },
        { value: 'slow', label: 'Slow and thoughtful' },
      ],
    },
    {
      id: 'company',
      question: 'Who are you watching with?',
      options: [
        { value: 'alone', label: 'Just myself' },
        { value: 'partner', label: 'My partner' },
        { value: 'friends', label: 'Friends' },
        { value: 'family', label: 'Family' },
      ],
    },
    {
      id: 'length',
      question: 'How much time do you have?',
      options: [
        { value: 'short', label: 'Less than 90 minutes' },
        { value: 'medium', label: '90-120 minutes' },
        { value: 'long', label: 'Over 2 hours' },
        { value: 'any', label: 'No time constraints' },
      ],
    },
  ];

  const handleAnswer = (questionId, answer) => {
    setAnswers({
      ...answers,
      [questionId]: answer,
    });
    
    // Move to next question or submit if last question
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    if (!userInfo) {
      // Redirect to login if not logged in
      navigate('/login', { state: { from: '/quiz' } });
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      // Submit quiz answers to get personalized recommendations
      await recommendationsAPI.submitQuiz(answers);
      
      // Redirect to recommendations page
      navigate('/recommendations');
    } catch (err) {
      setError('Failed to process your quiz. Please try again.');
      console.error('Error submitting quiz:', err);
    } finally {
      setLoading(false);
    }
  };

  const currentQuestionData = questions[currentQuestion];

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-2xl mx-auto bg-gray-800 rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold mb-8 text-white text-center">Movie Personality Quiz</h1>
        
        {/* Progress bar */}
        <div className="w-full bg-gray-700 rounded-full h-2.5 mb-8">
          <div 
            className="bg-blue-600 h-2.5 rounded-full" 
            style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
          ></div>
        </div>
        
        {error && (
          <div className="bg-red-500 text-white p-4 rounded-md mb-6">
            {error}
          </div>
        )}
        
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-6 text-white">
            {currentQuestionData.question}
          </h2>
          
          <div className="space-y-3">
            {currentQuestionData.options.map((option) => (
              <button
                key={option.value}
                onClick={() => handleAnswer(currentQuestionData.id, option.value)}
                className={`w-full text-left p-4 rounded-md transition-colors ${answers[currentQuestionData.id] === option.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-white hover:bg-gray-600'}`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        
        <div className="flex justify-between">
          <Button
            onClick={handlePrevious}
            disabled={currentQuestion === 0 || loading}
            variant="secondary"
          >
            Previous
          </Button>
          
          {currentQuestion < questions.length - 1 ? (
            <Button
              onClick={() => setCurrentQuestion(currentQuestion + 1)}
              disabled={!answers[currentQuestionData.id] || loading}
            >
              Next
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={!answers[currentQuestionData.id] || loading}
            >
              {loading ? 'Processing...' : 'Get Recommendations'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizPage;
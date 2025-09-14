# MovieMind - Movie Recommendation System

MovieMind is a personalized movie recommendation system that helps users discover movies based on their preferences, viewing history, and interactive features like quizzes and a chatbot assistant.

## Features

- **Personalized Recommendations**: Get movie recommendations based on your preferences and viewing history
- **Movie Exploration**: Browse popular and trending movies with filtering options
- **Watchlist Management**: Save movies to watch later
- **User Profiles**: Create and manage your profile
- **Preference Quiz**: Take a quiz to get more tailored recommendations
- **AI Chatbot**: Chat with MovieMind AI assistant for personalized recommendations

## Tech Stack

### Frontend
- React.js with Vite
- React Router for navigation
- Tailwind CSS for styling
- Context API for state management
- Axios for API requests

### Backend
- Node.js with Express
- MongoDB for database
- JWT for authentication
- TMDB API integration for movie data

## Project Structure

```
├── frontend/               # React frontend
│   ├── public/             # Static files
│   ├── src/                # Source files
│   │   ├── components/     # Reusable components
│   │   ├── context/        # Context providers
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── utils/          # Utility functions
│   │   ├── App.jsx         # Main App component
│   │   └── main.jsx        # Entry point
│   ├── .env                # Environment variables
│   └── package.json        # Dependencies
│
├── backend/                # Node.js backend
│   ├── config/             # Configuration files
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Custom middleware
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── services/           # Business logic
│   ├── utils/              # Utility functions
│   ├── .env                # Environment variables
│   └── package.json        # Dependencies
│
└── README.md               # Project documentation
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- TMDB API key (get from [themoviedb.org](https://www.themoviedb.org/documentation/api))

### Backend Setup

1. Navigate to the backend directory:
   ```
   cd backend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Configure environment variables:
   - Create a `.env` file in the backend directory (if not already present)
   - Add the following variables:
     ```
     PORT=5000
     MONGO_URI=mongodb://localhost:27017/movierecommendation
     MONGODB_URI=mongodb://localhost:27017/movierecommendation
     JWT_SECRET=your_jwt_secret_key_here
     TMDB_API_KEY=your_tmdb_api_key_here
     NODE_ENV=development
     FRONTEND_URL=http://localhost:5173
     API_PREFIX=/api
     ```
   - Replace placeholder values with your actual credentials

4. Start the backend server:
   ```
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```
   cd frontend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Configure environment variables:
   - Create a `.env` file in the frontend directory (if not already present)
   - Add the following variables:
     ```
     VITE_APP_API_URL=http://localhost:5000/api
     VITE_APP_TMDB_API_KEY=your_tmdb_api_key_here
     VITE_APP_TITLE=MovieMind
     VITE_APP_DESCRIPTION=Your Personal Movie Recommendation System
     ```
   - Replace placeholder values with your actual credentials

4. Start the frontend development server:
   ```
   npm run dev
   ```

5. Open your browser and navigate to `http://localhost:5173`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login a user
- `GET /api/auth/me` - Get current user info

### Movies
- `GET /api/movies/popular` - Get popular movies
- `GET /api/movies/trending` - Get trending movies
- `GET /api/movies/:id` - Get movie details
- `GET /api/movies/search` - Search movies

### User
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/watchlist` - Get user watchlist
- `POST /api/users/watchlist/:movieId` - Add movie to watchlist
- `DELETE /api/users/watchlist/:movieId` - Remove movie from watchlist

### Recommendations
- `GET /api/recommendations/personalized` - Get personalized recommendations
- `POST /api/recommendations/quiz` - Submit quiz answers for recommendations
- `POST /api/recommendations/chatbot` - Get chatbot recommendations

## Deployment

### Backend Deployment
1. Set up a MongoDB Atlas cluster
2. Deploy to a hosting service like Heroku, Render, or Railway
3. Set environment variables in the hosting platform

### Frontend Deployment
1. Build the frontend:
   ```
   npm run build
   ```
2. Deploy the `dist` folder to a static hosting service like Netlify, Vercel, or GitHub Pages

## License

This project is licensed under the MIT License.

## Acknowledgements

- [TMDB API](https://www.themoviedb.org/documentation/api) for movie data
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [React](https://reactjs.org/) for the frontend framework
- [Express](https://expressjs.com/) for the backend framework
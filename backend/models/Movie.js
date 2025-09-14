import mongoose from 'mongoose';

const movieSchema = new mongoose.Schema(
  {
    tmdbId: {
      type: Number,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
    },
    overview: String,
    posterPath: String,
    backdropPath: String,
    releaseDate: Date,
    genres: [Number],
    runtime: Number,
    voteAverage: Number,
    popularity: Number,
    cast: [
      {
        id: Number,
        name: String,
        character: String,
        profilePath: String,
      },
    ],
    director: {
      id: Number,
      name: String,
    },
    keywords: [String],
    trailerKey: String,
    // Fields for recommendation engine
    features: {
      genreVector: [Number], // Normalized genre weights
      castVector: [Number],  // Actor/director importance
      keywordVector: [Number], // TF-IDF of keywords
    },
  },
  {
    timestamps: true,
  }
);

const Movie = mongoose.model('Movie', movieSchema);

export default Movie;
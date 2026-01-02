import React from 'react'
import {withRouter} from 'react-router-dom'
import Loader from 'react-loader-spinner'
import NavBar from '../NavBar'
import './index.css'

const API_KEY = 'f32b79895b21468afbdd6d5342cbf3da' // Your existing key

class MovieDetails extends React.Component {
  state = {
    isLoading: true,
    movieDetails: null,
    castDetails: [],
  }

  componentDidMount() {
    this.getMovieData()
  }

  getMovieData = async () => {
    const {match} = this.props
    const {params} = match
    const {id} = params

    // Fetch movie details and cast in parallel
    const moviePromise = fetch(
      `https://api.themoviedb.org/3/movie/${id}?api_key=${API_KEY}&language=en-US`,
    )
    const castPromise = fetch(
      `https://api.themoviedb.org/3/movie/${id}/credits?api_key=${API_KEY}&language=en-US`,
    )

    try {
      const [movieResponse, castResponse] = await Promise.all([
        moviePromise,
        castPromise,
      ])

      const movieData = await movieResponse.json()
      const castData = await castResponse.json()

      // Format movie details
      const formattedMovie = {
        id: movieData.id,
        title: movieData.title,
        posterPath: `https://image.tmdb.org/t/p/w500${movieData.poster_path}`,
        backdropPath: `https://image.tmdb.org/t/p/original${movieData.backdrop_path}`,
        voteAverage: movieData.vote_average,
        runtime: movieData.runtime,
        genres: movieData.genres.map(genre => genre.name).join(', '),
        releaseDate: movieData.release_date,
        overview: movieData.overview,
      }

      // Format cast (first 12 actors only)
      const formattedCast = castData.cast.slice(0, 12).map(castMember => ({
        id: castMember.id,
        name: castMember.name,
        character: castMember.character,
        profilePath: castMember.profile_path
          ? `https://image.tmdb.org/t/p/w500${castMember.profile_path}`
          : 'https://via.placeholder.com/150x225?text=No+Image',
      }))

      this.setState({
        movieDetails: formattedMovie,
        castDetails: formattedCast,
        isLoading: false,
      })
    } catch (error) {
      this.setState({isLoading: false})
      console.error('Error fetching movie details:', error)
    }
  }

  renderMovieDetailsSection = () => {
    const {movieDetails} = this.state

    return (
      <section className="movie-details-section p-4 mb-5">
        <div className="row align-items-center">
          <div className="col-md-4 mb-4">
            <img
              src={movieDetails.posterPath}
              alt={movieDetails.title}
              className="img-fluid rounded shadow movie-poster-detail"
            />
          </div>
          <div className="col-md-8">
            <h1 className="movie-title-detail mb-4">{movieDetails.title}</h1>
            <div className="row mb-4">
              <div className="col-md-3">
                <p className="mb-1">
                  <strong>Rating:</strong> {movieDetails.voteAverage}
                </p>
              </div>
              <div className="col-md-3">
                <p className="mb-1">
                  <strong>Duration:</strong> {movieDetails.runtime} min
                </p>
              </div>
              <div className="col-md-3">
                <p className="mb-1">
                  <strong>Genre:</strong> {movieDetails.genres}
                </p>
              </div>
              <div className="col-md-3">
                <p className="mb-0">
                  <strong>Release:</strong> {movieDetails.releaseDate}
                </p>
              </div>
            </div>
            <div className="overview-section">
              <h3>Overview</h3>
              <p className="movie-overview">{movieDetails.overview}</p>
            </div>
          </div>
        </div>
      </section>
    )
  }

  renderCastSection = () => {
    const {castDetails} = this.state

    return (
      <section className="cast-section p-4">
        <h2 className="cast-section-title mb-4">Top Cast</h2>
        <ul className="row g-3 p-0">
          {castDetails.map(castMember => (
            <li
              key={castMember.id}
              className="col-6 col-sm-4 col-md-3 col-lg-2 mb-3"
            >
              <div className="cast-card h-100">
                <img
                  src={castMember.profilePath}
                  alt={castMember.name}
                  className="cast-image img-fluid rounded-top"
                />
                <div className="cast-info p-3">
                  <h5 className="cast-name mb-1">{castMember.name}</h5>
                  <p className="cast-character mb-0 text-muted small">
                    {castMember.character}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    )
  }

  renderLoadingView = () => (
    <div className="loader-container d-flex justify-content-center align-items-center min-vh-100">
      <Loader type="TailSpin" color="#032541" height={50} width={50} />
    </div>
  )

  render() {
    const {isLoading, movieDetails} = this.state

    return (
      <>
        <NavBar />
        <div className="movie-details-page">
          {isLoading ? (
            this.renderLoadingView()
          ) : (
            movieDetails && (
              <>
                {this.renderMovieDetailsSection()}
                {this.renderCastSection()}
              </>
            )
          )}
        </div>
      </>
    )
  }
}

export default withRouter(MovieDetails)

package com.example.MovieBookingApplication.Service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.MovieBookingApplication.DTO.MovieDTO;
import com.example.MovieBookingApplication.Entity.Movie;
import com.example.MovieBookingApplication.Repository.MovieRepository;

@Service
public class MovieService {
	
	@Autowired
	private MovieRepository movieRepository;
	
	public Movie addMovie(MovieDTO movieDTO) {
		Movie movie=new Movie();
		movie.setName(movieDTO.getName());
		movie.setDescription(movieDTO.getDescription());
		movie.setGenre(movieDTO.getGenre());
		movie.setReleaseDate(movieDTO.getReleaseDate());
		movie.setDuration(movieDTO.getDuration());
		movie.setLanguage(movieDTO.getLanguage());
		movie.setPosterUrl(movieDTO.getPosterUrl());
		
		return movieRepository.save(movie);
	}
	public List<Movie> getAllMovies(){
		return movieRepository.findAll();
	}
	public List<Movie> getMoviesByGenre(String genre){
		Optional<List<Movie>> listOfMovieBox= movieRepository.findByGenre(genre);
		
		if(listOfMovieBox.isPresent()) {
			return listOfMovieBox.get();
		}
		else throw new RuntimeException("No movies found for genre"+genre);
	}
	public List<Movie> getMoviesByLanguage(String language){
		Optional<List<Movie>> listOfMovieBox= movieRepository.findByLanguage(language);
		
		if(listOfMovieBox.isPresent()) {
			return listOfMovieBox.get();
		}
		else throw new RuntimeException("No movies found for language"+language);
	}
	public Movie getMoviesByTitle(String title){
		Optional<Movie> movieBox=movieRepository.findByName(title);
		
		if(movieBox.isPresent()) {
			return movieBox.get();
		}
		else throw new RuntimeException("No movie found for title"+title);
	}
	public Movie updateMovie(Long id,MovieDTO movieDTO){
		Movie movie=movieRepository.findById(id)
				.orElseThrow(()->new RuntimeException("No Movie found for the id"+id));
		
		movie.setName(movieDTO.getName());
		movie.setDescription(movieDTO.getDescription());
		movie.setGenre(movieDTO.getGenre());
		movie.setReleaseDate(movieDTO.getReleaseDate());
		movie.setDuration(movieDTO.getDuration());
		movie.setLanguage(movieDTO.getLanguage());
		movie.setPosterUrl(movieDTO.getPosterUrl());
		
		return movieRepository.save(movie);
	}
	
	public void deleteMovie(Long id) {
		movieRepository.deleteById(id);
	}
	
	

}

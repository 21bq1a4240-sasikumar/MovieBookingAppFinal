import api from "./axios";

// ---- Auth ----
export const registerUser = (data) => api.post("/api/auth/registernormaluser", data);
export const loginUser = (data) => api.post("/api/auth/login", data);

// ---- Movies ----
export const getAllMovies = () => api.get("/api/movies/getallmovies");
export const getMoviesByGenre = (genre) =>
  api.get("/api/movies/getmoviesbygenre", { params: { genre } });
export const getMoviesByLanguage = (language) =>
  api.get("/api/movies/getmoviesbylanguage", { params: { language } });
export const getMovieByTitle = (title) =>
  api.get("/api/movies/getmoviebytitle", { params: { title } });
export const addMovie = (data) => api.post("/api/movies/addmovie", data);
export const updateMovie = (id, data) => api.put(`/api/movies/updatemovie/${id}`, data);
export const deleteMovie = (id) => api.delete(`/api/movies/deletemovie/${id}`);

// ---- Theaters ----
export const getTheaterByLocation = (location) =>
  api.get("/api/theater/gettheaterbylocation", { params: { location } });
export const addTheater = (data) => api.post("/api/theater/addTheater", data);
export const updateTheater = (id, data) => api.put(`/api/theater/updatetheater/${id}`, data);
export const deleteTheater = (id) => api.delete(`/api/theater/deletetheater/${id}`);

// ---- Shows ----
export const getAllShows = () => api.get("/api/show/getallshows");
export const getShowsByMovie = (movieId) => api.get(`/api/show/getshowsbymovie/${movieId}`);
export const getShowsByTheater = (theaterId) => api.get(`/api/show/getshowsbytheater/${theaterId}`);
export const createShow = (data) => api.post("/api/show/createshow", data);
export const updateShow = (id, data) => api.put(`/api/show/updateshow/${id}`, data);
export const deleteShow = (id) => api.delete(`/api/show/deleteshow/${id}`);

// ---- Bookings ----
export const createBooking = (data) => api.post("/api/booking/createbooking", data);
export const getUserBookings = (userId) => api.get(`/api/booking/getuserbookings/${userId}`);
export const getShowBookings = (showId) => api.get(`/api/booking/getshowbookings/${showId}`);
export const confirmBooking = (id) => api.put(`/api/booking/${id}/confirm`);
export const cancelBooking = (id) => api.put(`/api/booking/${id}/cancel`);

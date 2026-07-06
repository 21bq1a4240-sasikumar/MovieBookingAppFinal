package com.example.MovieBookingApplication.DTO;

import java.time.LocalDateTime;
import java.util.List;

import com.example.MovieBookingApplication.Entity.BookingStatus;

import lombok.Data;
@Data
public class BookingDTO {
	
	private Integer numberOfSeats;
	private LocalDateTime bookingTime;
	private Double price;
	private BookingStatus bookingStatus;
	private List<String> seatNumbers;
	private Long userId;
	private Long showId;
	
	public Long getShowId() {
	    return showId;
	}

	public Long getUserId() {
	    return userId;
	}

	public Integer getNumberOfSeats() {
	    return numberOfSeats;
	}

	public List<String> getSeatNumbers() {
	    return seatNumbers;
	}

	public Double getPrice() {
	    return price;
	}
	
	

}

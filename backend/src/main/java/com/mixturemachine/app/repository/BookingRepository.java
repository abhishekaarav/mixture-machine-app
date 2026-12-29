package com.mixturemachine.app.repository;

import com.mixturemachine.app.model.Booking;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface BookingRepository extends MongoRepository<Booking, String> {}

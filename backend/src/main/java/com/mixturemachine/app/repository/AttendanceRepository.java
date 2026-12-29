package com.mixturemachine.app.repository;

import com.mixturemachine.app.model.Attendance;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface AttendanceRepository extends MongoRepository<Attendance, String> {}

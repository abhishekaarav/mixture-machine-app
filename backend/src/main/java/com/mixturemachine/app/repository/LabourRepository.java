package com.mixturemachine.app.repository;

import com.mixturemachine.app.model.Labour;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface LabourRepository extends MongoRepository<Labour, String> {}

package com.mixturemachine.app.repository;

import com.mixturemachine.app.model.Saving;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface SavingRepository extends MongoRepository<Saving, String> {}

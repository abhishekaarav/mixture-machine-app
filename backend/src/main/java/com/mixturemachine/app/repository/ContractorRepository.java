package com.mixturemachine.app.repository;

import com.mixturemachine.app.model.Contractor;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ContractorRepository extends MongoRepository<Contractor, String> {}

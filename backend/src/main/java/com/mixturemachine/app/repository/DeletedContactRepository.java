package com.mixturemachine.app.repository;

import com.mixturemachine.app.model.DeletedContact;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface DeletedContactRepository extends MongoRepository<DeletedContact, String> {}

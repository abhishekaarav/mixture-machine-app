package com.mixturemachine.app.repository;

import com.mixturemachine.app.model.MessageTemplate;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface MessageTemplateRepository extends MongoRepository<MessageTemplate, String> {}

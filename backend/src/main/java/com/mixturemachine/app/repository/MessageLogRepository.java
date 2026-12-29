package com.mixturemachine.app.repository;

import com.mixturemachine.app.model.MessageLog;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface MessageLogRepository extends MongoRepository<MessageLog, String> {}

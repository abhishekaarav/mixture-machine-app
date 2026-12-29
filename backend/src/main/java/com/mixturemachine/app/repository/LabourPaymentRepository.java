package com.mixturemachine.app.repository;

import com.mixturemachine.app.model.LabourPayment;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface LabourPaymentRepository extends MongoRepository<LabourPayment, String> {}

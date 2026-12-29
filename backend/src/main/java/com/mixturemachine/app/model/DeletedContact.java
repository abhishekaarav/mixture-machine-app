package com.mixturemachine.app.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

// Only an explicit deletion can remove a contact on other devices.
@Document("deletedContacts")
public record DeletedContact(@Id String id) {}

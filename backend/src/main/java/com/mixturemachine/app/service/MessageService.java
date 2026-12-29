package com.mixturemachine.app.service;

import com.mixturemachine.app.dto.request.BroadcastRequest;

public interface MessageService {
    void enqueue(BroadcastRequest request);
    void report(String channel, String providerId, String status);
}

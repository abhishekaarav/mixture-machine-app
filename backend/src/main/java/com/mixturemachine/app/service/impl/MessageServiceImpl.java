package com.mixturemachine.app.service.impl;

import com.mixturemachine.app.dto.request.BroadcastRequest;
import com.mixturemachine.app.model.*;
import com.mixturemachine.app.repository.*;
import com.mixturemachine.app.service.MessageService;
import java.time.Instant;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.data.mongodb.core.*;
import org.springframework.data.mongodb.core.query.*;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import static org.springframework.data.mongodb.core.query.Criteria.where;
import static org.springframework.data.mongodb.core.query.Query.query;

@Service
@RequiredArgsConstructor
public class MessageServiceImpl implements MessageService {
    private final ContractorRepository contractors;
    private final LabourRepository labours;
    private final MessageTemplateRepository templates;
    private final MessageLogRepository logs;
    private final MongoTemplate mongo;
    private final MessageGateway gateway;

    @Override
    public void enqueue(BroadcastRequest r) {
        var template = templates.findAll().stream().filter(t -> t.body().equals(r.body()))
            .map(MessageTemplate::id).findFirst().orElse(null);
        // Freeze selection on the phone. Never expand to newly added contacts on retry.
        if (!r.audience().equals("labours")) {
            for (var c : contractors.findAllById(r.recipients())) {
                add(r, c.name(), c.phone(), c.hasWhatsApp(), template);
            }
        }
        if (!r.audience().equals("contractors")) {
            for (var c : labours.findAllById(r.recipients())) {
                add(r, c.name(), c.phone(), c.hasWhatsApp(), template);
            }
        }
    }

    private void add(BroadcastRequest r, String name, String phone, boolean whatsapp, String template) {
        var id = r.id() + "_" + phone;
        try {
            logs.insert(new MessageLog(id, name, phone, whatsapp ? "WHATSAPP" : "SMS",
                r.body().replace("{Name}", name), "QUEUED", Instant.now(), null, template));
        } catch (DuplicateKeyException alreadyQueued) {
            // A retry or the same number in both address books.
        }
    }

    @Scheduled(fixedDelay = 2000)
    void dispatch() {
        for (int i = 0; i < 25; i++) {
            var log = mongo.findAndModify(query(where("status").is("QUEUED")),
                Update.update("status", "SENDING"), MessageLog.class);
            if (log == null) break;
            var result = gateway.send(log);
            mongo.updateFirst(query(where("_id").is(log.id())),
                Update.update("status", result.status()).set("providerId", result.id()), MessageLog.class);
        }
        // An interrupted send has an unknown outcome. Automatic resends may double-charge.
        mongo.updateMulti(query(where("status").is("SENDING")
            .and("createdAt").lt(Instant.now().minusSeconds(600))),
            Update.update("status", "UNKNOWN"), MessageLog.class);
    }

    @Override
    public void report(String channel, String providerId, String status) {
        if (providerId.isBlank()) return;
        String state = status.toUpperCase(Locale.ROOT);
        if (!Set.of("DELIVERED", "READ", "FAILED", "SENT").contains(state)) return;
        var possible = new ArrayList<>(List.of("ACCEPTED", "SENT"));
        if (state.equals("READ")) possible.add("DELIVERED");
        mongo.updateFirst(query(where("providerId").is(providerId)
            .and("channel").is(channel).and("status").in(possible)),
            Update.update("status", state), MessageLog.class);
    }
}

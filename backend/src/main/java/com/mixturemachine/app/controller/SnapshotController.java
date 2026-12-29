package com.mixturemachine.app.controller;

import com.mixturemachine.app.dto.response.Snapshot;
import com.mixturemachine.app.service.LedgerService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class SnapshotController {
    private final LedgerService ledger;

    @GetMapping("/api/snapshot")
    public Snapshot snapshot() {
        return ledger.snapshot();
    }
}

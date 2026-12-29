package com.mixturemachine.app.controller;

import com.mixturemachine.app.dto.request.SavingRequest;
import com.mixturemachine.app.dto.response.SavingResponse;
import com.mixturemachine.app.service.LedgerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/savings")
@RequiredArgsConstructor
public class SavingController {
    private final LedgerService ledger;

    @PutMapping
    public SavingResponse save(@Valid @RequestBody SavingRequest request) {
        return ledger.save(request);
    }
}

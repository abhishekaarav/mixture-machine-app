package com.mixturemachine.app.controller;

import com.mixturemachine.app.dto.request.LabourPaymentRequest;
import com.mixturemachine.app.dto.response.LabourPaymentResponse;
import com.mixturemachine.app.service.LedgerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class LabourPaymentController {
    private final LedgerService ledger;

    @PutMapping
    public LabourPaymentResponse save(@Valid @RequestBody LabourPaymentRequest request) {
        return ledger.save(request);
    }
}

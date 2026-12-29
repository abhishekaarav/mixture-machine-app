package com.mixturemachine.app.controller;

import com.mixturemachine.app.dto.request.LabourRequest;
import com.mixturemachine.app.dto.response.LabourResponse;
import com.mixturemachine.app.service.LedgerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/labours")
@RequiredArgsConstructor
public class LabourController {
    private final LedgerService ledger;

    @PutMapping
    public LabourResponse save(@Valid @RequestBody LabourRequest request) {
        return ledger.save(request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        ledger.deleteLabour(id);
    }
}

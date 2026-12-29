package com.mixturemachine.app.controller;

import com.mixturemachine.app.dto.request.ContractorRequest;
import com.mixturemachine.app.dto.response.ContractorResponse;
import com.mixturemachine.app.service.LedgerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/contractors")
@RequiredArgsConstructor
public class ContractorController {
    private final LedgerService ledger;

    @PutMapping
    public ContractorResponse save(@Valid @RequestBody ContractorRequest request) {
        return ledger.save(request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        ledger.deleteContractor(id);
    }
}

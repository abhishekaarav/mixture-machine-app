package com.mixturemachine.app.controller;

import com.mixturemachine.app.dto.request.AttendanceRequest;
import com.mixturemachine.app.dto.response.AttendanceResponse;
import com.mixturemachine.app.service.LedgerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
public class AttendanceController {
    private final LedgerService ledger;

    @PutMapping
    public AttendanceResponse save(@Valid @RequestBody AttendanceRequest request) {
        return ledger.save(request);
    }
}

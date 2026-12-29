package com.mixturemachine.app.controller;

import com.mixturemachine.app.dto.request.BookingRequest;
import com.mixturemachine.app.dto.response.BookingResponse;
import com.mixturemachine.app.service.LedgerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {
    private final LedgerService ledger;

    @PutMapping
    public BookingResponse save(@Valid @RequestBody BookingRequest request) {
        return ledger.save(request);
    }
}

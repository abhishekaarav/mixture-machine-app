package com.mixturemachine.app.dto.response;

import java.util.List;

public record Snapshot(
    List<String> deletedContacts,
    List<ContractorResponse> contractors,
    List<LabourResponse> labours,
    List<BookingResponse> bookings,
    List<AttendanceResponse> attendance,
    List<LabourPaymentResponse> payments,
    List<SavingResponse> savings,
    List<MessageTemplateResponse> templates,
    List<MessageLogResponse> logs) {}

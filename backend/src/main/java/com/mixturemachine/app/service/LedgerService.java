package com.mixturemachine.app.service;

import com.mixturemachine.app.dto.request.*;
import com.mixturemachine.app.dto.response.*;

public interface LedgerService {
    Snapshot snapshot();
    ContractorResponse save(ContractorRequest request);
    void deleteContractor(String id);
    LabourResponse save(LabourRequest request);
    void deleteLabour(String id);
    BookingResponse save(BookingRequest request);
    AttendanceResponse save(AttendanceRequest request);
    LabourPaymentResponse save(LabourPaymentRequest request);
    SavingResponse save(SavingRequest request);
}

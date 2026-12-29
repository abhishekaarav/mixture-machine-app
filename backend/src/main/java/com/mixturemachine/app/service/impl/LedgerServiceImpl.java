package com.mixturemachine.app.service.impl;

import com.mixturemachine.app.dto.request.*;
import com.mixturemachine.app.dto.response.*;
import com.mixturemachine.app.exception.ResourceNotFoundException;
import com.mixturemachine.app.model.*;
import com.mixturemachine.app.repository.*;
import com.mixturemachine.app.service.LedgerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class LedgerServiceImpl implements LedgerService {
    private final DeletedContactRepository deleted;
    private final ContractorRepository contractors;
    private final LabourRepository labours;
    private final BookingRepository bookings;
    private final AttendanceRepository attendance;
    private final LabourPaymentRepository payments;
    private final SavingRepository savings;
    private final MessageTemplateRepository templates;
    private final MessageLogRepository logs;

    @Override
    public Snapshot snapshot() {
        return new Snapshot(
            deleted.findAll().stream().map(DeletedContact::id).toList(),
            contractors.findAll().stream().map(ContractorResponse::from).toList(),
            labours.findAll().stream().map(LabourResponse::from).toList(),
            bookings.findAll().stream().map(BookingResponse::from).toList(),
            attendance.findAll().stream().map(AttendanceResponse::from).toList(),
            payments.findAll().stream().map(LabourPaymentResponse::from).toList(),
            savings.findAll().stream().map(SavingResponse::from).toList(),
            templates.findAll().stream().map(MessageTemplateResponse::from).toList(),
            logs.findAll().stream().map(MessageLogResponse::from).toList());
    }

    @Override
    public ContractorResponse save(ContractorRequest r) {
        if (deleted.existsById(r.id())) return null;
        String id = r.id();
        var row = new Contractor(id, r.name(), r.phone(), r.site(), r.hasWhatsApp());
        return ContractorResponse.from(contractors.save(row));
    }

    @Override
    public void deleteContractor(String id) {
        deleted.save(new DeletedContact(id));
        contractors.deleteById(id);
    }

    @Override
    public LabourResponse save(LabourRequest r) {
        if (deleted.existsById(r.id())) return null;
        String id = r.id();
        var row = new Labour(id, r.name(), r.phone(), r.site(), r.hasWhatsApp(), r.rate());
        return LabourResponse.from(labours.save(row));
    }

    @Override
    public void deleteLabour(String id) {
        deleted.save(new DeletedContact(id));
        labours.deleteById(id);
    }

    @Override
    public BookingResponse save(BookingRequest r) {
        String id = r.id();
        // Queued historical entries may reach us after a deletion on another device.
        if (!bookings.existsById(id) && !contractors.existsById(r.contractorId())
                && !deleted.existsById(r.contractorId())) {
            throw new ResourceNotFoundException("contractor");
        }
        var row = new Booking(id, r.contractorId(), r.name(), r.date(), r.site(), r.amount(), r.note(), r.status());
        return BookingResponse.from(bookings.save(row));
    }

    @Override
    public AttendanceResponse save(AttendanceRequest r) {
        String id = r.labourId() + "_" + r.date();
        var old = attendance.findById(id);
        if (old.isEmpty() && !labours.existsById(r.labourId()) && !deleted.existsById(r.labourId())) {
            throw new ResourceNotFoundException("labour");
        }
        int rate = old.map(Attendance::rateThatDay).orElse(r.rateThatDay());
        var row = new Attendance(id, r.labourId(), r.date(), r.status(), rate);
        return AttendanceResponse.from(attendance.save(row));
    }

    @Override
    public LabourPaymentResponse save(LabourPaymentRequest r) {
        String id = r.id();
        if (!labours.existsById(r.labourId()) && !payments.existsById(id) && !deleted.existsById(r.labourId())) {
            throw new ResourceNotFoundException("labour");
        }
        var row = new LabourPayment(id, r.labourId(), r.amount(), r.paidAt(), r.site(), r.note());
        return LabourPaymentResponse.from(payments.save(row));
    }

    @Override
    public SavingResponse save(SavingRequest r) {
        String id = r.id();
        var row = new Saving(id, r.amount(), r.date(), r.note());
        return SavingResponse.from(savings.save(row));
    }
}

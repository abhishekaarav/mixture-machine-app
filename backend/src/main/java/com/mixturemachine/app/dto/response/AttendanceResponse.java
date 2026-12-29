package com.mixturemachine.app.dto.response;

import com.mixturemachine.app.model.Attendance;
import java.time.*;

public record AttendanceResponse(String id,
    String labourId,
    LocalDate date,
    String status,
    int rateThatDay) {
    public static AttendanceResponse from(Attendance row) {
        return new AttendanceResponse(row.id(), row.labourId(), row.date(), row.status(), row.rateThatDay());
    }
}

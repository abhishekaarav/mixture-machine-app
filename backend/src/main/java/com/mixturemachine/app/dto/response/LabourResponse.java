package com.mixturemachine.app.dto.response;

import com.mixturemachine.app.model.Labour;

public record LabourResponse(String id,
    String name,
    String phone,
    String site,
    boolean hasWhatsApp,
    int rate) {
    public static LabourResponse from(Labour row) {
        return new LabourResponse(row.id(), row.name(), row.phone(), row.site(), row.hasWhatsApp(), row.rate());
    }
}

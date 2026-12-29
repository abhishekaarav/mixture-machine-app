package com.mixturemachine.app.dto.response;

import com.mixturemachine.app.model.Contractor;

public record ContractorResponse(String id,
    String name,
    String phone,
    String site,
    boolean hasWhatsApp) {
    public static ContractorResponse from(Contractor row) {
        return new ContractorResponse(row.id(), row.name(), row.phone(), row.site(), row.hasWhatsApp());
    }
}

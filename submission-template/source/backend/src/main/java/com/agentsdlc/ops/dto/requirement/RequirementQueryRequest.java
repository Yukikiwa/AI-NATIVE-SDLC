package com.agentsdlc.ops.dto.requirement;

import lombok.Data;

@Data
public class RequirementQueryRequest {

    private String phase;

    private Long clarifierId;

    private Long executorId;
}

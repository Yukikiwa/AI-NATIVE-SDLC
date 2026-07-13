package com.agentsdlc.ops.dto.evidence;

import lombok.Data;

@Data
public class EvidenceReviewRequest {

    private String decision;

    private String decisionReason;
}

package com.agentsdlc.ops.dto.evidence;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class EvidencePackVO {

    private Long id;

    private Long requirementId;

    private String status;

    private String requirementTracing;

    private String acceptanceChecklist;

    private String executionLogs;

    private String ruleCompliance;

    private String conversationRefs;

    private String testResults;

    private String artifactQuality;

    private String decision;

    private String decisionReason;

    private LocalDateTime decidedAt;

    private Long decidedBy;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private String requirementTitle;
}

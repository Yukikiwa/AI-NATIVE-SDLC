package com.agentsdlc.ops.dto.rule;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class RuleVO {

    private Long id;

    private String name;

    private String templateType;

    private String status;

    private String permissions;

    private String prohibitions;

    private String approvalPoints;

    private String verificationRequirements;

    private Long requirementId;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}

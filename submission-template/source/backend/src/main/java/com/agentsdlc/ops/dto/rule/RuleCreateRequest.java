package com.agentsdlc.ops.dto.rule;

import lombok.Data;

@Data
public class RuleCreateRequest {

    private String templateType;

    private Long requirementId;

    private String name;

    private String permissions;

    private String prohibitions;

    private String approvalPoints;

    private String verificationRequirements;
}

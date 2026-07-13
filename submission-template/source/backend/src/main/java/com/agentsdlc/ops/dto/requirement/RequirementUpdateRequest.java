package com.agentsdlc.ops.dto.requirement;

import lombok.Data;

@Data
public class RequirementUpdateRequest {

    private String title;

    private String structuredContent;

    private String acceptanceCriteria;
}

package com.agentsdlc.ops.dto.knowledge;

import lombok.Data;

@Data
public class KnowledgeCreateRequest {

    private String type;

    private String title;

    private String content;

    private String tags;

    private Long sourceRequirementId;
}

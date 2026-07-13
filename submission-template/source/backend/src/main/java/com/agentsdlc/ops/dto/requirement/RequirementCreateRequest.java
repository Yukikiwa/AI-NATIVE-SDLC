package com.agentsdlc.ops.dto.requirement;

import lombok.Data;

@Data
public class RequirementCreateRequest {

    private String title;

    private String rawIdea;

    private Long executorId;
}

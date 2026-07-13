package com.agentsdlc.ops.dto.requirement;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class RequirementVO {

    private Long id;

    private String title;

    private String phase;

    private String rawIdea;

    private String structuredContent;

    private String acceptanceCriteria;

    private Long clarifierId;

    private Long executorId;

    private String clarifierName;

    private String executorName;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}

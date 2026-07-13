package com.agentsdlc.ops.dto.knowledge;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class KnowledgeVO {

    private Long id;

    private String type;

    private String title;

    private String content;

    private String tags;

    private Long sourceRequirementId;

    private String status;

    private Long createdBy;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private String createdByName;
}

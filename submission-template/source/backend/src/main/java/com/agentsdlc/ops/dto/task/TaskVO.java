package com.agentsdlc.ops.dto.task;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class TaskVO {

    private Long id;

    private Long requirementId;

    private Long ruleId;

    private String title;

    private String taskType;

    private String description;

    private String status;

    private String executionLog;

    private Long conversationId;

    private String producedArtifacts;

    private Integer sortOrder;

    private LocalDateTime startedAt;

    private LocalDateTime completedAt;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private List<Long> dependencies;

    private String requirementTitle;
}

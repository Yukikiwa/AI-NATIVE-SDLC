package com.agentsdlc.ops.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("task")
public class Task {

    @TableId(type = IdType.AUTO)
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

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}

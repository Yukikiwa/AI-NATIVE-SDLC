package com.agentsdlc.ops.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("evidence_pack")
public class EvidencePack {

    @TableId(type = IdType.AUTO)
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

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}

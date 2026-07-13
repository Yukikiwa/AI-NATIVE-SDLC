package com.agentsdlc.ops.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("requirement")
public class Requirement {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String title;

    private String phase;

    private String rawIdea;

    private String structuredContent;

    private String acceptanceCriteria;

    private Long clarifierId;

    private Long executorId;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}

package com.agentsdlc.ops.dto.conversation;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ConversationVO {

    private Long id;

    private String type;

    private String contextType;

    private Long contextId;

    private String messages;

    private String summary;

    private String status;

    private String model;

    private Integer totalTokens;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}

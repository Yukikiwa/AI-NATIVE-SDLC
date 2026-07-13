package com.agentsdlc.ops.dto.conversation;

import lombok.Data;

@Data
public class ConversationCreateRequest {

    private String type;

    private String contextType;

    private Long contextId;
}

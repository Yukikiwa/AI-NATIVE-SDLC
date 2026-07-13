package com.agentsdlc.ops.dto.conversation;

import lombok.Data;

@Data
public class MessageAppendRequest {

    private String role;

    private String content;

    private Integer tokenUsage;
}

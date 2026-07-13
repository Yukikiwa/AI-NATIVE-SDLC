package com.agentsdlc.ops.dto.auth;

import lombok.Data;

@Data
public class LoginResponse {

    private String token;

    private Long userId;

    private String username;

    private String displayName;

    private String focus;
}

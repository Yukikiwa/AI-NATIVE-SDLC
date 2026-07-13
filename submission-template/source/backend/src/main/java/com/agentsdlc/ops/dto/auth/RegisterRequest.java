package com.agentsdlc.ops.dto.auth;

import lombok.Data;

@Data
public class RegisterRequest {

    private String username;

    private String password;

    private String displayName;

    private String focus;
}

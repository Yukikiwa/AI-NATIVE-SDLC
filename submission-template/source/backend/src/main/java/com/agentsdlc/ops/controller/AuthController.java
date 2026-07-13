package com.agentsdlc.ops.controller;

import com.agentsdlc.ops.common.Result;
import com.agentsdlc.ops.dto.auth.LoginRequest;
import com.agentsdlc.ops.dto.auth.LoginResponse;
import com.agentsdlc.ops.dto.auth.RegisterRequest;
import com.agentsdlc.ops.entity.User;
import com.agentsdlc.ops.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/register")
    public Result<LoginResponse> register(@RequestBody RegisterRequest request) {
        return Result.ok(authService.register(request));
    }

    @PostMapping("/login")
    public Result<LoginResponse> login(@RequestBody LoginRequest request) {
        return Result.ok(authService.login(request));
    }

    @PostMapping("/logout")
    public Result<Void> logout() {
        authService.logout();
        return Result.ok();
    }

    @GetMapping("/current")
    public Result<User> current() {
        return Result.ok(authService.getCurrentUser());
    }
}

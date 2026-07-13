package com.agentsdlc.ops;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.agentsdlc.ops.mapper")
public class AgentSdlcOpsApplication {

    public static void main(String[] args) {
        SpringApplication.run(AgentSdlcOpsApplication.class, args);
    }
}

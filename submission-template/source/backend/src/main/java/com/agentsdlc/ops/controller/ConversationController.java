package com.agentsdlc.ops.controller;

import com.agentsdlc.ops.common.Result;
import com.agentsdlc.ops.dto.conversation.ConversationCreateRequest;
import com.agentsdlc.ops.dto.conversation.ConversationVO;
import com.agentsdlc.ops.dto.conversation.MessageAppendRequest;
import com.agentsdlc.ops.service.ConversationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/conversations")
public class ConversationController {

    @Autowired
    private ConversationService conversationService;

    @PostMapping
    public Result<ConversationVO> create(@RequestBody ConversationCreateRequest request) {
        return Result.ok(conversationService.create(request));
    }

    @GetMapping("/{id}")
    public Result<ConversationVO> getById(@PathVariable Long id) {
        return Result.ok(conversationService.getById(id));
    }

    @PostMapping("/{id}/messages")
    public Result<ConversationVO> appendMessage(@PathVariable Long id, @RequestBody MessageAppendRequest request) {
        return Result.ok(conversationService.appendMessage(id, request));
    }

    @PostMapping("/{id}/close")
    public Result<ConversationVO> close(@PathVariable Long id) {
        return Result.ok(conversationService.close(id));
    }

    @GetMapping
    public Result<List<ConversationVO>> list(@RequestParam(required = false) String contextType,
                                              @RequestParam(required = false) Long contextId) {
        return Result.ok(conversationService.listByContext(contextType, contextId));
    }
}

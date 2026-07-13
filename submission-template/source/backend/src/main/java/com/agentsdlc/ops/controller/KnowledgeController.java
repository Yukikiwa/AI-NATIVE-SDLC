package com.agentsdlc.ops.controller;

import com.agentsdlc.ops.common.Result;
import com.agentsdlc.ops.dto.knowledge.KnowledgeCreateRequest;
import com.agentsdlc.ops.dto.knowledge.KnowledgeVO;
import com.agentsdlc.ops.service.KnowledgeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/knowledge")
public class KnowledgeController {

    @Autowired
    private KnowledgeService knowledgeService;

    @GetMapping
    public Result<List<KnowledgeVO>> list(@RequestParam(required = false) String type,
                                           @RequestParam(required = false) String keyword) {
        return Result.ok(knowledgeService.list(type, keyword));
    }

    @PostMapping
    public Result<KnowledgeVO> create(@RequestBody KnowledgeCreateRequest request) {
        return Result.ok(knowledgeService.create(request));
    }

    @GetMapping("/{id}")
    public Result<KnowledgeVO> getById(@PathVariable Long id) {
        return Result.ok(knowledgeService.getById(id));
    }

    @PutMapping("/{id}")
    public Result<KnowledgeVO> update(@PathVariable Long id, @RequestBody KnowledgeCreateRequest request) {
        return Result.ok(knowledgeService.update(id, request));
    }

    @PostMapping("/{id}/publish")
    public Result<KnowledgeVO> publish(@PathVariable Long id) {
        return Result.ok(knowledgeService.publish(id));
    }
}

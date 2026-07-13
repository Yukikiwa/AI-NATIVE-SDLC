package com.agentsdlc.ops.controller;

import com.agentsdlc.ops.common.Result;
import com.agentsdlc.ops.dto.rule.RuleCreateRequest;
import com.agentsdlc.ops.dto.rule.RuleVO;
import com.agentsdlc.ops.service.RuleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/rules")
public class RuleController {

    @Autowired
    private RuleService ruleService;

    @GetMapping("/templates")
    public Result<List<RuleVO>> listTemplates() {
        return Result.ok(ruleService.listTemplates());
    }

    @PostMapping
    public Result<RuleVO> createOrUpdate(@RequestBody RuleCreateRequest request) {
        return Result.ok(ruleService.createOrUpdate(request));
    }

    @PutMapping("/{id}")
    public Result<RuleVO> update(@PathVariable Long id, @RequestBody RuleCreateRequest request) {
        request.setRequirementId(null); // Do not change requirementId on update
        return Result.ok(ruleService.createOrUpdate(request));
    }

    @PostMapping("/{id}/activate")
    public Result<RuleVO> activate(@PathVariable Long id) {
        return Result.ok(ruleService.activate(id));
    }

    @GetMapping("/requirement/{requirementId}")
    public Result<List<RuleVO>> getByRequirementId(@PathVariable Long requirementId) {
        return Result.ok(ruleService.getByRequirementId(requirementId));
    }
}

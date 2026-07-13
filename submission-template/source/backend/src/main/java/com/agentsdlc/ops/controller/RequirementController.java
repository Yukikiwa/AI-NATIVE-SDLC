package com.agentsdlc.ops.controller;

import com.agentsdlc.ops.common.Result;
import com.agentsdlc.ops.dto.requirement.RequirementCreateRequest;
import com.agentsdlc.ops.dto.requirement.RequirementQueryRequest;
import com.agentsdlc.ops.dto.requirement.RequirementUpdateRequest;
import com.agentsdlc.ops.dto.requirement.RequirementVO;
import com.agentsdlc.ops.service.RequirementService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/requirements")
public class RequirementController {

    @Autowired
    private RequirementService requirementService;

    @PostMapping
    public Result<RequirementVO> create(@RequestBody RequirementCreateRequest request) {
        return Result.ok(requirementService.create(request));
    }

    @GetMapping
    public Result<List<RequirementVO>> list(RequirementQueryRequest query) {
        return Result.ok(requirementService.list(query));
    }

    @GetMapping("/{id}")
    public Result<RequirementVO> getById(@PathVariable Long id) {
        return Result.ok(requirementService.getById(id));
    }

    @PutMapping("/{id}")
    public Result<RequirementVO> update(@PathVariable Long id, @RequestBody RequirementUpdateRequest request) {
        return Result.ok(requirementService.update(id, request));
    }

    @PostMapping("/{id}/clarify")
    public Result<RequirementVO> startClarify(@PathVariable Long id) {
        return Result.ok(requirementService.startClarify(id));
    }

    @PostMapping("/{id}/confirm-structure")
    public Result<RequirementVO> confirmStructure(@PathVariable Long id, @RequestBody RequirementUpdateRequest request) {
        return Result.ok(requirementService.confirmStructure(id, request));
    }

    @PostMapping("/{id}/approve")
    public Result<RequirementVO> approve(@PathVariable Long id) {
        return Result.ok(requirementService.approve(id));
    }

    @PostMapping("/{id}/assign-executor")
    public Result<RequirementVO> assignExecutor(@PathVariable Long id, @RequestParam Long executorId) {
        return Result.ok(requirementService.assignExecutor(id, executorId));
    }

    @GetMapping("/my-clarify")
    public Result<List<RequirementVO>> listMyClarify() {
        return Result.ok(requirementService.listMyClarify());
    }

    @GetMapping("/my-execute")
    public Result<List<RequirementVO>> listMyExecute() {
        return Result.ok(requirementService.listMyExecute());
    }
}

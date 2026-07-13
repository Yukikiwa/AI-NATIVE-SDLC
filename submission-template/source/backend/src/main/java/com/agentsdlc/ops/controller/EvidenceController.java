package com.agentsdlc.ops.controller;

import com.agentsdlc.ops.common.Result;
import com.agentsdlc.ops.dto.evidence.EvidencePackVO;
import com.agentsdlc.ops.dto.evidence.EvidenceReviewRequest;
import com.agentsdlc.ops.service.EvidenceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/evidence")
public class EvidenceController {

    @Autowired
    private EvidenceService evidenceService;

    @GetMapping("/requirement/{requirementId}")
    public Result<EvidencePackVO> getByRequirementId(@PathVariable Long requirementId) {
        return Result.ok(evidenceService.getByRequirementId(requirementId));
    }

    @GetMapping("/{id}")
    public Result<EvidencePackVO> getById(@PathVariable Long id) {
        return Result.ok(evidenceService.getById(id));
    }

    @PostMapping("/requirement/{requirementId}/generate")
    public Result<EvidencePackVO> autoGenerate(@PathVariable Long requirementId) {
        return Result.ok(evidenceService.autoGenerate(requirementId));
    }

    @PostMapping("/{id}/review")
    public Result<EvidencePackVO> review(@PathVariable Long id, @RequestBody EvidenceReviewRequest request) {
        return Result.ok(evidenceService.review(id, request));
    }

    @GetMapping
    public Result<List<EvidencePackVO>> list() {
        return Result.ok(evidenceService.list());
    }
}

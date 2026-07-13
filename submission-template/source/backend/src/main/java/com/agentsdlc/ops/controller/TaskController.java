package com.agentsdlc.ops.controller;

import com.agentsdlc.ops.common.Result;
import com.agentsdlc.ops.dto.task.TaskSplitConfirmRequest;
import com.agentsdlc.ops.dto.task.TaskVO;
import com.agentsdlc.ops.service.TaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/tasks")
public class TaskController {

    @Autowired
    private TaskService taskService;

    @PostMapping("/split")
    public Result<List<TaskVO>> splitAndConfirm(@RequestBody TaskSplitConfirmRequest request) {
        return Result.ok(taskService.splitAndConfirm(request));
    }

    @GetMapping("/requirement/{requirementId}")
    public Result<List<TaskVO>> listByRequirementId(@PathVariable Long requirementId) {
        return Result.ok(taskService.listByRequirementId(requirementId));
    }

    @PutMapping("/{id}")
    public Result<TaskVO> update(@PathVariable Long id, @RequestBody TaskVO taskVO) {
        return Result.ok(taskService.update(id, taskVO));
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        taskService.delete(id);
        return Result.ok();
    }

    @PostMapping("/{id}/start")
    public Result<TaskVO> start(@PathVariable Long id) {
        return Result.ok(taskService.start(id));
    }

    @PostMapping("/{id}/approve")
    public Result<TaskVO> approve(@PathVariable Long id) {
        return Result.ok(taskService.approve(id));
    }

    @PostMapping("/{id}/reject")
    public Result<TaskVO> reject(@PathVariable Long id) {
        return Result.ok(taskService.reject(id));
    }
}

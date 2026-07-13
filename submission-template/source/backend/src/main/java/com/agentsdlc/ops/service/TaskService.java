package com.agentsdlc.ops.service;

import com.agentsdlc.ops.common.BusinessException;
import com.agentsdlc.ops.dto.task.TaskSplitConfirmRequest;
import com.agentsdlc.ops.dto.task.TaskVO;
import com.agentsdlc.ops.entity.Requirement;
import com.agentsdlc.ops.entity.Rule;
import com.agentsdlc.ops.entity.Task;
import com.agentsdlc.ops.entity.TaskDependency;
import com.agentsdlc.ops.mapper.RequirementMapper;
import com.agentsdlc.ops.mapper.RuleMapper;
import com.agentsdlc.ops.mapper.TaskDependencyMapper;
import com.agentsdlc.ops.mapper.TaskMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TaskService {

    @Autowired
    private TaskMapper taskMapper;

    @Autowired
    private TaskDependencyMapper taskDependencyMapper;

    @Autowired
    private RequirementMapper requirementMapper;

    @Autowired
    private RuleMapper ruleMapper;

    @Transactional
    public List<TaskVO> splitAndConfirm(TaskSplitConfirmRequest request) {
        Long requirementId = request.getRequirementId();

        // Delete existing tasks and dependencies for this requirement
        LambdaQueryWrapper<Task> taskWrapper = new LambdaQueryWrapper<>();
        taskWrapper.eq(Task::getRequirementId, requirementId);
        List<Task> existingTasks = taskMapper.selectList(taskWrapper);
        for (Task existing : existingTasks) {
            // Delete dependencies for this task
            LambdaQueryWrapper<TaskDependency> depWrapper1 = new LambdaQueryWrapper<>();
            depWrapper1.eq(TaskDependency::getTaskId, existing.getId());
            taskDependencyMapper.delete(depWrapper1);

            LambdaQueryWrapper<TaskDependency> depWrapper2 = new LambdaQueryWrapper<>();
            depWrapper2.eq(TaskDependency::getDependsOnTaskId, existing.getId());
            taskDependencyMapper.delete(depWrapper2);
        }
        taskMapper.delete(taskWrapper);

        // Create new tasks
        List<Task> createdTasks = new ArrayList<>();
        for (int i = 0; i < request.getTasks().size(); i++) {
            TaskSplitConfirmRequest.TaskItem item = request.getTasks().get(i);
            Task task = new Task();
            task.setRequirementId(requirementId);
            task.setTitle(item.getTitle());
            task.setTaskType(item.getTaskType());
            task.setDescription(item.getDescription());
            task.setStatus("pending");
            task.setSortOrder(i);
            taskMapper.insert(task);
            createdTasks.add(task);
        }

        // Create dependencies
        for (int i = 0; i < request.getTasks().size(); i++) {
            TaskSplitConfirmRequest.TaskItem item = request.getTasks().get(i);
            Task createdTask = createdTasks.get(i);
            if (item.getDependencies() != null) {
                for (Long depIndex : item.getDependencies()) {
                    int depIdx = depIndex.intValue();
                    if (depIdx >= 0 && depIdx < createdTasks.size()) {
                        TaskDependency dependency = new TaskDependency();
                        dependency.setTaskId(createdTask.getId());
                        dependency.setDependsOnTaskId(createdTasks.get(depIdx).getId());
                        taskDependencyMapper.insert(dependency);
                    }
                }
            }
        }

        return listByRequirementId(requirementId);
    }

    public List<TaskVO> listByRequirementId(Long requirementId) {
        LambdaQueryWrapper<Task> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Task::getRequirementId, requirementId)
                .orderByAsc(Task::getSortOrder);
        List<Task> tasks = taskMapper.selectList(wrapper);

        Requirement requirement = requirementMapper.selectById(requirementId);

        return tasks.stream().map(task -> {
            TaskVO vo = toVO(task);
            if (requirement != null) {
                vo.setRequirementTitle(requirement.getTitle());
            }
            // Load dependencies
            LambdaQueryWrapper<TaskDependency> depWrapper = new LambdaQueryWrapper<>();
            depWrapper.eq(TaskDependency::getTaskId, task.getId());
            List<TaskDependency> deps = taskDependencyMapper.selectList(depWrapper);
            List<Long> depIds = deps.stream()
                    .map(TaskDependency::getDependsOnTaskId)
                    .collect(Collectors.toList());
            vo.setDependencies(depIds);
            return vo;
        }).collect(Collectors.toList());
    }

    public TaskVO update(Long id, TaskVO taskVO) {
        Task task = taskMapper.selectById(id);
        if (task == null) {
            throw new BusinessException("任务不存在");
        }

        if (taskVO.getTitle() != null) {
            task.setTitle(taskVO.getTitle());
        }
        if (taskVO.getTaskType() != null) {
            task.setTaskType(taskVO.getTaskType());
        }
        if (taskVO.getDescription() != null) {
            task.setDescription(taskVO.getDescription());
        }
        if (taskVO.getExecutionLog() != null) {
            task.setExecutionLog(taskVO.getExecutionLog());
        }
        if (taskVO.getProducedArtifacts() != null) {
            task.setProducedArtifacts(taskVO.getProducedArtifacts());
        }
        taskMapper.updateById(task);

        // Update dependencies if provided
        if (taskVO.getDependencies() != null) {
            // Delete old dependencies
            LambdaQueryWrapper<TaskDependency> depWrapper = new LambdaQueryWrapper<>();
            depWrapper.eq(TaskDependency::getTaskId, id);
            taskDependencyMapper.delete(depWrapper);

            // Create new dependencies
            for (Long depId : taskVO.getDependencies()) {
                TaskDependency dependency = new TaskDependency();
                dependency.setTaskId(id);
                dependency.setDependsOnTaskId(depId);
                taskDependencyMapper.insert(dependency);
            }
        }

        return listByRequirementId(task.getRequirementId()).stream()
                .filter(t -> t.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new BusinessException("任务不存在"));
    }

    @Transactional
    public void delete(Long id) {
        // Delete dependencies
        LambdaQueryWrapper<TaskDependency> depWrapper1 = new LambdaQueryWrapper<>();
        depWrapper1.eq(TaskDependency::getTaskId, id);
        taskDependencyMapper.delete(depWrapper1);

        LambdaQueryWrapper<TaskDependency> depWrapper2 = new LambdaQueryWrapper<>();
        depWrapper2.eq(TaskDependency::getDependsOnTaskId, id);
        taskDependencyMapper.delete(depWrapper2);

        taskMapper.deleteById(id);
    }

    public TaskVO start(Long id) {
        Task task = taskMapper.selectById(id);
        if (task == null) {
            throw new BusinessException("任务不存在");
        }

        // Check rule is active
        if (task.getRuleId() != null) {
            Rule rule = ruleMapper.selectById(task.getRuleId());
            if (rule != null && !"active".equals(rule.getStatus())) {
                throw new BusinessException("关联规则未激活，无法开始任务");
            }
        }

        // Check all dependency tasks are completed
        LambdaQueryWrapper<TaskDependency> depWrapper = new LambdaQueryWrapper<>();
        depWrapper.eq(TaskDependency::getTaskId, id);
        List<TaskDependency> deps = taskDependencyMapper.selectList(depWrapper);
        for (TaskDependency dep : deps) {
            Task depTask = taskMapper.selectById(dep.getDependsOnTaskId());
            if (depTask != null && !"completed".equals(depTask.getStatus())) {
                throw new BusinessException("前置任务未完成，无法开始任务");
            }
        }

        task.setStatus("executing");
        task.setStartedAt(java.time.LocalDateTime.now());
        taskMapper.updateById(task);

        return listByRequirementId(task.getRequirementId()).stream()
                .filter(t -> t.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new BusinessException("任务不存在"));
    }

    public TaskVO approve(Long id) {
        Task task = taskMapper.selectById(id);
        if (task == null) {
            throw new BusinessException("任务不存在");
        }
        task.setStatus("completed");
        task.setCompletedAt(java.time.LocalDateTime.now());
        taskMapper.updateById(task);

        return listByRequirementId(task.getRequirementId()).stream()
                .filter(t -> t.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new BusinessException("任务不存在"));
    }

    public TaskVO reject(Long id) {
        Task task = taskMapper.selectById(id);
        if (task == null) {
            throw new BusinessException("任务不存在");
        }
        task.setStatus("rejected");
        taskMapper.updateById(task);

        return listByRequirementId(task.getRequirementId()).stream()
                .filter(t -> t.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new BusinessException("任务不存在"));
    }

    private TaskVO toVO(Task task) {
        TaskVO vo = new TaskVO();
        vo.setId(task.getId());
        vo.setRequirementId(task.getRequirementId());
        vo.setRuleId(task.getRuleId());
        vo.setTitle(task.getTitle());
        vo.setTaskType(task.getTaskType());
        vo.setDescription(task.getDescription());
        vo.setStatus(task.getStatus());
        vo.setExecutionLog(task.getExecutionLog());
        vo.setConversationId(task.getConversationId());
        vo.setProducedArtifacts(task.getProducedArtifacts());
        vo.setSortOrder(task.getSortOrder());
        vo.setStartedAt(task.getStartedAt());
        vo.setCompletedAt(task.getCompletedAt());
        vo.setCreatedAt(task.getCreatedAt());
        vo.setUpdatedAt(task.getUpdatedAt());
        return vo;
    }
}

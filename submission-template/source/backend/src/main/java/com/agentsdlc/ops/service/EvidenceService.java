package com.agentsdlc.ops.service;

import cn.dev33.satoken.stp.StpUtil;
import com.agentsdlc.ops.common.BusinessException;
import com.agentsdlc.ops.dto.evidence.EvidencePackVO;
import com.agentsdlc.ops.dto.evidence.EvidenceReviewRequest;
import com.agentsdlc.ops.entity.AiConversation;
import com.agentsdlc.ops.entity.EvidencePack;
import com.agentsdlc.ops.entity.Requirement;
import com.agentsdlc.ops.entity.Rule;
import com.agentsdlc.ops.entity.Task;
import com.agentsdlc.ops.mapper.AiConversationMapper;
import com.agentsdlc.ops.mapper.EvidencePackMapper;
import com.agentsdlc.ops.mapper.RequirementMapper;
import com.agentsdlc.ops.mapper.RuleMapper;
import com.agentsdlc.ops.mapper.TaskMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class EvidenceService {

    @Autowired
    private EvidencePackMapper evidencePackMapper;

    @Autowired
    private RequirementMapper requirementMapper;

    @Autowired
    private TaskMapper taskMapper;

    @Autowired
    private RuleMapper ruleMapper;

    @Autowired
    private AiConversationMapper conversationMapper;

    public EvidencePackVO getByRequirementId(Long requirementId) {
        LambdaQueryWrapper<EvidencePack> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(EvidencePack::getRequirementId, requirementId)
                .orderByDesc(EvidencePack::getCreatedAt)
                .last("LIMIT 1");
        EvidencePack pack = evidencePackMapper.selectOne(wrapper);
        if (pack == null) {
            return null;
        }
        return toVO(pack);
    }

    public EvidencePackVO getById(Long id) {
        EvidencePack pack = evidencePackMapper.selectById(id);
        if (pack == null) {
            throw new BusinessException("证据包不存在");
        }
        return toVO(pack);
    }

    public EvidencePackVO autoGenerate(Long requirementId) {
        Requirement requirement = requirementMapper.selectById(requirementId);
        if (requirement == null) {
            throw new BusinessException("需求不存在");
        }

        // Collect requirement tracing
        String requirementTracing = "{\"title\":\"" + requirement.getTitle() +
                "\",\"phase\":\"" + requirement.getPhase() +
                "\",\"structuredContent\":" + (requirement.getStructuredContent() != null ? requirement.getStructuredContent() : "null") +
                ",\"acceptanceCriteria\":" + (requirement.getAcceptanceCriteria() != null ? requirement.getAcceptanceCriteria() : "null") + "}";

        // Collect execution logs from tasks
        LambdaQueryWrapper<Task> taskWrapper = new LambdaQueryWrapper<>();
        taskWrapper.eq(Task::getRequirementId, requirementId);
        List<Task> tasks = taskMapper.selectList(taskWrapper);
        StringBuilder executionLogs = new StringBuilder("[");
        for (int i = 0; i < tasks.size(); i++) {
            Task task = tasks.get(i);
            if (i > 0) executionLogs.append(",");
            executionLogs.append("{\"title\":\"").append(task.getTitle())
                    .append("\",\"status\":\"").append(task.getStatus())
                    .append("\",\"executionLog\":").append(task.getExecutionLog() != null ? task.getExecutionLog() : "null")
                    .append("}");
        }
        executionLogs.append("]");

        // Collect rule compliance
        LambdaQueryWrapper<Rule> ruleWrapper = new LambdaQueryWrapper<>();
        ruleWrapper.eq(Rule::getRequirementId, requirementId);
        List<Rule> rules = ruleMapper.selectList(ruleWrapper);
        StringBuilder ruleCompliance = new StringBuilder("[");
        for (int i = 0; i < rules.size(); i++) {
            Rule rule = rules.get(i);
            if (i > 0) ruleCompliance.append(",");
            ruleCompliance.append("{\"name\":\"").append(rule.getName())
                    .append("\",\"status\":\"").append(rule.getStatus())
                    .append("\",\"permissions\":").append(rule.getPermissions() != null ? rule.getPermissions() : "null")
                    .append(",\"prohibitions\":").append(rule.getProhibitions() != null ? rule.getProhibitions() : "null")
                    .append("}");
        }
        ruleCompliance.append("]");

        // Collect conversation refs
        LambdaQueryWrapper<AiConversation> convWrapper = new LambdaQueryWrapper<>();
        convWrapper.eq(AiConversation::getContextType, "requirement")
                .eq(AiConversation::getContextId, requirementId);
        List<AiConversation> conversations = conversationMapper.selectList(convWrapper);
        StringBuilder conversationRefs = new StringBuilder("[");
        for (int i = 0; i < conversations.size(); i++) {
            AiConversation conv = conversations.get(i);
            if (i > 0) conversationRefs.append(",");
            conversationRefs.append("{\"id\":").append(conv.getId())
                    .append(",\"type\":\"").append(conv.getType())
                    .append("\",\"summary\":").append(conv.getSummary() != null ? "\"" + conv.getSummary() + "\"" : "null")
                    .append("}");
        }
        conversationRefs.append("]");

        // Build acceptance checklist from requirement
        String acceptanceChecklist = requirement.getAcceptanceCriteria() != null ?
                requirement.getAcceptanceCriteria() : "[]";

        // Create or update evidence pack
        LambdaQueryWrapper<EvidencePack> existingWrapper = new LambdaQueryWrapper<>();
        existingWrapper.eq(EvidencePack::getRequirementId, requirementId)
                .orderByDesc(EvidencePack::getCreatedAt)
                .last("LIMIT 1");
        EvidencePack existing = evidencePackMapper.selectOne(existingWrapper);

        EvidencePack pack;
        if (existing != null) {
            pack = existing;
            pack.setRequirementTracing(requirementTracing);
            pack.setAcceptanceChecklist(acceptanceChecklist);
            pack.setExecutionLogs(executionLogs.toString());
            pack.setRuleCompliance(ruleCompliance.toString());
            pack.setConversationRefs(conversationRefs.toString());
            evidencePackMapper.updateById(pack);
        } else {
            pack = new EvidencePack();
            pack.setRequirementId(requirementId);
            pack.setStatus("draft");
            pack.setRequirementTracing(requirementTracing);
            pack.setAcceptanceChecklist(acceptanceChecklist);
            pack.setExecutionLogs(executionLogs.toString());
            pack.setRuleCompliance(ruleCompliance.toString());
            pack.setConversationRefs(conversationRefs.toString());
            pack.setTestResults("[]");
            pack.setArtifactQuality("[]");
            evidencePackMapper.insert(pack);
        }

        return toVO(pack);
    }

    public EvidencePackVO review(Long id, EvidenceReviewRequest request) {
        EvidencePack pack = evidencePackMapper.selectById(id);
        if (pack == null) {
            throw new BusinessException("证据包不存在");
        }

        // Check all tasks are completed
        LambdaQueryWrapper<Task> taskWrapper = new LambdaQueryWrapper<>();
        taskWrapper.eq(Task::getRequirementId, pack.getRequirementId());
        List<Task> tasks = taskMapper.selectList(taskWrapper);
        for (Task task : tasks) {
            if (!"completed".equals(task.getStatus())) {
                throw new BusinessException("存在未完成的任务，无法发布决策");
            }
        }

        pack.setDecision(request.getDecision());
        pack.setDecisionReason(request.getDecisionReason());
        pack.setDecidedAt(LocalDateTime.now());
        pack.setDecidedBy(StpUtil.getLoginIdAsLong());
        pack.setStatus("reviewed");
        evidencePackMapper.updateById(pack);

        return toVO(pack);
    }

    public List<EvidencePackVO> list() {
        LambdaQueryWrapper<EvidencePack> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(EvidencePack::getCreatedAt);
        List<EvidencePack> list = evidencePackMapper.selectList(wrapper);
        return list.stream().map(this::toVO).collect(Collectors.toList());
    }

    private EvidencePackVO toVO(EvidencePack pack) {
        EvidencePackVO vo = new EvidencePackVO();
        vo.setId(pack.getId());
        vo.setRequirementId(pack.getRequirementId());
        vo.setStatus(pack.getStatus());
        vo.setRequirementTracing(pack.getRequirementTracing());
        vo.setAcceptanceChecklist(pack.getAcceptanceChecklist());
        vo.setExecutionLogs(pack.getExecutionLogs());
        vo.setRuleCompliance(pack.getRuleCompliance());
        vo.setConversationRefs(pack.getConversationRefs());
        vo.setTestResults(pack.getTestResults());
        vo.setArtifactQuality(pack.getArtifactQuality());
        vo.setDecision(pack.getDecision());
        vo.setDecisionReason(pack.getDecisionReason());
        vo.setDecidedAt(pack.getDecidedAt());
        vo.setDecidedBy(pack.getDecidedBy());
        vo.setCreatedAt(pack.getCreatedAt());
        vo.setUpdatedAt(pack.getUpdatedAt());

        if (pack.getRequirementId() != null) {
            Requirement requirement = requirementMapper.selectById(pack.getRequirementId());
            if (requirement != null) {
                vo.setRequirementTitle(requirement.getTitle());
            }
        }

        return vo;
    }
}

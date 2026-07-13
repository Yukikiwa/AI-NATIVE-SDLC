package com.agentsdlc.ops.service;

import com.agentsdlc.ops.common.BusinessException;
import com.agentsdlc.ops.dto.rule.RuleCreateRequest;
import com.agentsdlc.ops.dto.rule.RuleVO;
import com.agentsdlc.ops.entity.Rule;
import com.agentsdlc.ops.mapper.RuleMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RuleService {

    @Autowired
    private RuleMapper ruleMapper;

    public List<RuleVO> listTemplates() {
        LambdaQueryWrapper<Rule> wrapper = new LambdaQueryWrapper<>();
        wrapper.ne(Rule::getTemplateType, "custom")
                .orderByAsc(Rule::getId);
        List<Rule> list = ruleMapper.selectList(wrapper);
        return list.stream().map(this::toVO).collect(Collectors.toList());
    }

    public RuleVO createOrUpdate(RuleCreateRequest request) {
        // Check if a rule already exists for this requirement
        LambdaQueryWrapper<Rule> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Rule::getRequirementId, request.getRequirementId());
        Rule existing = ruleMapper.selectOne(wrapper);

        if (existing != null) {
            // Update existing rule
            if (request.getName() != null) {
                existing.setName(request.getName());
            }
            if (request.getTemplateType() != null) {
                existing.setTemplateType(request.getTemplateType());
            }
            if (request.getPermissions() != null) {
                existing.setPermissions(request.getPermissions());
            }
            if (request.getProhibitions() != null) {
                existing.setProhibitions(request.getProhibitions());
            }
            if (request.getApprovalPoints() != null) {
                existing.setApprovalPoints(request.getApprovalPoints());
            }
            if (request.getVerificationRequirements() != null) {
                existing.setVerificationRequirements(request.getVerificationRequirements());
            }
            ruleMapper.updateById(existing);
            return toVO(existing);
        } else {
            // Create new rule
            Rule rule = new Rule();
            rule.setName(request.getName());
            rule.setTemplateType(request.getTemplateType());
            rule.setStatus("draft");
            rule.setPermissions(request.getPermissions());
            rule.setProhibitions(request.getProhibitions());
            rule.setApprovalPoints(request.getApprovalPoints());
            rule.setVerificationRequirements(request.getVerificationRequirements());
            rule.setRequirementId(request.getRequirementId());
            ruleMapper.insert(rule);
            return toVO(rule);
        }
    }

    public RuleVO activate(Long id) {
        Rule rule = ruleMapper.selectById(id);
        if (rule == null) {
            throw new BusinessException("规则不存在");
        }
        rule.setStatus("active");
        ruleMapper.updateById(rule);
        return toVO(rule);
    }

    public List<RuleVO> getByRequirementId(Long requirementId) {
        LambdaQueryWrapper<Rule> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Rule::getRequirementId, requirementId);
        List<Rule> list = ruleMapper.selectList(wrapper);
        return list.stream().map(this::toVO).collect(Collectors.toList());
    }

    private RuleVO toVO(Rule rule) {
        RuleVO vo = new RuleVO();
        vo.setId(rule.getId());
        vo.setName(rule.getName());
        vo.setTemplateType(rule.getTemplateType());
        vo.setStatus(rule.getStatus());
        vo.setPermissions(rule.getPermissions());
        vo.setProhibitions(rule.getProhibitions());
        vo.setApprovalPoints(rule.getApprovalPoints());
        vo.setVerificationRequirements(rule.getVerificationRequirements());
        vo.setRequirementId(rule.getRequirementId());
        vo.setCreatedAt(rule.getCreatedAt());
        vo.setUpdatedAt(rule.getUpdatedAt());
        return vo;
    }
}

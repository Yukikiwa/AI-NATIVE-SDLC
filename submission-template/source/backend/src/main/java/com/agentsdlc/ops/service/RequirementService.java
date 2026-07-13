package com.agentsdlc.ops.service;

import cn.dev33.satoken.stp.StpUtil;
import com.agentsdlc.ops.common.BusinessException;
import com.agentsdlc.ops.dto.requirement.RequirementCreateRequest;
import com.agentsdlc.ops.dto.requirement.RequirementQueryRequest;
import com.agentsdlc.ops.dto.requirement.RequirementUpdateRequest;
import com.agentsdlc.ops.dto.requirement.RequirementVO;
import com.agentsdlc.ops.entity.Requirement;
import com.agentsdlc.ops.entity.User;
import com.agentsdlc.ops.mapper.RequirementMapper;
import com.agentsdlc.ops.mapper.UserMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RequirementService {

    @Autowired
    private RequirementMapper requirementMapper;

    @Autowired
    private UserMapper userMapper;

    public RequirementVO create(RequirementCreateRequest request) {
        long currentUserId = StpUtil.getLoginIdAsLong();

        Requirement requirement = new Requirement();
        requirement.setTitle(request.getTitle());
        requirement.setRawIdea(request.getRawIdea());
        requirement.setPhase("idea");
        requirement.setClarifierId(currentUserId);
        requirement.setExecutorId(request.getExecutorId() != null ? request.getExecutorId() : currentUserId);
        requirementMapper.insert(requirement);

        return toVO(requirement);
    }

    public List<RequirementVO> list(RequirementQueryRequest query) {
        LambdaQueryWrapper<Requirement> wrapper = new LambdaQueryWrapper<>();
        if (query.getPhase() != null && !query.getPhase().isEmpty()) {
            wrapper.eq(Requirement::getPhase, query.getPhase());
        }
        if (query.getClarifierId() != null) {
            wrapper.eq(Requirement::getClarifierId, query.getClarifierId());
        }
        if (query.getExecutorId() != null) {
            wrapper.eq(Requirement::getExecutorId, query.getExecutorId());
        }
        wrapper.orderByDesc(Requirement::getCreatedAt);

        List<Requirement> list = requirementMapper.selectList(wrapper);
        return list.stream().map(this::toVO).collect(Collectors.toList());
    }

    public RequirementVO getById(Long id) {
        Requirement requirement = requirementMapper.selectById(id);
        if (requirement == null) {
            throw new BusinessException("需求不存在");
        }
        return toVO(requirement);
    }

    public RequirementVO update(Long id, RequirementUpdateRequest request) {
        Requirement requirement = requirementMapper.selectById(id);
        if (requirement == null) {
            throw new BusinessException("需求不存在");
        }

        if (request.getTitle() != null) {
            requirement.setTitle(request.getTitle());
        }
        if (request.getStructuredContent() != null) {
            requirement.setStructuredContent(request.getStructuredContent());
        }
        if (request.getAcceptanceCriteria() != null) {
            requirement.setAcceptanceCriteria(request.getAcceptanceCriteria());
        }
        requirementMapper.updateById(requirement);

        return toVO(requirement);
    }

    public RequirementVO startClarify(Long id) {
        Requirement requirement = requirementMapper.selectById(id);
        if (requirement == null) {
            throw new BusinessException("需求不存在");
        }
        if (!"idea".equals(requirement.getPhase())) {
            throw new BusinessException("当前阶段不是idea，无法开始澄清");
        }
        requirement.setPhase("clarifying");
        requirementMapper.updateById(requirement);
        return toVO(requirement);
    }

    public RequirementVO confirmStructure(Long id, RequirementUpdateRequest request) {
        Requirement requirement = requirementMapper.selectById(id);
        if (requirement == null) {
            throw new BusinessException("需求不存在");
        }
        requirement.setPhase("structured");
        if (request.getTitle() != null) {
            requirement.setTitle(request.getTitle());
        }
        if (request.getStructuredContent() != null) {
            requirement.setStructuredContent(request.getStructuredContent());
        }
        if (request.getAcceptanceCriteria() != null) {
            requirement.setAcceptanceCriteria(request.getAcceptanceCriteria());
        }
        requirementMapper.updateById(requirement);
        return toVO(requirement);
    }

    public RequirementVO approve(Long id) {
        Requirement requirement = requirementMapper.selectById(id);
        if (requirement == null) {
            throw new BusinessException("需求不存在");
        }
        if (!"structured".equals(requirement.getPhase())) {
            throw new BusinessException("当前阶段不是structured，无法审批");
        }
        requirement.setPhase("approved");
        if (requirement.getExecutorId() == null) {
            requirement.setExecutorId(StpUtil.getLoginIdAsLong());
        }
        requirementMapper.updateById(requirement);
        return toVO(requirement);
    }

    public RequirementVO assignExecutor(Long id, Long executorId) {
        Requirement requirement = requirementMapper.selectById(id);
        if (requirement == null) {
            throw new BusinessException("需求不存在");
        }
        requirement.setExecutorId(executorId);
        requirementMapper.updateById(requirement);
        return toVO(requirement);
    }

    public List<RequirementVO> listMyClarify() {
        long currentUserId = StpUtil.getLoginIdAsLong();
        LambdaQueryWrapper<Requirement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Requirement::getClarifierId, currentUserId)
                .orderByDesc(Requirement::getCreatedAt);
        List<Requirement> list = requirementMapper.selectList(wrapper);
        return list.stream().map(this::toVO).collect(Collectors.toList());
    }

    public List<RequirementVO> listMyExecute() {
        long currentUserId = StpUtil.getLoginIdAsLong();
        LambdaQueryWrapper<Requirement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Requirement::getExecutorId, currentUserId)
                .orderByDesc(Requirement::getCreatedAt);
        List<Requirement> list = requirementMapper.selectList(wrapper);
        return list.stream().map(this::toVO).collect(Collectors.toList());
    }

    private RequirementVO toVO(Requirement requirement) {
        RequirementVO vo = new RequirementVO();
        vo.setId(requirement.getId());
        vo.setTitle(requirement.getTitle());
        vo.setPhase(requirement.getPhase());
        vo.setRawIdea(requirement.getRawIdea());
        vo.setStructuredContent(requirement.getStructuredContent());
        vo.setAcceptanceCriteria(requirement.getAcceptanceCriteria());
        vo.setClarifierId(requirement.getClarifierId());
        vo.setExecutorId(requirement.getExecutorId());
        vo.setCreatedAt(requirement.getCreatedAt());
        vo.setUpdatedAt(requirement.getUpdatedAt());

        if (requirement.getClarifierId() != null) {
            User clarifier = userMapper.selectById(requirement.getClarifierId());
            if (clarifier != null) {
                vo.setClarifierName(clarifier.getDisplayName());
            }
        }
        if (requirement.getExecutorId() != null) {
            User executor = userMapper.selectById(requirement.getExecutorId());
            if (executor != null) {
                vo.setExecutorName(executor.getDisplayName());
            }
        }

        return vo;
    }
}

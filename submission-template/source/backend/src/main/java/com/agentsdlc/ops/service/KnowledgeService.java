package com.agentsdlc.ops.service;

import cn.dev33.satoken.stp.StpUtil;
import com.agentsdlc.ops.common.BusinessException;
import com.agentsdlc.ops.dto.knowledge.KnowledgeCreateRequest;
import com.agentsdlc.ops.dto.knowledge.KnowledgeVO;
import com.agentsdlc.ops.entity.Knowledge;
import com.agentsdlc.ops.entity.User;
import com.agentsdlc.ops.mapper.KnowledgeMapper;
import com.agentsdlc.ops.mapper.UserMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class KnowledgeService {

    @Autowired
    private KnowledgeMapper knowledgeMapper;

    @Autowired
    private UserMapper userMapper;

    public List<KnowledgeVO> list(String type, String keyword) {
        LambdaQueryWrapper<Knowledge> wrapper = new LambdaQueryWrapper<>();
        if (type != null && !type.isEmpty()) {
            wrapper.eq(Knowledge::getType, type);
        }
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(Knowledge::getTitle, keyword)
                    .or().like(Knowledge::getContent, keyword)
                    .or().like(Knowledge::getTags, keyword));
        }
        wrapper.orderByDesc(Knowledge::getCreatedAt);
        List<Knowledge> list = knowledgeMapper.selectList(wrapper);
        return list.stream().map(this::toVO).collect(Collectors.toList());
    }

    public KnowledgeVO create(KnowledgeCreateRequest request) {
        Knowledge knowledge = new Knowledge();
        knowledge.setType(request.getType());
        knowledge.setTitle(request.getTitle());
        knowledge.setContent(request.getContent());
        knowledge.setTags(request.getTags());
        knowledge.setSourceRequirementId(request.getSourceRequirementId());
        knowledge.setStatus("draft");
        knowledge.setCreatedBy(StpUtil.getLoginIdAsLong());
        knowledgeMapper.insert(knowledge);
        return toVO(knowledge);
    }

    public KnowledgeVO getById(Long id) {
        Knowledge knowledge = knowledgeMapper.selectById(id);
        if (knowledge == null) {
            throw new BusinessException("知识条目不存在");
        }
        return toVO(knowledge);
    }

    public KnowledgeVO update(Long id, KnowledgeCreateRequest request) {
        Knowledge knowledge = knowledgeMapper.selectById(id);
        if (knowledge == null) {
            throw new BusinessException("知识条目不存在");
        }
        if (request.getType() != null) {
            knowledge.setType(request.getType());
        }
        if (request.getTitle() != null) {
            knowledge.setTitle(request.getTitle());
        }
        if (request.getContent() != null) {
            knowledge.setContent(request.getContent());
        }
        if (request.getTags() != null) {
            knowledge.setTags(request.getTags());
        }
        if (request.getSourceRequirementId() != null) {
            knowledge.setSourceRequirementId(request.getSourceRequirementId());
        }
        knowledgeMapper.updateById(knowledge);
        return toVO(knowledge);
    }

    public KnowledgeVO publish(Long id) {
        Knowledge knowledge = knowledgeMapper.selectById(id);
        if (knowledge == null) {
            throw new BusinessException("知识条目不存在");
        }
        knowledge.setStatus("published");
        knowledgeMapper.updateById(knowledge);
        return toVO(knowledge);
    }

    private KnowledgeVO toVO(Knowledge knowledge) {
        KnowledgeVO vo = new KnowledgeVO();
        vo.setId(knowledge.getId());
        vo.setType(knowledge.getType());
        vo.setTitle(knowledge.getTitle());
        vo.setContent(knowledge.getContent());
        vo.setTags(knowledge.getTags());
        vo.setSourceRequirementId(knowledge.getSourceRequirementId());
        vo.setStatus(knowledge.getStatus());
        vo.setCreatedBy(knowledge.getCreatedBy());
        vo.setCreatedAt(knowledge.getCreatedAt());
        vo.setUpdatedAt(knowledge.getUpdatedAt());

        if (knowledge.getCreatedBy() != null) {
            User user = userMapper.selectById(knowledge.getCreatedBy());
            if (user != null) {
                vo.setCreatedByName(user.getDisplayName());
            }
        }

        return vo;
    }
}

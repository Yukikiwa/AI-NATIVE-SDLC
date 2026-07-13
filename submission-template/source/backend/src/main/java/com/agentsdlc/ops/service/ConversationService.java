package com.agentsdlc.ops.service;

import com.agentsdlc.ops.common.BusinessException;
import com.agentsdlc.ops.dto.conversation.ConversationCreateRequest;
import com.agentsdlc.ops.dto.conversation.ConversationVO;
import com.agentsdlc.ops.dto.conversation.MessageAppendRequest;
import com.agentsdlc.ops.entity.AiConversation;
import com.agentsdlc.ops.mapper.AiConversationMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ConversationService {

    @Autowired
    private AiConversationMapper conversationMapper;

    public ConversationVO create(ConversationCreateRequest request) {
        AiConversation conversation = new AiConversation();
        conversation.setType(request.getType());
        conversation.setContextType(request.getContextType());
        conversation.setContextId(request.getContextId());
        conversation.setMessages("[]");
        conversation.setStatus("active");
        conversation.setTotalTokens(0);
        conversationMapper.insert(conversation);
        return toVO(conversation);
    }

    public ConversationVO getById(Long id) {
        AiConversation conversation = conversationMapper.selectById(id);
        if (conversation == null) {
            throw new BusinessException("对话不存在");
        }
        return toVO(conversation);
    }

    public ConversationVO appendMessage(Long id, MessageAppendRequest request) {
        AiConversation conversation = conversationMapper.selectById(id);
        if (conversation == null) {
            throw new BusinessException("对话不存在");
        }
        if (!"active".equals(conversation.getStatus())) {
            throw new BusinessException("对话已关闭，无法添加消息");
        }

        // Append message to messages JSON array
        String messages = conversation.getMessages();
        if (messages == null || messages.isEmpty()) {
            messages = "[]";
        }
        // Remove trailing ] and append new message
        String newMessage = "{\"role\":\"" + request.getRole() + "\",\"content\":\"" +
                request.getContent().replace("\"", "\\\"").replace("\n", "\\n") + "\"}";
        messages = messages.substring(0, messages.length() - 1);
        if (messages.length() > 1) {
            messages += ",";
        }
        messages += newMessage + "]";
        conversation.setMessages(messages);

        // Update token usage
        if (request.getTokenUsage() != null) {
            int currentTokens = conversation.getTotalTokens() != null ? conversation.getTotalTokens() : 0;
            conversation.setTotalTokens(currentTokens + request.getTokenUsage());
        }

        conversationMapper.updateById(conversation);
        return toVO(conversation);
    }

    public ConversationVO close(Long id) {
        AiConversation conversation = conversationMapper.selectById(id);
        if (conversation == null) {
            throw new BusinessException("对话不存在");
        }
        conversation.setStatus("closed");
        conversationMapper.updateById(conversation);
        return toVO(conversation);
    }

    public List<ConversationVO> listByContext(String contextType, Long contextId) {
        LambdaQueryWrapper<AiConversation> wrapper = new LambdaQueryWrapper<>();
        if (contextType != null && !contextType.isEmpty()) {
            wrapper.eq(AiConversation::getContextType, contextType);
        }
        if (contextId != null) {
            wrapper.eq(AiConversation::getContextId, contextId);
        }
        wrapper.orderByDesc(AiConversation::getCreatedAt);
        List<AiConversation> list = conversationMapper.selectList(wrapper);
        return list.stream().map(this::toVO).collect(Collectors.toList());
    }

    private ConversationVO toVO(AiConversation conversation) {
        ConversationVO vo = new ConversationVO();
        vo.setId(conversation.getId());
        vo.setType(conversation.getType());
        vo.setContextType(conversation.getContextType());
        vo.setContextId(conversation.getContextId());
        vo.setMessages(conversation.getMessages());
        vo.setSummary(conversation.getSummary());
        vo.setStatus(conversation.getStatus());
        vo.setModel(conversation.getModel());
        vo.setTotalTokens(conversation.getTotalTokens());
        vo.setCreatedAt(conversation.getCreatedAt());
        vo.setUpdatedAt(conversation.getUpdatedAt());
        return vo;
    }
}

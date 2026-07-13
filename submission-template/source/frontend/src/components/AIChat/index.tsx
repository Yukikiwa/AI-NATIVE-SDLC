/**
 * AIChat Component - AI conversation with streaming output
 */
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Input, Button, Modal, Space, Avatar } from 'antd';
import { SendOutlined, RobotOutlined, UserOutlined } from '@ant-design/icons';
import { callClaudeAPI, type ApprovalPoint, type ClaudeMessage } from '@/services/ai';
import './index.less';

export interface AIChatProps {
  conversationId?: string;
  systemPrompt?: string;
  contextType?: string;
  contextId?: number;
  conversationType?: string;
  onMessage?: (message: ClaudeMessage) => void;
  onApprovalPoint?: (point: ApprovalPoint) => void;
  onGeneratedContent?: (content: string) => void;
  initialMessages?: ClaudeMessage[];
}

interface DisplayMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

const AIChat: React.FC<AIChatProps> = ({
  conversationId,
  systemPrompt = '你是一位专业的AI助手，请帮助用户完成工作。',
  contextType,
  contextId,
  conversationType,
  onMessage,
  onApprovalPoint,
  onGeneratedContent,
  initialMessages = [],
}) => {
  const [messages, setMessages] = useState<DisplayMessage[]>(
    initialMessages.map((m, i) => ({
      id: `msg-${i}`,
      role: m.role,
      content: m.content,
      timestamp: Date.now() - (initialMessages.length - i) * 1000,
    })),
  );
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<boolean>(false);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingText, scrollToBottom]);

  const handleSend = useCallback(async () => {
    const content = inputValue.trim();
    if (!content || loading) return;

    setInputValue('');
    setLoading(true);
    abortRef.current = false;

    const userMessage: DisplayMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    onMessage?.({ role: 'user', content });

    const claudeMessages: ClaudeMessage[] = [
      ...messages.map((m) => ({ role: m.role, content: m.content })),
      { role: 'user', content },
    ];

    let fullText = '';
    setStreamingText('');

    try {
      await callClaudeAPI(claudeMessages, systemPrompt, {
        onChunk: (chunk) => {
          if (abortRef.current) return;
          fullText += chunk;
          setStreamingText(fullText);
        },
        onApprovalPoint: (point) => {
          onApprovalPoint?.(point);
          Modal.confirm({
            title: point.title,
            content: point.description,
            okText: point.options[0] || '确认',
            cancelText: point.options[1] || '修改',
            onOk: () => {
              const approvalMsg: DisplayMessage = {
                id: `msg-${Date.now()}`,
                role: 'user',
                content: `[审批确认] ${point.title} - 已确认`,
                timestamp: Date.now(),
              };
              setMessages((prev) => [...prev, approvalMsg]);
            },
          });
        },
        onComplete: (text) => {
          const assistantMessage: DisplayMessage = {
            id: `msg-${Date.now()}`,
            role: 'assistant',
            content: text,
            timestamp: Date.now(),
          };
          setMessages((prev) => [...prev, assistantMessage]);
          setStreamingText('');
          onMessage?.({ role: 'assistant', content: text });
          // Notify parent about generated content
          if (onGeneratedContent && text) {
            onGeneratedContent(text);
          }
        },
        onError: (error) => {
          const errorMessage: DisplayMessage = {
            id: `msg-${Date.now()}`,
            role: 'assistant',
            content: `[错误] ${error.message}`,
            timestamp: Date.now(),
          };
          setMessages((prev) => [...prev, errorMessage]);
          setStreamingText('');
        },
      });
    } catch {
      // Error already handled in callbacks
    } finally {
      setLoading(false);
    }
  }, [inputValue, loading, messages, systemPrompt, onMessage, onApprovalPoint, onGeneratedContent]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  return (
    <div className="aiChat">
      <div className="messageList">
        {messages.map((msg) => (
          <div key={msg.id} className={`messageItem ${msg.role}`}>
            <Avatar
              size={32}
              icon={msg.role === 'user' ? <UserOutlined /> : <RobotOutlined />}
              style={{
                backgroundColor: msg.role === 'user' ? '#059669' : '#6366f1',
                flexShrink: 0,
              }}
            />
            <div className="messageContent">
              <div
                dangerouslySetInnerHTML={{
                  __html: msg.content
                    .replace(/\n/g, '<br/>')
                    .replace(/`([^`]+)`/g, '<code>$1</code>'),
                }}
              />
            </div>
          </div>
        ))}
        {streamingText && (
          <div className="messageItem assistant">
            <Avatar
              size={32}
              icon={<RobotOutlined />}
              style={{ backgroundColor: '#6366f1', flexShrink: 0 }}
            />
            <div className="messageContent">
              <div
                dangerouslySetInnerHTML={{
                  __html: streamingText
                    .replace(/\n/g, '<br/>')
                    .replace(/`([^`]+)`/g, '<code>$1</code>'),
                }}
              />
              <span style={{ animation: 'blink 1s infinite' }}>|</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="inputArea">
        <Input.TextArea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="输入消息，按 Enter 发送..."
          autoSize={{ minRows: 1, maxRows: 4 }}
          disabled={loading}
          style={{ flex: 1 }}
        />
        <Button
          type="primary"
          icon={<SendOutlined />}
          onClick={handleSend}
          loading={loading}
          disabled={!inputValue.trim()}
        />
      </div>
    </div>
  );
};

export default AIChat;

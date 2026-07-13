/**
 * Claude API Service Layer
 * Direct call to Claude API from frontend with streaming support
 */

// ==================== API Key Management ====================

const API_KEY_STORAGE_KEY = 'claude_api_key';
const MODEL_STORAGE_KEY = 'claude_model';

export function getClaudeApiKey(): string {
  return localStorage.getItem(API_KEY_STORAGE_KEY) || '';
}

export function setClaudeApiKey(key: string): void {
  localStorage.setItem(API_KEY_STORAGE_KEY, key);
}

export function getClaudeModel(): string {
  return localStorage.getItem(MODEL_STORAGE_KEY) || 'claude-sonnet-4-20250514';
}

export function setClaudeModel(model: string): void {
  localStorage.setItem(MODEL_STORAGE_KEY, model);
}

// ==================== Streaming Call ====================

export interface ClaudeMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ApprovalPoint {
  type: 'approval';
  title: string;
  description: string;
  options: string[];
}

export interface StreamCallbacks {
  onChunk?: (chunk: string) => void;
  onApprovalPoint?: (point: ApprovalPoint) => void;
  onComplete?: (fullText: string) => void;
  onError?: (error: Error) => void;
}

const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';

export async function callClaudeAPI(
  messages: ClaudeMessage[],
  systemPrompt: string,
  callbacks: StreamCallbacks = {},
): Promise<string> {
  const apiKey = getClaudeApiKey();
  if (!apiKey) {
    const error = new Error('未配置 Claude API Key，请在设置页面配置');
    callbacks.onError?.(error);
    throw error;
  }

  const model = getClaudeModel();

  const requestBody = {
    model,
    max_tokens: 4096,
    system: systemPrompt,
    messages: messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
    stream: true,
  };

  let fullText = '';

  try {
    const response = await fetch(CLAUDE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMsg = errorData.error?.message || `API 请求失败: ${response.status}`;
      throw new Error(errorMsg);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('无法获取响应流');
    }

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const data = line.slice(6).trim();
        if (data === '[DONE]') continue;

        try {
          const event = JSON.parse(data);

          if (event.type === 'content_block_delta') {
            const chunk = event.delta?.text || '';
            fullText += chunk;
            callbacks.onChunk?.(chunk);
          } else if (event.type === 'message_stop') {
            // Stream complete
          } else if (event.type === 'error') {
            throw new Error(event.error?.message || '流式响应错误');
          }
        } catch (parseError) {
          // Skip malformed JSON lines
          if (parseError instanceof SyntaxError) continue;
          throw parseError;
        }
      }
    }

    // Check for approval points in the response
    const approvalMatch = fullText.match(/\[APPROVAL_POINT\]([\s\S]*?)\[\/APPROVAL_POINT\]/);
    if (approvalMatch) {
      try {
        const pointData = JSON.parse(approvalMatch[1].trim());
        callbacks.onApprovalPoint?.({
          type: 'approval',
          title: pointData.title || '需要审批',
          description: pointData.description || '',
          options: pointData.options || ['确认', '修改'],
        });
      } catch {
        // If parsing fails, just skip the approval point
      }
    }

    callbacks.onComplete?.(fullText);
    return fullText;
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    callbacks.onError?.(err);
    throw err;
  }
}

// ==================== Non-streaming call ====================

export async function callClaudeAPISync(
  messages: ClaudeMessage[],
  systemPrompt: string,
): Promise<string> {
  const apiKey = getClaudeApiKey();
  if (!apiKey) {
    throw new Error('未配置 Claude API Key，请在设置页面配置');
  }

  const model = getClaudeModel();

  const requestBody = {
    model,
    max_tokens: 4096,
    system: systemPrompt,
    messages: messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  };

  const response = await fetch(CLAUDE_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `API 请求失败: ${response.status}`);
  }

  const result = await response.json();
  return result.content?.[0]?.text || '';
}

// ==================== Prompt Templates ====================

export const PROMPT_TEMPLATES = {
  clarification: `你是一位资深的产品经理，正在帮助用户澄清需求。请根据用户的原始想法，通过对话逐步明确以下方面：
1. 核心功能与边界
2. 目标用户与使用场景
3. 关键业务规则与约束
4. 非功能性需求（性能、安全等）
5. 验收标准

请以结构化的方式提问，每次聚焦1-2个方面。当所有方面都明确后，输出结构化的需求描述。

如果需要用户审批才能继续，请使用以下格式：
[APPROVAL_POINT]
{"title": "需求确认", "description": "描述需要确认的内容", "options": ["确认无误", "需要修改"]}
[/APPROVAL_POINT]`,

  task_split: `你是一位技术架构师，负责将需求拆分为可执行的任务。请根据以下规则进行拆分：

1. 每个任务应该是独立可验证的
2. 任务类型包括：analysis（分析）、coding（编码）、testing（测试）、documentation（文档）、review（评审）
3. 明确标注任务间的依赖关系
4. 按执行顺序排列

请以 JSON 格式输出任务列表，每个任务包含：
- title: 任务标题
- description: 任务描述
- taskType: 任务类型
- orderIndex: 执行顺序
- dependencies: 依赖的任务序号列表

如果需要用户审批拆分方案，请使用 [APPROVAL_POINT] 格式。`,

  execution_analysis: `你是一位系统分析师，负责执行分析类任务。请根据需求文档和规则配置，输出以下内容：
1. 系统架构分析
2. 数据模型设计
3. 接口定义
4. 技术选型建议

请确保输出专业、完整，并符合项目规则要求。`,

  execution_coding: `你是一位高级开发工程师，负责执行编码类任务。请根据需求和设计文档，输出以下内容：
1. 代码实现方案
2. 关键代码片段
3. 单元测试建议
4. 代码审查要点

请确保代码质量符合项目规则要求，包括命名规范、异常处理、日志记录等。`,

  execution_testing: `你是一位测试工程师，负责执行测试类任务。请根据需求和代码实现，输出以下内容：
1. 测试计划
2. 测试用例设计
3. 测试数据准备建议
4. 预期结果描述

请确保测试覆盖所有关键业务场景和边界条件。`,

  execution_documentation: `你是一位技术文档工程师，负责执行文档类任务。请根据需求和实现，输出以下内容：
1. API 文档
2. 使用手册
3. 部署文档
4. 变更日志

请确保文档清晰、准确、易于理解。`,

  review: `你是一位质量评审专家，负责对已完成的工作进行评审。请检查以下方面：
1. 功能完整性：是否满足需求定义
2. 代码质量：是否符合编码规范
3. 测试覆盖：是否覆盖关键场景
4. 文档完整性：是否文档齐全
5. 安全合规：是否符合安全要求

请给出评审结论（通过/不通过）和详细说明。

如果需要用户审批评审结果，请使用 [APPROVAL_POINT] 格式。`,
};

// ==================== Test Connection ====================

export async function testClaudeConnection(): Promise<{ success: boolean; message: string }> {
  try {
    const result = await callClaudeAPISync(
      [{ role: 'user', content: '请回复"连接成功"' }],
      '你是一个测试助手，请简洁回复。',
    );
    return {
      success: true,
      message: result ? '连接成功' : '连接异常',
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : '连接失败',
    };
  }
}

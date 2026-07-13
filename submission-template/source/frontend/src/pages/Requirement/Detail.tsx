import React, { useEffect, useState } from 'react';
import { Card, Descriptions, Button, Space, message, Spin, Input, Row, Col } from 'antd';
import { useNavigate, useParams } from 'umi';
import { getRequirement, updateRequirement, startClarify, confirmStructure, approve, assignExecutor } from '../../services/api';
import { listTemplates, getByRequirementId, activate } from '../../services/RuleApi';
import { listByRequirementId, splitAndConfirm, startTask, approveTask, rejectTask } from '../../services/TaskApi';
import StateTag from '../../components/StateTag';
import AIChat from '../../components/AIChat';
import RuleSelector from '../../components/RuleSelector';
import TaskSplitPanel from '../../components/TaskSplitPanel';

const RequirementDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [req, setReq] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [ruleTemplates, setRuleTemplates] = useState<any[]>([]);
  const [selectedRuleType, setSelectedRuleType] = useState('standard');
  const [activeRule, setActiveRule] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [ruleActivated, setRuleActivated] = useState(false);

  useEffect(() => {
    if (id) loadData();
  }, [id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getRequirement(Number(id));
      setReq(data);
      // Load related data
      const templates = await listTemplates();
      setRuleTemplates(templates);
      const rule = await getByRequirementId(Number(id));
      if (rule) setActiveRule(rule);
      const taskList = await listByRequirementId(Number(id));
      setTasks(taskList);
    } catch (e) {
      message.error('加载失败');
    } finally {
      setLoading(false);
    }
  };

  const handleClarify = async () => {
    try { await startClarify(Number(id)); loadData(); message.success('开始澄清'); } catch (e: any) { message.error(e.message); }
  };

  const handleConfirm = async () => {
    try { await confirmStructure(Number(id), {}); loadData(); message.success('已确认结构化'); } catch (e: any) { message.error(e.message); }
  };

  const handleApprove = async () => {
    try { await approve(Number(id)); loadData(); message.success('已审批通过'); } catch (e: any) { message.error(e.message); }
  };

  const handleActivateRule = async (ruleId: number) => {
    try { await activate(ruleId); setRuleActivated(true); message.success('规则已激活'); loadData(); } catch (e: any) { message.error(e.message); }
  };

  const handleConfirmTasks = async () => {
    try {
      await splitAndConfirm({
        requirementId: Number(id),
        tasks: tasks.map((t, i) => ({
          title: t.title || `任务${i + 1}`,
          taskType: t.taskType || 'analysis',
          description: t.description || '',
          dependencies: t.dependencies || (i > 0 ? [i - 1] : []),
        })),
      });
      message.success('任务方案已确认');
      loadData();
    } catch (e: any) { message.error(e.message); }
  };

  const handleStartTask = async (taskId: number) => {
    try { await startTask(taskId); loadData(); message.success('任务开始执行'); } catch (e: any) { message.error(e.message); }
  };

  const handleApproveTask = async (taskId: number) => {
    try { await approveTask(taskId); loadData(); message.success('任务已通过'); } catch (e: any) { message.error(e.message); }
  };

  if (loading && !req) return <Spin size="large" style={{ display: 'block', marginTop: 100 }} />;
  if (!req) return <div>需求不存在</div>;

  const phase = req.phase;

  return (
    <div>
      <Row gutter={24}>
        {/* 左侧：需求信息卡 */}
        <Col span={10}>
          <Card title={<Space>{req.title} <StateTag status={phase} /></Space>} size="small" extra={<Button size="small" onClick={() => navigate('/dashboard')}>← 返回</Button>}>
            <Descriptions column={1} size="small">
              <Descriptions.Item label="澄清负责人">{req.clarifierName}</Descriptions.Item>
              <Descriptions.Item label="执行负责人">{req.executorName}</Descriptions.Item>
            </Descriptions>

            <div style={{ marginTop: 16 }}>
              <h4>原始想法</h4>
              <div style={{ padding: 12, background: '#F5F5F5', borderRadius: 8, fontSize: 14 }}>
                {req.rawIdea || '（无）'}
              </div>
            </div>

            {req.structuredContent && (
              <div style={{ marginTop: 16 }}>
                <h4>📄 结构化内容</h4>
                <div style={{ padding: 12, background: '#F0FDF4', borderRadius: 8, fontSize: 14, whiteSpace: 'pre-wrap' }}>
                  {typeof req.structuredContent === 'string'
                    ? req.structuredContent
                    : JSON.stringify(req.structuredContent, null, 2)}
                </div>
              </div>
            )}

            {req.acceptanceCriteria && (
              <div style={{ marginTop: 16 }}>
                <h4>✅ 验收标准</h4>
                <div style={{ padding: 12, background: '#EFF6FF', borderRadius: 8, fontSize: 14 }}>
                  {typeof req.acceptanceCriteria === 'string'
                    ? req.acceptanceCriteria
                    : JSON.stringify(req.acceptanceCriteria, null, 2)}
                </div>
              </div>
            )}
          </Card>
        </Col>

        {/* 右侧：根据阶段自动切换内容 */}
        <Col span={14}>
          {phase === 'idea' && (
            <Card>
              <div style={{ textAlign: 'center', padding: 40 }}>
                <p style={{ fontSize: 16, color: '#525252' }}>点击"开始澄清"，与 AI 对话澄清需求</p>
                <Button type="primary" size="large" onClick={handleClarify}>开始澄清</Button>
              </div>
            </Card>
          )}

          {(phase === 'clarifying') && (
            <Card title="💬 AI 需求澄清">
              <AIChat
                systemPrompt="你是需求分析专家，帮助用户澄清模糊想法。请逐步提问，将模糊想法转化为结构化需求。结构化需求应包含：功能范围、验收标准、约束条件。"
                contextType="requirement"
                contextId={Number(id)}
                conversationType="clarification"
                onGeneratedContent={(content) => {
                  // 当AI生成结构化内容时，更新需求
                  if (content) {
                    updateRequirement(Number(id), { structuredContent: content });
                  }
                }}
              />
              <Space style={{ marginTop: 16 }}>
                <Button onClick={handleConfirm}>确认结构化内容</Button>
              </Space>
            </Card>
          )}

          {phase === 'structured' && (
            <Card>
              <div style={{ textAlign: 'center', padding: 40 }}>
                <p style={{ fontSize: 16, color: '#525252' }}>结构化需求已确认，请审批后进入执行阶段</p>
                <Space>
                  <Button type="primary" size="large" onClick={handleApprove}>审批通过</Button>
                </Space>
              </div>
            </Card>
          )}

          {phase === 'approved' && (
            <div>
              {!activeRule ? (
                <Card title="选择执行规则">
                  <RuleSelector
                    templates={ruleTemplates}
                    selectedType={selectedRuleType}
                    onSelect={setSelectedRuleType}
                    onActivate={handleActivateRule}
                  />
                </Card>
              ) : (
                <>
                  <Card title="任务拆分" style={{ marginBottom: 16 }}>
                    <TaskSplitPanel
                      tasks={tasks}
                      onChange={setTasks}
                      onConfirm={handleConfirmTasks}
                      onRegenerate={() => message.info('请重新与AI对话生成任务拆分')}
                    />
                  </Card>
                </>
              )}
            </div>
          )}

          {phase === 'executing' && (
            <Card title="任务列表">
              {tasks.map((task: any) => (
                <Card.Grid key={task.id} style={{ width: '100%', padding: 12, marginBottom: 8 }}>
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Space>
                      <StateTag status={task.status} />
                      <span style={{ fontWeight: 600 }}>{task.title}</span>
                    </Space>
                    <Space>
                      {task.status === 'pending' || task.status === 'ready' ? (
                        <Button type="primary" size="small" onClick={() => handleStartTask(task.id)}>开始执行</Button>
                      ) : null}
                      {task.status === 'executing' && (
                        <Button size="small" onClick={() => navigate(`/task/${task.id}`)}>查看执行</Button>
                      )}
                      {task.status === 'waiting_approval' && (
                        <>
                          <Button type="primary" size="small" onClick={() => handleApproveTask(task.id)}>通过</Button>
                          <Button danger size="small" onClick={() => rejectTask(task.id, '需要修改').then(loadData)}>拒绝</Button>
                        </>
                      )}
                    </Space>
                  </Space>
                </Card.Grid>
              ))}
              {tasks.length === 0 && <div style={{ textAlign: 'center', padding: 20, color: '#999' }}>暂无任务</div>}
            </Card>
          )}

          {phase === 'delivered' && (
            <Card title="✅ 已交付">
              <p>需求已交付完成。</p>
              <Button onClick={() => navigate(`/evidence`)}>查看证据包</Button>
            </Card>
          )}
        </Col>
      </Row>
    </div>
  );
};

export default RequirementDetail;

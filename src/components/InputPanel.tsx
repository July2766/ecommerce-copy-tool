import { Copy, Eraser, PlayCircle } from 'lucide-react';
import { Button, Select, Space, Typography, Input, message } from 'antd';
import type { ScenarioType } from '../types';

const { TextArea } = Input;
const { Text } = Typography;

const SCENARIOS: ScenarioType[] = [
  '商品标题',
  '详情页卖点',
  '客服接待话术',
  '客服售后话术',
  '直播脚本',
  '短视频文案',
  '千川投放素材',
  '店铺知识库',
];

interface InputPanelProps {
  scenario: ScenarioType;
  onScenarioChange: (scenario: ScenarioType) => void;
  sourceText: string;
  onSourceTextChange: (value: string) => void;
  onRun: () => void;
  loading: boolean;
}

export function InputPanel(props: InputPanelProps) {
  const { scenario, onScenarioChange, sourceText, onSourceTextChange, onRun, loading } = props;

  const handleCopy = async () => {
    if (!sourceText.trim()) {
      message.warning('暂无可复制内容。');
      return;
    }
    await navigator.clipboard.writeText(sourceText);
    message.success('原文已复制。');
  };

  return (
    <Space direction="vertical" size={14} className="input-panel">
      <div>
        <Text type="secondary">文案场景</Text>
        <Select
          className="full-width"
          value={scenario}
          options={SCENARIOS.map((item) => ({ value: item, label: item }))}
          onChange={(value) => onScenarioChange(value as ScenarioType)}
        />
      </div>

      <div>
        <Text type="secondary">原始文案输入</Text>
        <TextArea
          value={sourceText}
          rows={15}
          placeholder="粘贴商品标题、直播脚本、客服话术等电商文案..."
          onChange={(event) => onSourceTextChange(event.target.value)}
          showCount
          maxLength={6000}
        />
      </div>

      <Space wrap>
        <Button icon={<Eraser size={16} />} onClick={() => onSourceTextChange('')}>
          一键清空
        </Button>
        <Button icon={<Copy size={16} />} onClick={handleCopy}>
          一键复制
        </Button>
        <Button type="primary" icon={<PlayCircle size={16} />} loading={loading} onClick={onRun}>
          校验并优化
        </Button>
      </Space>
    </Space>
  );
}

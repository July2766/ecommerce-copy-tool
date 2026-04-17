import { Button, Card, Empty, List, Space, Tag, Typography } from 'antd';
import { CheckCircle2 } from 'lucide-react';
import type { OptimizationStyleResult } from '../types';

const { Paragraph, Text } = Typography;

interface OptimizationVersionsProps {
  versions: OptimizationStyleResult[];
  activeText: string;
  onSelect: (text: string) => void;
}

export function OptimizationVersions({ versions, activeText, onSelect }: OptimizationVersionsProps) {
  if (!versions.length) {
    return <Empty description="暂无优化版本，请先执行AI优化" />;
  }

  return (
    <List
      dataSource={versions}
      renderItem={(item) => {
        const active = item.optimizedText === activeText;
        return (
          <List.Item>
            <Card
              title={
                <Space>
                  <span>{item.styleName}</span>
                  {active && <Tag color="green">当前使用</Tag>}
                </Space>
              }
              className="report-card full-width"
            >
              <Paragraph className="pre-wrap">{item.optimizedText}</Paragraph>
              <Paragraph type="secondary">优化说明：{item.reason}</Paragraph>
              <Space wrap>
                {item.highlights.map((h) => (
                  <Tag key={h}>{h}</Tag>
                ))}
              </Space>
              <div className="choose-wrap">
                <Button
                  type={active ? 'default' : 'primary'}
                  icon={<CheckCircle2 size={16} />}
                  onClick={() => onSelect(item.optimizedText)}
                >
                  {active ? '已选择' : '使用此版本'}
                </Button>
              </div>
              <Text type="secondary">可在“对比视图”查看差异标注。</Text>
            </Card>
          </List.Item>
        );
      }}
    />
  );
}

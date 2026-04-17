import { Card, Empty, Typography } from 'antd';
import type { DiffPart } from '../types';

const { Text, Paragraph } = Typography;

interface ComparisonViewProps {
  sourceText: string;
  optimizedText: string;
  diffParts: DiffPart[];
}

export function ComparisonView({ sourceText, optimizedText, diffParts }: ComparisonViewProps) {
  if (!sourceText.trim()) {
    return <Empty description="请先输入原始文案并执行校验优化" />;
  }

  return (
    <div className="compare-grid">
      <Card title="原文" className="compare-card">
        <Paragraph className="pre-wrap">{sourceText}</Paragraph>
      </Card>
      <Card title="优化后文案（最终）" className="compare-card">
        {!optimizedText ? (
          <Text type="secondary">暂无AI优化结果（请确认API Key后重试）</Text>
        ) : (
          <Paragraph className="pre-wrap">
            {diffParts.map((part, index) => (
              <span
                key={`${part.type}-${index}`}
                className={
                  part.type === 'insert'
                    ? 'diff-insert'
                    : part.type === 'delete'
                      ? 'diff-delete'
                      : undefined
                }
              >
                {part.text}
              </span>
            ))}
          </Paragraph>
        )}
      </Card>
    </div>
  );
}

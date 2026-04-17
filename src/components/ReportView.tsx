import { Alert, Card, Empty, List, Tag, Typography } from 'antd';
import { buildHighlightedSegments } from '../utils/compliance';
import type { ComplianceReport, RiskLevel, ViolationHit } from '../types';

const { Text, Paragraph } = Typography;

interface ReportViewProps {
  report: ComplianceReport | null;
  sourceText: string;
}

const riskColor: Record<RiskLevel, string> = {
  高: 'red',
  中: 'gold',
  低: 'default',
};

function renderHit(hit: ViolationHit) {
  return (
    <List.Item>
      <Text>
        词语：<Tag color={riskColor[hit.risk]}>{hit.word}</Tag>
        类型：{hit.category} | 风险：{hit.risk}
      </Text>
    </List.Item>
  );
}

export function ReportView({ report, sourceText }: ReportViewProps) {
  if (!report) {
    return <Empty description="暂无校验报告，请先执行校验并优化" />;
  }

  const highlighted = buildHighlightedSegments(sourceText, report.hits);

  return (
    <div className="report-wrap">
      <Alert
        type={report.mustFixItems.length ? 'error' : 'success'}
        message={`违规问题汇总：共 ${report.totalCount} 项`}
        description={`高风险 ${report.byRisk.高} / 中风险 ${report.byRisk.中} / 低风险 ${report.byRisk.低}`}
        showIcon
      />

      <Card title="必须修改项（高风险）" className="report-card">
        {report.mustFixItems.length ? (
          <List dataSource={report.mustFixItems} renderItem={renderHit} />
        ) : (
          <Text type="secondary">无高风险项。</Text>
        )}
      </Card>

      <Card title="建议修改项（中低风险）" className="report-card">
        {report.suggestFixItems.length ? (
          <List dataSource={report.suggestFixItems} renderItem={renderHit} />
        ) : (
          <Text type="secondary">暂无中低风险项。</Text>
        )}
      </Card>

      <Card title="违规词命中高亮（本地引擎）" className="report-card">
        <Paragraph className="pre-wrap">
          {highlighted.map((seg, idx) =>
            seg.hit ? (
              <Tag color={riskColor[seg.hit.risk]} key={`${idx}-${seg.text}`}>
                {seg.text}
              </Tag>
            ) : (
              <span key={`${idx}-${seg.text}`}>{seg.text}</span>
            ),
          )}
        </Paragraph>
      </Card>

      <Card title="AI深度校验结果（DeepSeek）" className="report-card">
        {!report.aiCompliance ? (
          <Text type="secondary">未进行AI深度校验。</Text>
        ) : (
          <>
            <Paragraph>{report.aiCompliance.summary}</Paragraph>
            <List
              dataSource={report.aiCompliance.issues}
              locale={{ emptyText: '未识别到隐蔽违规表达。' }}
              renderItem={(issue) => (
                <List.Item>
                  <Text>
                    <Tag color={riskColor[issue.risk]}>{issue.risk}</Tag>
                    {issue.expression}
                    {' -> '}
                    {issue.replacement}
                    <br />
                    依据：{issue.reference}
                    <br />
                    原因：{issue.reason}
                  </Text>
                </List.Item>
              )}
            />
          </>
        )}
      </Card>
    </div>
  );
}

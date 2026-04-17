import { useMemo, useState } from 'react';
import { ConfigProvider, Layout, Tabs, theme, Typography, message } from 'antd';
import { InputPanel } from './components/InputPanel';
import { HeaderBar } from './components/HeaderBar';
import { ComparisonView } from './components/ComparisonView';
import { ReportView } from './components/ReportView';
import { OptimizationVersions } from './components/OptimizationVersions';
import { runLocalComplianceCheck } from './utils/compliance';
import { callDeepSeekCompliance, callDeepSeekOptimization } from './utils/deepseek';
import { createDiffParts } from './utils/diff';
import type {
  AiComplianceResult,
  ComplianceReport,
  OptimizationStyleResult,
  ScenarioType,
} from './types';

const { Content } = Layout;
const { Title, Text } = Typography;

function App() {
  const [apiKey, setApiKey] = useState('');
  const [temperature, setTemperature] = useState(0.3);
  const [darkMode, setDarkMode] = useState(false);
  const [scenario, setScenario] = useState<ScenarioType>('商品标题');
  const [sourceText, setSourceText] = useState('');
  const [activeOptimizedText, setActiveOptimizedText] = useState('');
  const [report, setReport] = useState<ComplianceReport | null>(null);
  const [optimizationOptions, setOptimizationOptions] = useState<OptimizationStyleResult[]>([]);
  const [aiComplianceResult, setAiComplianceResult] = useState<AiComplianceResult | null>(null);
  const [loading, setLoading] = useState(false);

  const diffParts = useMemo(
    () => createDiffParts(sourceText, activeOptimizedText),
    [sourceText, activeOptimizedText],
  );

  const handleValidateAndOptimize = async () => {
    if (!sourceText.trim()) {
      message.warning('请先输入需要校验和优化的文案。');
      return;
    }

    setLoading(true);
    try {
      const localReport = runLocalComplianceCheck(sourceText);
      setReport(localReport);

      if (!apiKey.trim()) {
        setAiComplianceResult({
          summary: '未配置API Key，仅执行本地违禁词快速校验。',
          issues: [],
          references: [],
          replacementAdvice: [],
        });
        setOptimizationOptions([]);
        setActiveOptimizedText('');
        message.info('未配置DeepSeek API Key，仅展示本地校验结果。');
        return;
      }

      const [aiCompliance, optimization] = await Promise.all([
        callDeepSeekCompliance({ apiKey, scenario, sourceText, temperature }),
        callDeepSeekOptimization({ apiKey, scenario, sourceText, temperature }),
      ]);

      setAiComplianceResult(aiCompliance);
      setOptimizationOptions(optimization.options);
      setActiveOptimizedText(optimization.options[0]?.optimizedText ?? '');
      message.success('校验与优化完成。');
    } catch (error) {
      const msg = error instanceof Error ? error.message : '未知错误';
      message.error(`调用失败：${msg}`);
    } finally {
      setLoading(false);
    }
  };

  const finalReport = useMemo(() => {
    if (!report) return null;
    return {
      ...report,
      aiCompliance: aiComplianceResult,
    };
  }, [report, aiComplianceResult]);

  return (
    <ConfigProvider
      theme={{
        algorithm: darkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
      }}
    >
      <Layout className="app-layout">
        <HeaderBar
          apiKey={apiKey}
          onApiKeyChange={setApiKey}
          temperature={temperature}
          onTemperatureChange={setTemperature}
          darkMode={darkMode}
          onDarkModeChange={setDarkMode}
          loading={loading}
        />
        <Content className="app-content">
          <section className="left-panel">
            <Title level={4}>文案输入与执行</Title>
            <InputPanel
              scenario={scenario}
              onScenarioChange={setScenario}
              sourceText={sourceText}
              onSourceTextChange={setSourceText}
              onRun={handleValidateAndOptimize}
              loading={loading}
            />
          </section>
          <section className="right-panel">
            <div className="panel-header">
              <Title level={4}>结果展示区</Title>
              <Text type="secondary">突出显示必须修改项与最终优化文案</Text>
            </div>
            <Tabs
              defaultActiveKey="compare"
              items={[
                {
                  key: 'compare',
                  label: '对比视图',
                  children: (
                    <ComparisonView
                      sourceText={sourceText}
                      optimizedText={activeOptimizedText}
                      diffParts={diffParts}
                    />
                  ),
                },
                {
                  key: 'report',
                  label: '校验报告',
                  children: <ReportView report={finalReport} sourceText={sourceText} />,
                },
                {
                  key: 'versions',
                  label: '优化版本',
                  children: (
                    <OptimizationVersions
                      versions={optimizationOptions}
                      activeText={activeOptimizedText}
                      onSelect={setActiveOptimizedText}
                    />
                  ),
                },
              ]}
            />
          </section>
        </Content>
      </Layout>
    </ConfigProvider>
  );
}

export default App;

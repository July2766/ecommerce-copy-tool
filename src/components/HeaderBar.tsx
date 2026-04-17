import { KeyRound, MoonStar, SunMedium } from 'lucide-react';
import { Input, InputNumber, Space, Switch, Typography, Badge } from 'antd';

const { Text } = Typography;

interface HeaderBarProps {
  apiKey: string;
  onApiKeyChange: (value: string) => void;
  temperature: number;
  onTemperatureChange: (value: number) => void;
  darkMode: boolean;
  onDarkModeChange: (checked: boolean) => void;
  loading: boolean;
}

export function HeaderBar(props: HeaderBarProps) {
  const {
    apiKey,
    onApiKeyChange,
    temperature,
    onTemperatureChange,
    darkMode,
    onDarkModeChange,
    loading,
  } = props;

  return (
    <header className="header-bar">
      <div className="logo-wrap">
        <Text strong className="logo-text">
          电商文案合规与转化优化站
        </Text>
      </div>
      <Space wrap size={16}>
        <Space size={6}>
          <KeyRound size={16} />
          <Input.Password
            placeholder="输入DeepSeek API Key"
            value={apiKey}
            onChange={(event) => onApiKeyChange(event.target.value)}
            className="api-input"
          />
        </Space>
        <Space size={6}>
          <Text>温度</Text>
          <InputNumber
            min={0}
            max={1}
            step={0.1}
            value={temperature}
            onChange={(value) => onTemperatureChange(Number(value ?? 0.3))}
          />
        </Space>
        <Badge status={loading ? 'processing' : 'success'} text={loading ? 'API调用中' : '待命'} />
        <Space size={6}>
          {darkMode ? <MoonStar size={16} /> : <SunMedium size={16} />}
          <Switch checked={darkMode} onChange={onDarkModeChange} checkedChildren="暗色" unCheckedChildren="明亮" />
        </Space>
      </Space>
    </header>
  );
}

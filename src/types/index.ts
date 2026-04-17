export type ScenarioType =
  | '商品标题'
  | '详情页卖点'
  | '客服接待话术'
  | '客服售后话术'
  | '直播脚本'
  | '短视频文案'
  | '千川投放素材'
  | '店铺知识库';

export type RiskLevel = '高' | '中' | '低';

export type ViolationCategory =
  | '广告法极限词'
  | '医疗功效词'
  | '虚假宣传词'
  | '迷信词'
  | '平台违禁词';

export interface ForbiddenWordEntry {
  word: string;
  category: ViolationCategory;
  risk: RiskLevel;
}

export interface ViolationHit {
  word: string;
  category: ViolationCategory;
  risk: RiskLevel;
  start: number;
  end: number;
}

export interface LocalComplianceReport {
  totalCount: number;
  byRisk: Record<RiskLevel, number>;
  byCategory: Record<ViolationCategory, number>;
  hits: ViolationHit[];
  mustFixItems: ViolationHit[];
  suggestFixItems: ViolationHit[];
}

export interface AiComplianceIssue {
  expression: string;
  reason: string;
  reference: string;
  risk: RiskLevel;
  replacement: string;
}

export interface AiComplianceResult {
  summary: string;
  issues: AiComplianceIssue[];
  references: string[];
  replacementAdvice: string[];
}

export interface ComplianceReport extends LocalComplianceReport {
  aiCompliance?: AiComplianceResult | null;
}

export interface OptimizationStyleResult {
  styleName: string;
  optimizedText: string;
  highlights: string[];
  reason: string;
}

export interface OptimizationResult {
  options: OptimizationStyleResult[];
}

export interface DiffPart {
  text: string;
  type: 'equal' | 'insert' | 'delete';
}

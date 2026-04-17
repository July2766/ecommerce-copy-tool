import axios from 'axios';
import type {
  AiComplianceResult,
  OptimizationResult,
  ScenarioType,
} from '../types';

interface DeepSeekPayload {
  apiKey: string;
  scenario: ScenarioType;
  sourceText: string;
  temperature: number;
}

const client = axios.create({
  baseURL: 'https://api.deepseek.com',
  timeout: 60000,
});

const extractJson = (content: string): string => {
  const firstBrace = content.indexOf('{');
  const lastBrace = content.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return content.slice(firstBrace, lastBrace + 1);
  }
  throw new Error('模型返回内容不是有效JSON。');
};

async function callDeepSeek<T>({
  apiKey,
  systemPrompt,
  userPrompt,
  temperature,
}: {
  apiKey: string;
  systemPrompt: string;
  userPrompt: string;
  temperature: number;
}): Promise<T> {
  const response = await client.post(
    '/chat/completions',
    {
      model: 'deepseek-chat',
      temperature,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    },
  );

  const content = response.data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('DeepSeek返回为空。');
  }

  const json = extractJson(content);
  return JSON.parse(json) as T;
}

export const callDeepSeekCompliance = async ({
  apiKey,
  scenario,
  sourceText,
  temperature,
}: DeepSeekPayload): Promise<AiComplianceResult> =>
  callDeepSeek<AiComplianceResult>({
    apiKey,
    temperature,
    systemPrompt:
      '你是电商广告与平台规则合规专家。输出必须是JSON，不要输出任何解释文字。',
    userPrompt: `
请对以下${scenario}文案执行深度合规校验，识别隐蔽违规表达（医疗暗示、变相极限词、虚假承诺、诱导性紧迫感等）。
请严格返回JSON：
{
  "summary": "string",
  "issues": [
    {
      "expression": "违规表达",
      "reason": "为何违规",
      "reference": "法规或平台规则依据",
      "risk": "高|中|低",
      "replacement": "建议替换表达"
    }
  ],
  "references": ["依据1"],
  "replacementAdvice": ["建议1"]
}

文案如下：
${sourceText}
    `.trim(),
  });

export const callDeepSeekOptimization = async ({
  apiKey,
  scenario,
  sourceText,
  temperature,
}: DeepSeekPayload): Promise<OptimizationResult> =>
  callDeepSeek<OptimizationResult>({
    apiKey,
    temperature,
    systemPrompt:
      '你是电商高转化文案专家。生成内容必须100%合规，保留核心卖点。输出必须是JSON。',
    userPrompt: `
请对下面${scenario}文案生成3个不同风格的优化版本，要求：
1. 完全合规，不出现违禁词与夸大承诺；
2. 保留原始核心卖点；
3. 增加转化钩子（痛点、利益点、信任点、轻紧迫感）；
4. 语言风格匹配场景。

输出JSON格式：
{
  "options": [
    {
      "styleName": "风格名称",
      "optimizedText": "优化后文案",
      "highlights": ["关键改动1", "关键改动2"],
      "reason": "优化理由"
    }
  ]
}

原文：
${sourceText}
    `.trim(),
  });

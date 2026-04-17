import { FORBIDDEN_WORDS } from './forbiddenWords';
import type { ComplianceReport, RiskLevel, ViolationCategory, ViolationHit } from '../types';

const riskWeight: Record<RiskLevel, number> = { 高: 3, 中: 2, 低: 1 };

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const initRiskCounter = (): Record<RiskLevel, number> => ({ 高: 0, 中: 0, 低: 0 });

const initCategoryCounter = (): Record<ViolationCategory, number> => ({
  广告法极限词: 0,
  医疗功效词: 0,
  虚假宣传词: 0,
  迷信词: 0,
  平台违禁词: 0,
});

export const runLocalComplianceCheck = (text: string): ComplianceReport => {
  const sorted = [...FORBIDDEN_WORDS].sort((a, b) => b.word.length - a.word.length);
  const pattern = sorted.map((item) => escapeRegExp(item.word)).join('|');
  const regex = new RegExp(pattern, 'g');
  const entryMap = new Map(sorted.map((item) => [item.word, item]));
  const hits: ViolationHit[] = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const word = match[0];
    const found = entryMap.get(word);
    if (!found) continue;
    hits.push({
      word,
      category: found.category,
      risk: found.risk,
      start: match.index,
      end: match.index + word.length,
    });
  }

  // 按位置与风险优先级排序，便于前端高亮和报告展示。
  hits.sort((a, b) => a.start - b.start || riskWeight[b.risk] - riskWeight[a.risk]);

  const byRisk = initRiskCounter();
  const byCategory = initCategoryCounter();
  hits.forEach((hit) => {
    byRisk[hit.risk] += 1;
    byCategory[hit.category] += 1;
  });

  return {
    totalCount: hits.length,
    byRisk,
    byCategory,
    hits,
    mustFixItems: hits.filter((item) => item.risk === '高'),
    suggestFixItems: hits.filter((item) => item.risk !== '高'),
    aiCompliance: null,
  };
};

export const buildHighlightedSegments = (
  text: string,
  hits: ViolationHit[],
): Array<{ text: string; hit: ViolationHit | null }> => {
  if (!text) return [];
  if (!hits.length) return [{ text, hit: null }];
  const segments: Array<{ text: string; hit: ViolationHit | null }> = [];
  let cursor = 0;

  hits.forEach((hit) => {
    if (hit.start > cursor) {
      segments.push({ text: text.slice(cursor, hit.start), hit: null });
    }
    segments.push({ text: text.slice(hit.start, hit.end), hit });
    cursor = hit.end;
  });

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), hit: null });
  }
  return segments;
};

import type { ForbiddenWordEntry } from '../types';

const createEntries = (
  words: string[],
  category: ForbiddenWordEntry['category'],
  risk: ForbiddenWordEntry['risk'],
): ForbiddenWordEntry[] => words.map((word) => ({ word, category, risk }));

const extremeWords = [
  '最', '第一', '顶级', '独家', '国家级', '世界级', '最高级', '最佳', '最大', '唯一', '首个', '首选',
  '最好', '精确', '最具', '最便宜', '最新', '最先进', '最大程度', '国家级产品', '填补国内空白', '绝对',
  '首家', '第一品牌', '金牌', '名牌', '优秀', '最先', '全网销量第一', '全球首发', '全国首家',
  '全网首发', '世界领先', '顶级工艺', '最新科学', '最新技术', '最先进加工工艺', '最时尚', '极品',
  '顶尖', '终极', '最受欢迎', '王牌', '销量冠军', 'NO.1', 'Top1', '极致', '永久', '掌门人',
  '领袖品牌', '独一无二', '绝无仅有', '前无古人', '史无前例', '万能',
];

const medicalWords = [
  '治疗', '治愈', '防癌', '抗癌', '消炎', '抗炎', '活血', '解毒', '提高免疫力', '改善睡眠',
  '减肥', '瘦身', '丰胸', '美容', '祛斑', '美白', '延缓衰老', '降血压', '降血糖', '降血脂',
];

const falsePromotionWords = [
  '纯天然', '100%有效', '无效退款', '永不反弹', '根治', '特效', '神药', '偏方', '祖传秘方',
];

const superstitionWords = [
  '开光', '辟邪', '招财', '镇宅', '消灾', '转运', '逢凶化吉', '保佑',
];

const platformBanWords = [
  '秒杀', '抢疯了', '再不买就没了', '最后一天', '仅此一次', '随时涨价', '马上涨价', '错过再等一年',
  '全网最低价',
];

export const FORBIDDEN_WORDS: ForbiddenWordEntry[] = [
  ...createEntries(extremeWords, '广告法极限词', '高'),
  ...createEntries(medicalWords, '医疗功效词', '高'),
  ...createEntries(falsePromotionWords, '虚假宣传词', '中'),
  ...createEntries(superstitionWords, '迷信词', '中'),
  ...createEntries(platformBanWords, '平台违禁词', '高'),
];

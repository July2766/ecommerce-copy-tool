import { diff_match_patch, DIFF_DELETE, DIFF_EQUAL, DIFF_INSERT } from 'diff-match-patch';
import type { DiffPart } from '../types';

const dmp = new diff_match_patch();

export const createDiffParts = (source: string, target: string): DiffPart[] => {
  if (!source && !target) return [];

  const rawDiff = dmp.diff_main(source, target);
  dmp.diff_cleanupSemantic(rawDiff);

  return rawDiff.map(([op, text]) => {
    if (op === DIFF_INSERT) return { type: 'insert', text };
    if (op === DIFF_DELETE) return { type: 'delete', text };
    if (op === DIFF_EQUAL) return { type: 'equal', text };
    return { type: 'equal', text };
  });
};

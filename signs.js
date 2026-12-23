// الجمل اللي في لوحة المكالمة وفي الشرائح — مصدرها القاموس نفسه (dictionary.js).
import { DICTIONARY } from './dictionary.js?v=1';

export const SIGNS = DICTIONARY.filter((e) => e.kind === 'phrase').map((e) => ({
  id: e.sign,
  label: e.label,
  aliases: e.words,
}));

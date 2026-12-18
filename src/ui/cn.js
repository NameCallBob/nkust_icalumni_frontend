// cn / variants — 手寫的極小工具（不依賴 clsx / cva / tailwind-merge）。

/** cn('a', cond && 'b', ['c', {d: true}]) → 'a b c d'；忽略 falsy 值。 */
export function cn(...args) {
  const out = [];
  const walk = (a) => {
    if (!a) return;
    if (typeof a === 'string' || typeof a === 'number') out.push(a);
    else if (Array.isArray(a)) a.forEach(walk);
    else if (typeof a === 'object') for (const k in a) if (a[k]) out.push(k);
  };
  args.forEach(walk);
  return out.join(' ');
}

/**
 * variants({ base, variants:{ tone:{ a:'..', b:'..' }, size:{...} }, defaults:{ tone:'a' } })
 * 回傳 (props) => className。未知的 variant 值退回 defaults；props.className 會附加在最後。
 */
export function variants({ base = '', variants: v = {}, defaults = {} }) {
  return (props = {}) => {
    const parts = [base];
    for (const key in v) {
      const val = props[key] ?? defaults[key];
      parts.push(v[key][val] ?? v[key][defaults[key]]);
    }
    parts.push(props.className);
    return cn(parts);
  };
}

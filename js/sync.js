// Merge two progress states (this device + cloud) without losing anything either side earned.
export function mergeState(a, b) {
  const newer = (a.updatedAt || 0) >= (b.updatedAt || 0) ? a : b;
  const byKey = (x, y, k) => Object.values(Object.fromEntries([...(x || []), ...(y || [])].map(i => [k(i), i])));
  return {
    ...b, ...a, ...newer, // settings (ses, sound, bot, color) follow the most recent device
    done: { ...b.done, ...a.done },
    xp: Math.max(a.xp || 0, b.xp || 0),
    elo: newer.elo || a.elo || b.elo || 0,
    prate: newer.prate || a.prate || b.prate || 600,
    days: [...new Set([...(a.days || []), ...(b.days || [])])].sort().slice(-60),
    review: { ...b.review, ...a.review, ...newer.review },
    fails: { ...b.fails, ...a.fails },
    games: byKey(a.games, b.games, g => g.d + '|' + g.moves.join(' ')).slice(0, 20),
    mine: byKey(a.mine, b.mine, m => m.key).slice(-60),
    openDone: Object.fromEntries([...new Set([...Object.keys(a.openDone || {}), ...Object.keys(b.openDone || {})])].map(k => [k, Math.max(a.openDone?.[k] || 0, b.openDone?.[k] || 0)])),
    psolved: { ...b.psolved, ...a.psolved },
    updatedAt: Math.max(a.updatedAt || 0, b.updatedAt || 0),
  };
}

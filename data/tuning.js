/**
 * 全局平衡参数（建议优先在这里调整数值）。
 */
export const GAME_TUNING = {
  player: {
    initialEnergyMax: 3,
    drawPerTurn: 5,
    maxHp: 80,
  },
  debug: {
    energy: 999,
  },
  combat: {
    weakOutMultiplier: 0.75,
    vulnerableInMultiplier: 1.5,
    strikeBaseDamage: 6,
    defendBaseBlock: 5,
    multiHitEffectGapMs: 580,
  },
  map: {
    minNormalNodeCount: 2,
  },
  camp: {
    healRatio: 0.25,
  },
  rewards: {
    battleCoins: {
      normal: 25,
      boss: 100,
      eventMoltingSnake: 60,
    },
  },
};


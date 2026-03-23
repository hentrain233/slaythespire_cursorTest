/**
 * Buff row data builders. Returns chip descriptors; rendering stays in game.js.
 */

function chip(icon, title, num, cls) {
  return { icon, title, num, cls };
}

export function buildPlayerBuffChipsSystem({ state }) {
  const chips = [];
  if (state.strength > 0) {
    const tempMult = Math.max(1, Number(state.tempAttackStrengthMultiplier ?? 1));
    const strengthNum = tempMult > 1
      ? `${state.strength} (攻击按 x${tempMult})`
      : String(state.strength);
    chips.push(chip('💪', '力量', strengthNum, 'buff-chip--str'));
  }
  if (state.fortitude > 0) chips.push(chip('🛡', '坚固', String(state.fortitude), 'buff-chip--fort'));
  if (state.decisiveBattleActive) chips.push(chip('⚔', '决战（仅能打出攻击牌）', '', 'buff-chip--decisive'));
  if (state.playerWeakTurns > 0) chips.push(chip('虚', '虚弱：造成伤害降低', String(state.playerWeakTurns), 'buff-chip--weak'));
  if (state.playerVulnerableTurns > 0) chips.push(chip('易', '易伤：受到伤害增加', String(state.playerVulnerableTurns), 'buff-chip--vuln'));
  if (state.playerThorns > 0) chips.push(chip('🌵', '荆棘：每次受伤时反弹伤害', String(state.playerThorns), 'buff-chip--block'));
  if (state.blockGainLockedThisTurn) chips.push(chip('禁', '本回合不能再获得格挡', '', 'buff-chip--weak'));
  if (state.relicFirstDamageNegateAvailable) chips.push(chip('🐍', '褪下的蛇皮：抵消本场第一次受到的伤害', '', 'buff-chip--block'));
  return chips;
}

export function buildEnemyBuffChipsSystem({ state, isAppleBorerEncounter, gargoyleSlowPerCard = 0.1 }) {
  const chips = [];
  if (isAppleBorerEncounter) {
    for (let idx = 0; idx < 2; idx += 1) {
      if (state.appleBorerUnitsStrength[idx] > 0) {
        chips.push(chip('💪', `蛀虫${idx + 1} 力量`, String(state.appleBorerUnitsStrength[idx]), 'buff-chip--str'));
      }
      if (state.appleBorerUnitsWeakTurns[idx] > 0) {
        chips.push(chip('虚', `蛀虫${idx + 1} 虚弱：造成伤害降低`, String(state.appleBorerUnitsWeakTurns[idx]), 'buff-chip--weak'));
      }
      if (state.appleBorerUnitsVulnerableTurns[idx] > 0) {
        chips.push(chip('易', `蛀虫${idx + 1} 易伤：受到伤害增加`, String(state.appleBorerUnitsVulnerableTurns[idx]), 'buff-chip--vuln'));
      }
    }
    return chips;
  }

  if (state.activeEnemyId === 'moltingSnake' && state.moltingSnakeGuardNextDamage) {
    chips.push(chip('🛡', '蜕皮的蛇：抵挡下一次伤害', '', 'buff-chip--block'));
  }
  if (state.activeEnemyId === 'witheredToad') {
    chips.push(chip('枯', '枯萎传播：造成未被格挡伤害时，向你弃牌堆加入枯萎', '', 'buff-chip--weak'));
  }
  if (state.activeEnemyId === 'lihuabird') {
    chips.push(chip('花', '离花弃枝：单回合受伤超过 25% 最大生命后，力量-2，下一回合回复超出生命', '', 'buff-chip--vuln'));
  }
  if (state.activeEnemyId === 'gargoyle') {
    const pct = Math.round(Number(gargoyleSlowPerCard ?? 0.1) * 100);
    chips.push(chip('迟', `迟缓：同一回合内，玩家每打出一张牌，石像鬼受到伤害 +${pct}%。`, '', 'buff-chip--weak'));
  }
  if (state.enemyStrength > 0) chips.push(chip('💪', '力量', String(state.enemyStrength), 'buff-chip--str'));
  if (state.enemyFortitude > 0) chips.push(chip('🛡', '坚固', String(state.enemyFortitude), 'buff-chip--fort'));
  if (state.enemyWeakTurns > 0) chips.push(chip('虚', '虚弱：造成伤害降低', String(state.enemyWeakTurns), 'buff-chip--weak'));
  if (state.enemyVulnerableTurns > 0) chips.push(chip('易', '易伤：受到伤害增加', String(state.enemyVulnerableTurns), 'buff-chip--vuln'));
  return chips;
}


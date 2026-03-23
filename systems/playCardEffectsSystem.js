/**
 * Apply the effects of a played card to the battle state.
 * This module keeps DOM work out; it only calls injected callbacks
 * (e.g. `openDiscardOverlay`, `flashPlayerAura`) when necessary.
 */

export function applyCardEffectsSystem({
  played,
  state,
  targetIndex,
  // combat helpers
  resolveMultiHitDamage,
  resolveStrikeLikeDamage,
  damageEnemy,
  runMultiHitAttackEffects,
  flashPlayerAura,
  playEnemyHitFeedback,
  // apple borer helpers
  isAppleBorerEncounter,
  getAppleBorerTargetIndex,
  // constants / rules
  DEFEND_BASE_BLOCK,
  // draw/skill interactions
  drawCards,
  openDiscardOverlay,
  shouldAutoExhaustOnDiscard,
  losePlayerHp,
  // visuals/logging
  log,
}) {
  const pickRandomAliveAppleBorerTarget = () => {
    const alive = [];
    for (let i = 0; i < 2; i += 1) {
      if ((state.appleBorerUnitsHp[i] ?? 0) > 0) alive.push(i);
    }
    if (!alive.length) return null;
    return alive[Math.floor(Math.random() * alive.length)];
  };

  const getTargetEnemyHp = (preferredTargetIndex) => {
    if (!isAppleBorerEncounter()) return state.enemyHp;
    const idx = getAppleBorerTargetIndex(preferredTargetIndex);
    if (idx !== null) return state.appleBorerUnitsHp[idx];
    const fallback = pickRandomAliveAppleBorerTarget();
    return fallback === null ? 0 : state.appleBorerUnitsHp[fallback];
  };

  const applyChampionAttackRampIfNeeded = () => {
    if (!state.championStrengthDoublingActive) return;
    state.tempAttackStrengthMultiplier = Math.max(1, Number(state.tempAttackStrengthMultiplier ?? 1)) + 1;
    log(`效果：冠军之力触发，攻击力量倍率提升至 x${state.tempAttackStrengthMultiplier}。`);
  };

  if (played.kind === 'attack' && state.championStrengthDoublingActive && played.templateId !== 'championMight') {
    applyChampionAttackRampIfNeeded();
  }

  if (played.selfHpLoss && played.selfHpLoss > 0) {
    const lost = typeof losePlayerHp === 'function' ? losePlayerHp(played.selfHpLoss) : 0;
    log(`效果：失去 ${lost || played.selfHpLoss} 点生命。`);
  }

  if (played.templateId === 'decisiveBattle') {
    state.decisiveBattleActive = true;
    flashPlayerAura('power');
    log('能力「决战」：本场战斗中打击造成双倍伤害；此后只能打出攻击牌。');
  } else if (played.templateId === 'crescendo') {
    const sg = played.strengthGain ?? 0;
    const fg = played.fortitudeGain ?? 0;
    state.strength += sg;
    state.fortitude += fg;
    flashPlayerAura('power');
    log(`能力「渐强」：力量 +${sg}，坚固 +${fg}（本场战斗持续）。`);
  } else if (played.templateId === 'jealousy') {
    const targetHp = getTargetEnemyHp(targetIndex);
    const high = played.jealousyHighGain ?? 3;
    const low = played.jealousyLowGain ?? 1;
    const gain = state.playerHp < targetHp ? high : low;
    state.strength += gain;
    flashPlayerAura('power');
    log(`效果：妒忌判定（我方 ${state.playerHp} / 目标 ${targetHp}），获得 ${gain} 点力量。`);
  } else if (played.templateId === 'championMight') {
    const shouldDoubleBefore = !!played.championDoubleBeforeDamage;
    if (shouldDoubleBefore) {
      state.tempAttackStrengthMultiplier = Math.max(1, Number(state.tempAttackStrengthMultiplier ?? 1)) + 1;
      log(`效果：冠军之力先触发，攻击力量倍率提升至 x${state.tempAttackStrengthMultiplier}。`);
    }
    const r = resolveMultiHitDamage(played);
    if (r) {
      runMultiHitAttackEffects(r.count);
      log(`效果：冠军之力造成 ${r.count} 次 ${r.perHit} 点伤害。`);
      if (isAppleBorerEncounter()) {
        for (let i = 0; i < r.count; i += 1) {
          const target = pickRandomAliveAppleBorerTarget();
          if (target === null) break;
          damageEnemy(r.perHit, { targetIndex: target });
        }
      } else {
        damageEnemy(r.total, { targetIndex });
      }
    }
    if (!shouldDoubleBefore) {
      state.tempAttackStrengthMultiplier = Math.max(1, Number(state.tempAttackStrengthMultiplier ?? 1)) + 1;
      log(`效果：冠军之力触发，攻击力量倍率提升至 x${state.tempAttackStrengthMultiplier}。`);
    }
    state.championStrengthDoublingActive = !!played.championStrengthDoubleThisTurn;
  } else if (played.kind === 'attack' && played.multiHit) {
    const r = resolveMultiHitDamage(played);
    if (r) {
      runMultiHitAttackEffects(r.count);
      log(`效果：连击 ${r.count} 次，每次 ${r.perHit} 点（每段 ${r.basePer}+力量结算），合计 ${r.total} 点。`);
      if (played.randomEnemyPerHit && isAppleBorerEncounter()) {
        for (let i = 0; i < r.count; i += 1) {
          const target = pickRandomAliveAppleBorerTarget();
          if (target === null) break;
          damageEnemy(r.perHit, { targetIndex: target });
        }
      } else {
        damageEnemy(r.total, { targetIndex });
      }
    }
  } else if (played.kind === 'attack') {
    const { dmg, isStrike } = resolveStrikeLikeDamage(played);
    flashPlayerAura('attack');
    playEnemyHitFeedback();
    log(`效果：造成 ${dmg} 点伤害${isStrike && state.decisiveBattleActive ? '（决战：打击双倍）' : ''}。`);
    damageEnemy(dmg, { ignoreEnemyVulnerable: !!played.ignoreTargetVulnerable, targetIndex });

    if (played.vulnerable && played.vulnerable > 0) {
      if (isAppleBorerEncounter()) {
        const t = getAppleBorerTargetIndex(targetIndex);
        if (t !== null) {
          state.appleBorerUnitsVulnerableTurns[t] += played.vulnerable;
          log(`效果：蛀虫 ${t + 1} 获得 ${played.vulnerable} 层易伤。`);
        }
      } else {
        state.enemyVulnerableTurns += played.vulnerable;
        log(`效果：敌人获得 ${played.vulnerable} 层易伤。`);
      }
    }
  } else if (played.kind === 'defend') {
    const baseBlock = played.block ?? DEFEND_BASE_BLOCK;
    flashPlayerAura('defend');
    if (state.blockGainLockedThisTurn) {
      log('效果：本回合已被限制，无法再获得格挡。');
    } else {
      const blockVal = baseBlock + state.fortitude;
      state.playerBlock += blockVal;
      log(`效果：获得 ${blockVal} 点格挡（基础 ${baseBlock}+坚固 ${state.fortitude}），当前格挡 ${state.playerBlock}。`);
    }
  } else if (played.kind === 'skill') {
    if (played.draw) {
      const extra = drawCards(played.draw);
      log(`效果：抽 ${played.draw} 张牌（实际抽到 ${extra} 张）。`);
    }
    if (played.discard) {
      openDiscardOverlay(played.discard);
    }
  }

  if (played.templateId !== 'crescendo' && (played.strengthGain || played.fortitudeGain)) {
    const sg = Number(played.strengthGain ?? 0);
    const fg = Number(played.fortitudeGain ?? 0);
    if (sg > 0) state.strength += sg;
    if (fg > 0) state.fortitude += fg;
    if (sg > 0 || fg > 0) log(`效果：获得 ${sg} 点力量、${fg} 点坚固。`);
  }

  if (played.gainMaxHp && Number(played.gainMaxHp) > 0) {
    const inc = Number(played.gainMaxHp);
    state.playerMaxHp += inc;
    state.playerHp += inc;
    log(`效果：最大生命 +${inc}，并回复同等生命。`);
  }

  if (played.gainEnergy && played.gainEnergy > 0) {
    state.energy += played.gainEnergy;
    log(`效果：获得 ${played.gainEnergy} 点能量。`);
  }

  if (played.lockBlockGainThisTurn) {
    state.blockGainLockedThisTurn = true;
    log('效果：本回合不能再获得格挡。');
  }

  // Card lifecycle: power -> removed, exhaust -> exhaust pile, otherwise discard.
  if (played.kind === 'power') {
    log(`「${played.name}」作为能力牌，打出后移出本场战斗。`);
  } else if (played.exhaust || (typeof shouldAutoExhaustOnDiscard === 'function' && shouldAutoExhaustOnDiscard(played))) {
    state.exhaustPile.push(played);
    log(`「${played.name}」触发消耗，移入消耗牌堆。`);
  } else {
    state.discardPile.push(played);
    log(`「${played.name}」进入弃牌堆。`);
  }

  return true;
}


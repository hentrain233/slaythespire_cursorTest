/**
 * Battle setup helpers (state initialization).
 * Keeps DOM and overlay control in game.js; only mutates state here.
 */

export function initializeBattleStateSystem({
  state,
  enemyId,
  def,
  resetPlayerHp,
  DEBUG_ENERGY,
  INITIAL_ENERGY_MAX,
  PLAYER_MAX_HP,
  shuffleFn,
  instantiateRunDeckCard,
  resetAppleBorerState,
  applyBattleStartRelics,
  treatAppleBorerAsPair,
  moltingGuardOnStart,
}) {
  state.activeEnemyId = enemyId;

  const instances = state.runDeck.map((card) => instantiateRunDeckCard(card));
  state.hand = [];
  state.discardPile = [];
  state.exhaustPile = [];
  state.drawPile = shuffleFn(instances);
  state.turn = 1;

  const tempEnergy = state.tempEnergyBonusBattlesLeft > 0 ? state.tempEnergyBonusValue : 0;
  state.energyMax = state.debugMode ? DEBUG_ENERGY : INITIAL_ENERGY_MAX + state.runEnergyBonus + tempEnergy;
  state.decisiveBattleActive = false;
  state.strength = state.runBattleStrengthBonus;
  state.tempAttackStrengthMultiplier = 1;
  state.playedAttackThisTurn = false;
  state.playedCardsThisTurn = 0;
  state.championStrengthDoublingActive = false;
  state.fortitude = 0;
  state.phase = 'playing';

  if (resetPlayerHp) {
    state.playerMaxHp = PLAYER_MAX_HP;
    state.playerHp = PLAYER_MAX_HP;
  }

  state.playerWeakTurns = 0;
  state.playerVulnerableTurns = 0;
  state.enemyWeakTurns = 0;
  state.enemyVulnerableTurns = 0;

  state.enemyMaxHp = def.maxHp;
  state.enemyHp = def.maxHp;

  if (enemyId === 'appleBorerPair' && treatAppleBorerAsPair) {
    resetAppleBorerState(true);
    state.enemyMaxHp = 60;
    state.enemyHp = 60;
  } else {
    resetAppleBorerState(false);
  }

  state.moltingSnakeGuardNextDamage = !!moltingGuardOnStart;
  state.moltingSnakeMolted = false;
  state.moltingSnakePostMoltingStep = 0;
  state.moltingSnakeRewardClaimed = false;

  state.enemyCycleStep = 0;
  state.enemyStrength = 0;
  state.enemyFortitude = 0;
  state.enemyBlock = 0;
  state.playerBlock = 0;
  state.blockGainLockedThisTurn = false;
  state.awaitingHandDiscard = false;

  if (enemyId === 'diablo') {
    state.diabloSleepRemaining = Number(def?.behavior?.sleepTurns ?? 3);
    state.diabloAwake = false;
    state.diabloCycleStep = 0;
    state.diabloSleepHpDamageTotal = 0;
    state.diabloPostWakeStun = false;
  } else {
    state.diabloSleepRemaining = 0;
    state.diabloAwake = false;
    state.diabloCycleStep = 0;
    state.diabloSleepHpDamageTotal = 0;
    state.diabloPostWakeStun = false;
  }

  applyBattleStartRelics();
}


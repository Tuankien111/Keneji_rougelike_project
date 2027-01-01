import { fighterHint, fighterDashReady } from './modules/fighter';
import { castHint } from './modules/casting';
import { ultiCooldownHint, ultiHint } from './modules/ulti';
import { coveredWidth, misplacedToolbar } from './ui/phone-viewport';
import { createSkillPad } from './ui/skill-pad';
import { forms } from './game/elements';
import type { Form } from './game/elements';
import { mountTesting, mountWatch } from './ui/demo';
import { capacity as wingCapacity, chargeSize, gustReady, readyFeathers, windDashReady } from './modules/wind';
import { Color, PCFShadowMap, Scene, WebGLRenderer } from 'three';
import { getCombatHealth } from './game/combat';
import { pixelArt, pixelCamera } from './view/art-mode';
import { createPixelRenderer } from './view/pixel-renderer';
import { buildPixelRim } from './view/pixel-rim';
import { arenaConfig, districtConfig, cameraControls, defaultCamera, phoneCamera, simulationConfig } from './game/config';
import type { CameraSettings } from './game/config';
import type { GameEntity, GroundPoint } from './game/contracts';
import { mountStageGestures, nearestTarget } from './modules/touch-input';
import { getObstacles } from './game/obstacles';
import { createRun } from './game/run';
import { shooterMaxHp } from './game/shooter';
import type { Shooter } from './game/shooter';
import { createSimulation, startFrameLoop } from './game/simulation';
import { getSpecialAim, specialConfig } from './game/special';
import type { SpecialAimStatus } from './game/special';
import { createArena, parseArenaWave } from './modules/arena';
import { attacksModule, canStartDashStrike } from './modules/attacks';
import { chargerEncounter, chargerEncounterObstacles, getCharger } from './modules/charger';
import type { ChargerEntity } from './modules/charger';
import { hammerModule } from './modules/hammer';
import { canUsePrimary, dashRechargeTicks, getPlayer, isSpecialFlying, playerModule } from './modules/player';
import type { PlayerEntity } from './modules/player';
import { createSparring } from './modules/sparring';
import { mountPracticeBots } from './ui/practice-bots';
import { clearTestRoom, createRunCombat, createTraining, roomResources } from './modules/run-combat';
import { getShooter, hasShooterProjectiles, shooterEncounter, shooterEncounterObstacles } from './modules/shooter-encounter';
import { createSpecialModule } from './modules/special';
import { mountBossBar } from './ui/boss';
import { acceptsInput, isTouchDevice } from './ui/page-focus';
import { mountRunActions } from './ui/run-actions';
import { mountRunHud, runOverlay, runStatusText } from './ui/run';
import { buildAimIndicator, buildArena } from './view/arena';
import { createArenaCamera } from './view/camera';
import { createCombatHud } from './view/combat-hud';
import { createPlayerHud } from './view/player-hud';
import { buildDistrict } from './view/district';
import { createEntityViews } from './view/entities';
import { combatMotion, createCombatImpacts, playerHurt } from './view/impact';
import { createRunGates } from './view/run-gates';
import { hasVarkha } from './game/floor-zero';
import { buildVarkhaArena } from './view/varkha-arena';

const canvas = document.querySelector<HTMLCanvasElement>('#arena')!;
const viewport = document.querySelector<HTMLElement>('#viewport')!;
const status = document.querySelector<HTMLElement>('#status')!;
const overlay = document.querySelector<HTMLElement>('#pause-overlay')!;
const overlayTitle = document.querySelector<HTMLElement>('#overlay-title')!;
const overlayDetail = document.querySelector<HTMLElement>('#overlay-detail')!;
const resume = document.querySelector<HTMLButtonElement>('#resume')!;
const fieldPause = document.querySelector<HTMLButtonElement>('#field-pause')!;
const fieldReplay = document.querySelector<HTMLButtonElement>('#field-replay')!;
const pause = document.querySelector<HTMLButtonElement>('#pause')!;
const reset = document.querySelector<HTMLButtonElement>('#reset')!;
const pauseLabel = document.querySelector<HTMLElement>('#pause-label')!;
const cameraReset = document.querySelector<HTMLButtonElement>('#camera-reset')!;
const sliders = document.querySelector<HTMLElement>('#camera-sliders')!;
const aimReadout = document.querySelector<HTMLOutputElement>('#aim-readout')!;
const dashReadout = document.querySelector<HTMLOutputElement>('#dash-readout')!;
const dashSlots = document.querySelector<HTMLElement>('#dash-slots')!;
const strikeReadout = document.querySelector<HTMLOutputElement>('#strike-readout')!;
const energyReadout = document.querySelector<HTMLOutputElement>('#energy-readout')!;
const energyBar = document.querySelector<HTMLProgressElement>('#energy-bar')!;
const groundSize = document.querySelector<HTMLElement>('#ground-size')!;
const chargerReadout = document.querySelector<HTMLOutputElement>('#charger-readout')!;
const shooterReadout = document.querySelector<HTMLOutputElement>('#shooter-readout')!;
const arenaReadout = document.querySelector<HTMLOutputElement>('#arena-readout')!;
const arenaTip = document.querySelector<HTMLElement>('#arena-tip-text')!;
const replayWave = document.querySelector<HTMLButtonElement>('#replay-wave')!;
const restartRoom = document.querySelector<HTMLButtonElement>('#restart-room')!;
const query = new URLSearchParams(window.location.search);
const requestedMode = query.get('encounter');
const encounterName = requestedMode === 'run2b' || requestedMode === 'boss' ? 'run3a' : requestedMode;
const isChargerEncounter = encounterName === 'charger';
const isShooterEncounter = encounterName === 'shooter';
const isArena = encounterName === 'arena';
const expanded = encounterName === 'run4c' || encounterName === 'run4b' || encounterName === 'run4a';
const isJourney = expanded || encounterName === 'run3a';
const isTraining = !isJourney && !isArena && !isChargerEncounter && !isShooterEncounter && encounterName !== 'run';
const trainingName = 'Phòng tập';
const useWatch = isJourney || isTraining;
const isRun = encounterName === 'run' || useWatch;
const chargerPhases = {
  idle: 'Chưa phát hiện', approach: 'Áp sát', windup: 'Đang lấy đà', locked: 'Đã khóa hướng',
  charging: 'Đang húc', recovering: 'Hồi thế', stunned: 'Bị choáng', defeated: 'Đã hạ gục',
};
const shooterPhases = {
  ready: 'Dò vị trí', aiming: 'Đang ngắm', locked: 'Đã khóa hướng', volley: 'Đang bắn loạt ba viên',
  recovery: 'Hồi thế',
};

if (isTraining) {
  document.querySelector<HTMLElement>('#reset-label')!.textContent = 'Đổi hệ';
  document.querySelector<HTMLElement>('#warning-heading')!.textContent = 'Cảnh báo';
  document.querySelector<HTMLElement>('.stage')!.dataset.mode = 'run';
} else if (isChargerEncounter) {
  document.title = 'Keneji · Húc Giáp';
  document.querySelector<HTMLElement>('#arena-mode')!.textContent = 'Húc Giáp · Trận thử 1B';
  document.querySelector<HTMLElement>('#training-tip')!.hidden = true;
  document.querySelector<HTMLElement>('#charger-tip')!.hidden = false;
} else if (isArena) {
  document.title = 'Keneji · Võ đài 1B';
  document.querySelector<HTMLElement>('#arena-mode')!.textContent = 'Võ đài 1B · Ba đợt';
  document.querySelector<HTMLElement>('.stage')!.setAttribute('aria-label', 'Võ đài 1B 3D');
  document.querySelector<HTMLElement>('#training-tip')!.hidden = true;
  document.querySelector<HTMLElement>('#arena-tip')!.hidden = false;
} else if (isShooterEncounter) {
  document.title = 'Keneji · Gai Nhãn';
  document.querySelector<HTMLElement>('#arena-mode')!.textContent = 'Gai Nhãn · Trận thử 1B';
  document.querySelector<HTMLElement>('.stage')!.setAttribute('aria-label', 'Trận thử Gai Nhãn 3D');
  document.querySelector<HTMLElement>('#training-tip')!.hidden = true;
  document.querySelector<HTMLElement>('#shooter-tip')!.hidden = false;
}

groundSize.textContent = `Mặt sân ${arenaConfig.halfWidth * 2} × ${arenaConfig.halfDepth * 2} m`;
energyBar.max = specialConfig.maxEnergy;

const modeLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-mode]')];
const artLink = document.querySelector<HTMLAnchorElement>('#compare-art')!;
const alt = new URL(location.href);
alt.searchParams.set('art', pixelArt ? 'classic' : 'pixel');
artLink.href = alt.href;
artLink.textContent = pixelArt ? 'Xem 3D gốc ↗' : 'Xem Pixel ↗';
document.documentElement.dataset.art = pixelArt ? 'pixel' : 'classic';
if (!pixelArt) {
  for (const a of document.querySelectorAll<HTMLAnchorElement>('a[data-mode]')) {
    const path = new URL(a.href);
    path.searchParams.set('art', 'classic');
    a.href = path.href;
  }
}
const currentMode = modeLinks.find((link) => link.dataset.mode === (isTraining ? 'training' : isJourney ? 'run4c' : encounterName));
currentMode?.setAttribute('aria-current', 'page');

const strikeNames = { 1: '1 · Quét ngang', 2: '2 · Quét ngược', 3: '3 · Bổ thẳng', 'dash-strike': 'Dash Strike · Đập choáng' };
const specialPrompts: Record<SpecialAimStatus, string> = {
  'no-energy': `Cần ${specialConfig.cost} năng lượng để lao`,
  'no-aim': 'Rê chuột lên sân để chọn điểm đáp',
  blocked: 'Vật cản chặn đường lao · Đổi hướng',
  ready: 'Thả trái để lao',
};
const hammerHints = { outbound: 'Búa đang bay đi', grounded: 'Trái lao tới nhặt · Phải thu búa', returning: 'Búa đang bay về' };
const runIdleHammerHints = {
  intro: 'Búa trong tay',
  choice: 'Chọn cổng để tiếp tục',
  rest: 'Đã nạp đầy năng lượng',
  victory: 'Lượt đã kết thúc',
  defeat: 'Lượt đã kết thúc',
};
const dashBars: Array<{ slot: HTMLDivElement; value: HTMLOutputElement; bar: HTMLProgressElement }> = [];

function seconds(ticks: number) {
  const tenths = Math.ceil(ticks * simulationConfig.stepSeconds * 10);
  return `${(tenths / 10).toFixed(1).replace('.', ',')} s`;
}

function setOutput(output: HTMLOutputElement, value: string) {
  if (output.value !== value) output.value = value;
}

function describeEnemy(enemy: GameEntity, now: number) {
  const health = getCombatHealth(enemy);
  const hp = `${Math.ceil(health?.hp ?? 0)}/${health?.maxHp ?? 0} HP`;
  if (enemy.kind === 'charger') return `Húc Giáp ${hp} · ${chargerPhases[(enemy as ChargerEntity).phase.kind]}`;
  if (!health || health.hp === 0) return `Gai Nhãn ${hp} · Đã hạ gục`;
  const shooter = enemy as Shooter;
  const stunned = now < shooter.stunUntil && shooter.phase !== 'volley';
  return `Gai Nhãn ${hp} · ${stunned ? 'Bị choáng' : shooterPhases[shooter.phase]}`;
}

function updateDashHud(player: PlayerEntity, tick: number) {
  const { dash } = player;
  while (dashBars.length > dash.readyTicks.length) dashBars.pop()?.slot.remove();
  while (dashBars.length < dash.readyTicks.length) {
    const slot = document.createElement('div');
    slot.className = 'dash-slot';
    const label = document.createElement('span');
    label.textContent = `Lượt ${dashBars.length + 1}`;
    const value = document.createElement('output');
    value.setAttribute('aria-live', 'off');
    const bar = document.createElement('progress');
    bar.setAttribute('aria-label', label.textContent);
    bar.max = dashRechargeTicks;
    slot.append(label, value, bar);
    dashSlots.append(slot);
    dashBars.push({ slot, value, bar });
  }

  let ready = 0;
  for (const [index, readyTick] of dash.readyTicks.entries()) {
    const remaining = Math.max(0, readyTick - tick);
    const { slot, value, bar } = dashBars[index];
    if (!remaining) ready += 1;
    slot.toggleAttribute('data-ready', remaining === 0);
    if (bar.value !== dashRechargeTicks - remaining) bar.value = dashRechargeTicks - remaining;
    setOutput(value, remaining ? seconds(remaining) : 'Sẵn sàng');
  }

  const interval = dash.lastStartTick + dash.intervalTicks - tick;
  const availability = dash.blocked ? ' · Khóa khi bổ' : interval > 0 ? ` · Chờ ${seconds(interval)}` : '';
  setOutput(dashReadout, `${ready}/${dash.readyTicks.length}${availability}`);
}

function initializeArena() {
  const run = isRun ? createRun(expanded ? '4c' : useWatch ? '3a' : '2a') : undefined;
  const runHud = run && !isTraining ? mountRunHud(viewport.closest<HTMLElement>('.stage')!, isJourney, expanded) : undefined;
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: !pixelArt });
  } catch (error) {
    console.error('Không thể khởi tạo WebGL 2.', error);
    status.textContent = 'Sân không khả dụng';
    status.dataset.state = 'paused';
    overlay.hidden = false;
    overlayTitle.textContent = 'Không thể mở sân 3D';
    overlayDetail.textContent = 'Hãy mở trang bằng trình duyệt hỗ trợ WebGL 2.';
    resume.hidden = true;
    pause.disabled = reset.disabled = cameraReset.disabled = true;
    return;
  }

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setPixelRatio(pixelArt ? 1 : Math.min(window.devicePixelRatio || 1, 1.75));
  const pixels = pixelArt ? createPixelRenderer(renderer) : undefined;
  const display = pixels ?? renderer;
  const resolution = document.querySelector<HTMLSelectElement>('#pixel-resolution')!;

  const scene = new Scene();
  scene.background = new Color(0x10181a);
  buildArena(scene, isJourney);
  const rim = pixelArt ? buildPixelRim(scene, isJourney ? districtConfig : arenaConfig) : undefined;
  const district = isJourney ? buildDistrict(scene) : undefined;
  const aimMarker = buildAimIndicator();
  scene.add(aimMarker);
  const arenaCamera = createArenaCamera(canvas);
  const impact = createCombatImpacts(() => combatMotion?.matches ?? false);
  const combatPanel = document.querySelector<HTMLElement>('.combat-hud')!;
  const combatHud = createCombatHud(combatPanel);
  const playerHud = createPlayerHud(document.querySelector<HTMLCanvasElement>('#player-hud')!);
  scene.add(impact.root);
  const arena = isArena ? createArena(parseArenaWave(query.get('wave'))) : undefined;
  const practice = isTraining ? createSparring() : undefined;
  const training = run && practice ? createTraining(run.status, practice) : undefined;
  const runCombat = run && !isTraining ? createRunCombat(run.status) : undefined;
  const runGates = run && !isTraining ? createRunGates({
    viewport, randomized: isJourney,
    onChoose(reward, choiceId, index) {
      const chosen = isJourney ? run.chooseGate(index, choiceId) : run.choose(reward, choiceId);
      if (chosen) loadRunRoom();
    },
  }) : undefined;
  const bossHud = isJourney ? mountBossBar(viewport) : undefined;
  if (isJourney) bossHud!.element.hidden = true;
  let bossRim: ReturnType<typeof buildPixelRim> | undefined;
  let finalArena: { scene: Scene; arena: ReturnType<typeof buildVarkhaArena> } | undefined;
  if (runGates) scene.add(runGates.root);
  const modules = training ?? runCombat?.modules ?? (arena ? [playerModule, arena.modules.obstacles, attacksModule, hammerModule, createSpecialModule(),
        arena.modules.chargers, arena.modules.shooters, arena.modules.waves]
    : isChargerEncounter
      ? [playerModule, chargerEncounterObstacles, attacksModule, hammerModule, createSpecialModule(), chargerEncounter]
      : [playerModule, shooterEncounterObstacles, attacksModule, hammerModule, createSpecialModule(), shooterEncounter]);
  const entityViews = createEntityViews(Object.assign({}, ...modules.map(({ views }) => views)));
  scene.add(entityViews.root);

  const canPlay = () => acceptsInput(document);
  const simulation = createSimulation([impact.observer, ...modules.flatMap(({ simulation }) => simulation ?? [])],
    true);
  simulation.reset();
  const { state } = simulation;
  const stagePanel = viewport.closest<HTMLElement>('.stage')!;
  const bots = practice && mountPracticeBots(viewport, {
    pause() {
      parkRunCombat();
      syncPad();
    },
    resume() {
      if (canPlay()) startPlay();
      else refreshPause();
    },
    add: practice.add,
    clear() {
      practice.clear();
      impact.clear(getPlayer(state));
      needsRender = true;
    },
  });
  const watch = useWatch && run ? mountWatch(viewport, form => {
    if (!run.transform(form)) return;
    if (isTraining) run.begin();
    loadRunRoom();
    if (isTraining) startPlay();
  }, isTraining && trainingName, expanded, {
    current: isTraining ? 'training' : 'floor',
    available: () => touchLayout || root.hasAttribute('data-beta'),
    leave(mode, form) {
      const next = new URL(location.href);
      next.searchParams.set('encounter', mode === 'training' ? 'training' : 'run4c');
      next.searchParams.set('form', form);
      location.assign(next.href);
    },
  }) : undefined;
  const testing = useWatch && run ? mountTesting((key, value) => {
    const player = getPlayer(state);
    const health = getCombatHealth(player);
    if (!player || !health) return;
    const snapshot = run.edit(key, value, health.hp);
    if (!snapshot?.hero) return;
    if (player.armor !== undefined && player.hero) {
      player.armor = Math.max(0, player.armor + snapshot.hero.armor - player.hero.armor);
    }
    player.hero = snapshot.hero;
    health.hp = snapshot.hp;
    health.maxHp = snapshot.maxHp;
    const mana = snapshot.hero.mana;
    player.energy = Math.max(0, Math.min(mana, player.energy + mana - player.maxEnergy));
    player.maxEnergy = mana;
    needsRender = true;
    if (state.paused) refreshPause();
    render();
  }, isTraining ? undefined : () => {
    if (run.status().phase === 'fighting') {
      clearTestRoom(state, simulation.dispatch);
      canvas.focus({ preventScroll: true });
    }
  }, expanded ? room => {
    const player = getPlayer(state);
    if (player && run.jumpToRoom(room, getCombatHealth(player)?.hp, roomResources(state))) loadRunRoom();
  } : undefined) : undefined;
  const initialCamera = pixelArt ? pixelCamera : defaultCamera;
  const settings = { ...initialCamera };
  arenaCamera.configure(settings);
  let pointer: { x: number; y: number } | null = null;
  const pad = document.querySelector<HTMLElement>('#touch-pad')!;
  const skillPad = createSkillPad(pad);
  const coarse = matchMedia('(pointer: coarse)');
  const landscape = matchMedia('(orientation: landscape)');
  const visual = window.visualViewport;
  const root = document.documentElement;
  const beta = root.hasAttribute('data-beta');
  let touchLayout = false;
  let landscapeLayout = false;
  let visualBounds = '';
  let toolbarStrip = 0;
  let touchPoint: GroundPoint | null = null;
  let aimAtSpawn = true;
  let needsRender = true;
  let cameraTime = performance.now();
  let encounterResult: string | null = null;

  function refreshAim() {
    const auto = !pad.hidden && !pointer;
    const nextAim = auto ? touchPoint ?? nearestTarget(state, getPlayer(state))
      : pointer ? arenaCamera.projectPointer(pointer.x, pointer.y) : null;
    simulation.setAim(!auto && aimAtSpawn ? arenaConfig.spawn : nextAim);
    const aim = state.aim;
    const aiming = (auto || pointer !== null) && aim !== null;
    viewport.toggleAttribute('data-aiming', aiming);
    setOutput(aimReadout, aim ? `X ${aim.x.toFixed(1)} · Z ${aim.z.toFixed(1)}` : '—');
    aimMarker.visible = aiming;
    if (aiming) aimMarker.position.set(aim.x, 0, aim.z);
    needsRender = true;
  }

  // Gate cards and end screens need the whole arena, so only combat gets the close view.
  function updatePhoneCamera() {
    const now = performance.now();
    const elapsed = Math.min((now - cameraTime) / 1000, 0.1);
    cameraTime = now;
    const player = getPlayer(state);
    const close = touchLayout && player && (!run || run.status().phase === 'fighting');
    const snap = state.paused || combatMotion?.matches;
    arenaCamera.follow(close ? player.position : null, landscapeLayout ? 0 : phoneCamera.portraitInset,
      snap ? 1 : 1 - Math.exp(-elapsed / phoneCamera.easeSeconds));
  }

  function resize() {
    const { width, height, bottom } = viewport.getBoundingClientRect();
    if (width < 1 || height < 1) return;
    // Browsers may ignore taps below the height they report, so controls stay above that line.
    const untappable = landscapeLayout && toolbarStrip ? Math.max(0, bottom - visual!.height) : 0;
    viewport.style.setProperty('--untappable', `${untappable}px`);
    renderer.setSize(width, height, false);
    pixels?.resize(width, height, Number(resolution.value));
    arenaCamera.resize(width, height);
    playerHud.setCompact(height < 600 || width < 640);
    refreshAim();
    const selection = viewport.querySelector<HTMLElement>('.attune');
    if (landscapeLayout && selection) {
      // Safari can keep painting the layer at its previous height. Dropping its box makes a new layer.
      selection.style.display = 'none';
      void selection.offsetHeight;
      selection.style.display = '';
    }
  }

  function render() {
    // iPhone browsers can move their toolbars or finish rotating without a resize event.
    syncVisualViewport();
    if (watch?.active) {
      watch.draw(display);
      return;
    }
    // Gate highlights and animation still need frames while combat is frozen.
    if (state.paused && !needsRender && run?.status().phase !== 'choice') return;
    if (!pad.hidden && !pointer) refreshAim();
    const player = getPlayer(state);
    let activeScene = scene;
    if (run && runCombat) {
      const result = runCombat.result();
      if (result !== 'fighting' && run.status().phase === 'fighting') {
        parkRunCombat();
        simulation.discardPending();
        run.finish(result, getCombatHealth(player)!.hp, runCombat.stats(), expanded ? roomResources(state) : undefined);
        if (run.status().phase === 'rest') {
          loadRunRoom();
          return;
        }
        refreshPause(true);
      }
      const snapshot = run.status();
      testing?.(snapshot, state.paused);
      runHud?.update(snapshot, runCombat.remaining(), state.tick, runCombat.waveInfo());
      const varkha = hasVarkha(snapshot);
      if (bossHud) {
        const summit = snapshot.floorZero && snapshot.room === 14 && snapshot.phase !== 'victory';
        bossHud.element.hidden = !(varkha || summit) || snapshot.phase === 'choice';
        if (summit) bossHud.update(state);
      }
      if (varkha) {
        if (!finalArena) {
          const stage = new Scene();
          finalArena = { scene: stage, arena: buildVarkhaArena(stage, query.get('bong') === 'nhe' ? 1024 : 2048, expanded) };
          if (pixelArt) bossRim = buildPixelRim(stage, arenaConfig);
          stage.add(runCombat.boss.telegraphs);
        }
        activeScene = finalArena.scene;
        runCombat.boss.sync(state);
        bossHud?.update(state);
      }
    } else if (arena) {
      const { wave, waveCount, phase, spec, enemies } = arena.status();
      const parts = [`Đợt ${wave}/${waveCount}`];
      for (const enemy of enemies) parts.push(describeEnemy(enemy, state.timeSeconds));
      setOutput(arenaReadout, parts.join(' · '));
      if (arenaTip.textContent !== spec.tip) arenaTip.textContent = spec.tip;
      if (!state.paused && phase !== 'fighting') {
        simulation.setPaused(true);
        loop.resetClock();
        refreshPause(true);
      }
    } else if (isChargerEncounter) {
      const charger = getCharger(state);
      const playerHealth = getCombatHealth(player);
      const chargerHealth = getCombatHealth(charger);
      if (charger && playerHealth && chargerHealth) {
        setOutput(chargerReadout, `Húc Giáp ${Math.ceil(chargerHealth.hp)}/${chargerHealth.maxHp} HP · ${chargerPhases[charger.phase.kind]}`);
        if (!encounterResult && (playerHealth.hp === 0 || chargerHealth.hp === 0)) {
          encounterResult = playerHealth.hp === 0 ? 'Keneji đã gục' : 'Đã hạ Húc Giáp';
          simulation.setPaused(true);
          refreshPause();
        }
      }
    } else if (isShooterEncounter) {
      const shooter = getShooter(state);
      const playerHealth = getCombatHealth(player);
      // A defeated Gai Nhãn leaves the field, so a missing entity reads as 0 HP.
      const shooterHealth = getCombatHealth(shooter) ?? { hp: 0, maxHp: shooterMaxHp };
      if (playerHealth) {
        let phase = 'Đã hạ gục';
        if (shooter) phase = state.timeSeconds < shooter.stunUntil && shooter.phase !== 'volley'
          ? 'Bị choáng' : shooterPhases[shooter.phase];
        setOutput(shooterReadout, `Gai Nhãn ${Math.ceil(shooterHealth.hp)}/${shooterHealth.maxHp} HP · ${phase}`);
        // Let shots already fired finish their flight before declaring a win.
        const won = shooterHealth.hp === 0 && !hasShooterProjectiles(state);
        if (!encounterResult && (playerHealth.hp === 0 || won)) {
          encounterResult = playerHealth.hp === 0 ? 'Keneji đã gục' : 'Đã hạ Gai Nhãn';
          simulation.setPaused(true);
          refreshPause();
        }
      }
    }
    if (player) {
      combatHud.update(player, state);
      combatPanel.toggleAttribute('data-portrait', !!player.hero);
      playerHud.update(player, !!playerHurt(player, state.timeSeconds));
      updateDashHud(player, state.tick);
      if (!pad.hidden) skillPad.update(player, state);
      const energy = player.wing ? readyFeathers(player.wing) : player.armor ?? player.energy;
      const capacity = player.wing ? wingCapacity : player.armor !== undefined ? player.hero!.armor : player.maxEnergy;
      if (energyBar.max !== (capacity || 1)) energyBar.max = capacity || 1;
      setOutput(energyReadout, `${Math.ceil(energy)}/${capacity}`);
      if (energyBar.value !== energy) energyBar.value = energy;
      const inputTick = state.tick + 1;
      const hasPress = player.primaryPressedTick !== null;
      const dashWindow = player.wing ? windDashReady(player, inputTick) : player.fighter
        ? fighterDashReady(player, inputTick)
        : canStartDashStrike(state, player, inputTick);
      const strikeReady = !state.paused && !hasPress && dashWindow;
      const hammerState = player.hammerState;
      const melee = player.melee;
      let strikeLabel = 'Chạm trái để đánh';
      if (state.paused) {
        const phase = run?.status().phase;
        strikeLabel = phase && phase !== 'fighting' ? runIdleHammerHints[phase] : 'Tạm dừng';
      } else if (isSpecialFlying(player, state.tick)) strikeLabel = player.specialFlight?.pickup ? 'Đang lao tới búa' : 'Đang lao theo búa';
      else if (hammerState === 'grounded' && !player.hero) strikeLabel = 'Bấm phải để thu búa';
      else if (hammerState !== 'held') strikeLabel = hammerHints[hammerState];
      else if (state.tick < player.staggerUntilTick) strikeLabel = state.tick < (player.stunnedUntilTick ?? 0) ? 'Đang choáng' : 'Khựng vì đòn nặng';
      else if (!canUsePrimary(player, inputTick)) strikeLabel = 'Đang lướt';
      else if (strikeReady) strikeLabel = 'Chạm trái để đập';
      else if (melee) strikeLabel = strikeNames[melee.kind];
      else if (player.primaryHeld) strikeLabel = specialPrompts[getSpecialAim(player, state.aim, getObstacles(state), state.bounds).status];
      else if (hasPress) strikeLabel = 'Đang nhấn chuột';
      else if (state.tick < player.nextThrowTick) {
        const tenths = Math.ceil((player.nextThrowTick - state.tick) * simulationConfig.stepSeconds * 10);
        strikeLabel = 'Ném lại sau ' + (tenths / 10).toFixed(1).replace('.', ',') + ' s';
      }
      if (player.wing) {
        const wing = player.wing;
        strikeLabel = state.paused ? (run?.status().phase === 'choice' ? 'Chọn cổng' : forms.wind.weapon)
          : strikeReady ? 'Trái · Vỗ cánh gọi lốc'
          : !energy ? gustReady(wing) ? 'Trái · Cầu gió · Phải thu lông' : 'Lông đang bay về'
          : wing.pressed !== null ? 'Bắn quạt · ' + chargeSize(wing, state.tick) + ' lông'
          : 'Trái bắn · Phải thu';
      }
      if (player.fighter) strikeLabel = fighterHint(player, state.tick);
      if (player.caster) {
        strikeLabel = state.paused ? forms[player.hero!.form].weapon : castHint(player, state);
      }
      if (!state.paused && player.ulti) strikeLabel = ultiHint(player, state) ?? strikeLabel + ultiCooldownHint(player, state);
      strikeReadout.toggleAttribute('data-strike-ready', strikeReady);
      setOutput(strikeReadout, strikeLabel);
    }
    updatePhoneCamera();
    entityViews.sync(state);
    impact.update(state);
    if (run && runGates) {
      const { room, reward, phase, choiceId } = run.status();
      if (!hasVarkha(run.status())) district?.update(run.status(), arenaCamera.camera);
      if (runGates.root.parent !== activeScene) activeScene.add(runGates.root);
      runGates.update({ room, reward, snapshot: run.status(), choiceId: phase === 'choice' ? choiceId : null, camera: arenaCamera.camera,
        reducedMotion: combatMotion?.matches ?? false, timeSeconds: performance.now() / 1000 });
    }
    // Reduced motion freezes the rift shimmer and drifting motes.
    if (entityViews.root.parent !== activeScene) activeScene.add(entityViews.root, aimMarker, impact.root);
    const arenaView = activeScene === scene ? undefined : finalArena?.arena;
    arenaView?.update(combatMotion?.matches ? 0 : state.timeSeconds, arenaCamera.camera);
    (activeScene === scene ? rim : bossRim)?.update(arenaCamera.camera, combatMotion?.matches ? 0 : state.timeSeconds);
    display.render(activeScene, arenaCamera.camera);
    needsRender = false;
  }

  function refreshArenaOverlay() {
    if (!arena) return;
    const { wave, waveCount, phase, spec, startEnergy, startHp } = arena.status();
    const player = getPlayer(state);
    const energy = `${player?.energy ?? 0}/${specialConfig.maxEnergy}`;
    const hp = Math.ceil(getCombatHealth(player)?.hp ?? 0);
    const checkpoint = `Chơi lại đợt đưa Keneji về ${Math.ceil(startHp)} HP và ${startEnergy} năng lượng ` +
      'như lúc bắt đầu đợt.';
    let title = `Tạm dừng · Đợt ${wave}/${waveCount}`;
    let detail = `Chọn Tiếp tục để quay lại trận. ${checkpoint}`;
    let primary = 'Tiếp tục';
    let replay = phase === 'fighting';
    if (phase === 'intro') {
      title = `Đợt ${wave}/${waveCount} · ${spec.title}`;
      detail = `${spec.brief} Năng lượng ${energy}, ${hp} HP.`;
      primary = `Bắt đầu đợt ${wave}`;
    } else if (phase === 'cleared') {
      title = `Đã qua đợt ${wave}`;
      detail = `Năng lượng giữ nguyên ${energy} và ${hp} HP khi sang đợt ${wave + 1}. ` +
        'Cả ba đợt là một phòng nên không nạp lại.';
      primary = `Sang đợt ${wave + 1}`;
      replay = true;
    } else if (phase === 'defeat') {
      title = `Keneji đã gục ở đợt ${wave}`;
      detail = `${checkpoint} Chơi lại từ đầu là vào phòng lại với 70 năng lượng.`;
      primary = `Chơi lại đợt ${wave}`;
    } else if (phase === 'victory') {
      title = 'Hoàn thành võ đài 1B';
      detail = `Keneji còn ${hp} HP và ${energy} năng lượng. ` +
        `Chơi lại đợt ${wave} để so sánh, hoặc chơi lại từ đầu.`;
      primary = 'Chơi lại từ đầu';
      replay = true;
    }
    overlayTitle.textContent = title;
    overlayDetail.textContent = detail;
    resume.textContent = primary;
    resume.hidden = false;
    replayWave.hidden = !replay;
    replayWave.textContent = `Chơi lại đợt ${wave}`;
    restartRoom.hidden = phase === 'victory' || (phase === 'intro' && state.tick === 0);
    status.textContent = phase === 'intro' ? 'Sẵn sàng' : phase === 'fighting' ? 'Tạm dừng' : title;
    pause.disabled = phase !== 'fighting';
    pauseLabel.textContent = phase === 'fighting' ? 'Tiếp tục' : 'Tạm dừng';
  }

  function syncPad() {
    pad.hidden = state.paused || !touchLayout;
    if (pad.hidden) touchPoint = null;
    fieldPause.hidden = !landscapeLayout || state.paused;
    fieldReplay.hidden = true;
  }

  function syncVisualViewport() {
    if (!landscapeLayout || !visual) return;
    const { width, height, offsetLeft, offsetTop } = visual;
    const next = [width, height, offsetLeft, offsetTop].join();
    if (toolbarStrip && window.scrollY) window.scrollTo(0, 0);
    if (next === visualBounds) return;
    visualBounds = next;
    toolbarStrip = misplacedToolbar(visual, window.screen, navigator.userAgent);
    root.toggleAttribute('data-toolbar-strip', toolbarStrip > 0);
    root.style.setProperty('--game-width', `${width - coveredWidth(visual, window.screen, toolbarStrip)}px`);
    root.style.setProperty('--game-height', `${height + toolbarStrip}px`);
    root.style.setProperty('--game-left', `${offsetLeft}px`);
    root.style.setProperty('--game-top', `${offsetTop}px`);
  }

  function syncTouchLayout() {
    const nextTouch = isTouchDevice(window);
    // The public build also fills the screen on desktop.
    const nextLandscape = nextTouch ? landscape.matches : beta;
    if (nextTouch === touchLayout && nextLandscape === landscapeLayout) return;
    for (const input of mountedInputs) input?.cancelTouch();
    pointer = touchPoint = null;
    aimAtSpawn = false;
    touchLayout = nextTouch;
    landscapeLayout = nextLandscape;
    root.toggleAttribute('data-touch-controls', touchLayout);
    root.toggleAttribute('data-phone-landscape', landscapeLayout);
    if (landscapeLayout) window.scrollTo(0, 0);
    syncVisualViewport();
    refreshPause();
    // The rotate notice covers the arena, so the fight waits behind it.
    if (beta && touchLayout && !landscapeLayout && !state.paused) togglePause();
  }

  function refreshPause(focus = false) {
    syncPad();
    if (bots?.open) return;
    bots?.setActive(!state.paused && !watch?.active);
    if (run) {
      const snapshot = run.status();
      const { phase } = snapshot;
      if (watch) {
        stagePanel.toggleAttribute('data-selecting', watch.active);
        testing?.(snapshot, state.paused);
        document.getElementById('strike-heading')!.textContent = snapshot.hero ? forms[snapshot.hero.form].weapon : 'Thần binh';
        document.getElementById('energy-label')!.firstChild!.textContent = snapshot.hero?.form === 'wind' ? 'Lông vũ ' : snapshot.hero?.form === 'earth' ? 'Giáp ' : 'Mana ';
        if (watch.active) {
          if (bossHud) bossHud.element.hidden = true;
          status.textContent = 'Chọn hệ';
          overlay.hidden = true;
          return;
        }
      }
      const fieldPaused = landscapeLayout && state.paused && phase === 'fighting';
      overlay.hidden = phase === 'choice' || (phase === 'fighting' && !fieldPaused);
      overlay.dataset.phase = phase;
      if (!overlay.hidden) {
        const copy = fieldPaused ? {
          title: 'Sân đang tạm dừng', detail: 'Chọn tiếp tục để quay lại sân.', primary: 'Tiếp tục',
        } : runOverlay(snapshot, runCombat?.waveInfo());
        overlayTitle.textContent = copy.title;
        overlayDetail.textContent = copy.detail;
        resume.textContent = copy.primary;
      }
      fieldReplay.hidden = !fieldPaused;
      fieldReplay.textContent = isTraining ? 'Đổi hệ' : 'Chơi lại từ đầu';
      status.textContent = isTraining && !state.paused ? 'Đang tập' : runStatusText(phase, state.paused);
      status.dataset.state = state.paused ? 'paused' : 'open';
      pause.disabled = phase !== 'fighting';
      pauseLabel.textContent = phase === 'fighting' && state.paused ? 'Tiếp tục' : 'Tạm dừng';
      refreshAim();
      if (focus && canPlay() && phase !== 'choice') {
        (overlay.hidden ? state.paused ? pause : canvas : resume).focus({ preventScroll: true });
      }
      return;
    }
    if (arena && state.paused) {
      overlay.hidden = false;
      status.dataset.state = 'paused';
      refreshArenaOverlay();
      refreshAim();
      if (focus) resume.focus();
      return;
    }
    replayWave.hidden = restartRoom.hidden = true;
    const awaitingStart = state.paused && state.tick === 0;
    status.textContent = encounterResult ?? (awaitingStart ? 'Sẵn sàng' : state.paused ? 'Tạm dừng' : 'Sân đang mở');
    status.dataset.state = state.paused ? 'paused' : 'open';
    overlay.hidden = !state.paused;
    const encounterTitle = isShooterEncounter ? 'Trận thử Gai Nhãn' : 'Trận thử Húc Giáp';
    overlayTitle.textContent = encounterResult ?? (awaitingStart ? encounterTitle : 'Sân đang tạm dừng');
    if (encounterResult) overlayDetail.textContent = 'Nhấn R hoặc chọn Đặt lại sân để chơi lại.';
    else if (awaitingStart && isShooterEncounter) {
      overlayDetail.textContent = 'Né ngang khi vệt ngắm chuyển đỏ, nấp sau tường hoặc áp sát sau viên thứ ba.';
    } else if (awaitingStart) overlayDetail.textContent = 'Né ngang khi vệt báo chuyển đỏ hoặc dùng Dash Strike lúc quái còn lấy đà.';
    else overlayDetail.textContent = 'Chọn tiếp tục để quay lại sân.';
    resume.hidden = encounterResult !== null;
    resume.textContent = awaitingStart ? 'Bắt đầu' : 'Tiếp tục';
    fieldReplay.hidden = !landscapeLayout || !state.paused || awaitingStart;
    pause.disabled = encounterResult !== null;
    if (arena) pause.disabled = false;
    pauseLabel.textContent = state.paused ? resume.textContent : 'Tạm dừng';
    refreshAim();
    if (focus) (state.paused ? resume : canvas).focus();
  }

  function startPlay() {
    if (!canPlay()) return;
    clearRunActions?.();
    simulation.setPaused(false);
    loop.resetClock();
    refreshPause(true);
  }

  function parkRunCombat() {
    clearRunActions?.();
    simulation.setPaused(true);
    loop.resetClock();
    pointer = null;
    aimAtSpawn = false;
  }

  function loadRunRoom() {
    parkRunCombat();
    simulation.reset();
    const bounds = state.bounds ?? arenaConfig;
    arenaCamera.setBounds(bounds);
    groundSize.textContent = `Mặt sân ${bounds.halfWidth * 2} × ${bounds.halfDepth * 2} m`;
    refreshPause(true);
    render();
  }

  function runAction() {
    if (!run || !canPlay()) return;
    const { phase } = run.status();
    if (phase === 'intro') {
      if (run.begin()) startPlay();
    } else if (phase === 'fighting' && state.paused && landscapeLayout) {
      startPlay();
    } else if (phase === 'rest') {
      if (run.depart()) loadRunRoom();
    } else if (phase === 'victory' || phase === 'defeat') resetArena();
  }

  // Overlay primary button and Esc in the 1B arena.
  function arenaAction(fromKeyboard: boolean) {
    if (!arena) return;
    const { phase } = arena.status();
    if (phase === 'fighting') {
      if (!state.paused) {
        simulation.setPaused(true);
        pointer = null;
        aimAtSpawn = true;
        loop.resetClock();
        refreshPause(true);
      } else startPlay();
      return;
    }
    if (!state.paused) return;
    if (phase === 'intro') {
      if (!canPlay()) return;
      arena.begin();
      startPlay();
    } else if (fromKeyboard) {
      return;
    } else if (phase === 'cleared') {
      simulation.discardPending();
      arena.advance();
      impact.clear(getPlayer(state));
      refreshPause(true);
    } else if (phase === 'defeat') {
      simulation.discardPending();
      arena.replay();
      impact.clear(getPlayer(state));
      refreshPause(true);
    } else {
      resetArena();
    }
  }

  function replayArenaWave() {
    if (!arena || !state.paused) return;
    simulation.discardPending();
    arena.replay();
    impact.clear(getPlayer(state));
    refreshPause(true);
  }

  function togglePause() {
    if (bots?.open) return;
    if (run) {
      if (run.status().phase !== 'fighting' || !canPlay()) return;
      if (state.paused) startPlay();
      else {
        parkRunCombat();
        refreshPause(true);
      }
      return;
    }
    if (arena) {
      arenaAction(true);
      return;
    }
    if (encounterResult || (state.paused && !canPlay())) return;
    simulation.setPaused(!state.paused);
    if (state.paused) {
      pointer = null;
      aimAtSpawn = true;
    }
    loop.resetClock();
    refreshPause(true);
  }

  function pauseOnBlur() {
    if (state.paused) return;
    if (run) {
      parkRunCombat();
      refreshPause();
      return;
    }
    simulation.setPaused(true);
    loop.resetClock();
    pointer = null;
    aimAtSpawn = true;
    refreshPause();
  }

  function resetArena() {
    bots?.setActive(false);
    if (run) {
      if (!canPlay()) return;
      run.reset();
      if (watch) {
        runGates?.update({ room: 1, reward: null, choiceId: null, camera: arenaCamera.camera, reducedMotion: true, timeSeconds: 0 });
        watch.open();
      }
      loadRunRoom();
      return;
    }
    if (encounterResult) {
      encounterResult = null;
      simulation.setPaused(!canPlay());
    }
    // Encounters go back to their start screen instead of resuming next to an enemy.
    simulation.setPaused(true);
    simulation.reset();
    loop.resetClock();
    pointer = null;
    aimAtSpawn = true;
    refreshPause(true);
    if (!state.paused) canvas.focus();
  }

  function trackPointer(event: PointerEvent) {
    if (state.paused) return;
    if (touchLayout && event.pointerType === 'touch') {
      if (event.type === 'pointerdown') {
        // A tap selects the next spell's aim. Suppress the browser's emulated mouse attack.
        event.preventDefault();
        pointer = null;
        touchPoint = arenaCamera.projectPointer(event.clientX, event.clientY);
        refreshAim();
      }
      return;
    }
    pointer = { x: event.clientX, y: event.clientY };
    touchPoint = null;
    aimAtSpawn = false;
    refreshAim();
  }

  function configureCamera() {
    arenaCamera.configure(settings);
    for (const input of mountedInputs) input?.refreshMovement();
    refreshAim();
  }

  const syncCameraSliders: Array<() => void> = [];
  for (const key of Object.keys(cameraControls) as Array<keyof CameraSettings>) {
    const { label, min, max, unit } = cameraControls[key];
    const row = document.createElement('div');
    row.className = 'slider';
    const caption = document.createElement('label');
    const input = document.createElement('input');
    const value = document.createElement('output');
    input.id = `camera-${key}`;
    input.type = 'range';
    input.min = String(min);
    input.max = String(max);
    caption.htmlFor = input.id;
    caption.textContent = label;
    value.htmlFor.add(input.id);

    const sync = () => {
      input.value = String(settings[key]);
      value.value = `${settings[key]}${unit}`;
    };
    sync();
    syncCameraSliders.push(sync);
    input.addEventListener('input', () => {
      settings[key] = input.valueAsNumber;
      sync();
      configureCamera();
    });
    row.append(caption, value, input);
    sliders.append(row);
  }

  resolution.addEventListener('change', () => {
    resize();
    // Native selects consume gameplay shortcuts until focus returns to the arena.
    if (document.activeElement !== resolution || (run && run.status().phase !== 'fighting')) return;
    (overlay.hidden ? canvas : resume).focus({ preventScroll: true });
  });
  const loop = startFrameLoop(simulation, render);
  combatMotion?.addEventListener('change', () => { needsRender = true; });
  canvas.addEventListener('pointermove', trackPointer);
  canvas.addEventListener('pointerdown', trackPointer);
  canvas.addEventListener('pointerleave', () => {
    pointer = null;
    refreshAim();
  });
  viewport.addEventListener('contextmenu', (event) => event.preventDefault());
  window.addEventListener('blur', pauseOnBlur);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseOnBlur();
  });
  window.addEventListener('keydown', (event) => {
    if (bots?.open || event.defaultPrevented || event.target instanceof HTMLSelectElement) return;
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.code === 'Escape') togglePause();
    if (event.code === 'KeyR') resetArena();
  });
  const clearRunActions = run ? mountRunActions(new Map([
    [resume, runAction], [pause, togglePause], [fieldPause, togglePause], [reset, resetArena], [fieldReplay, resetArena],
  ]),
    { canPlay, resume, canvas }) : undefined;
  if (!run) {
    pause.addEventListener('click', togglePause);
    fieldPause.addEventListener('click', togglePause);
    resume.addEventListener('click', () => {
      if (arena) arenaAction(false);
      else togglePause();
    });
    reset.addEventListener('click', resetArena);
    fieldReplay.addEventListener('click', resetArena);
  }
  replayWave.addEventListener('click', replayArenaWave);
  restartRoom.addEventListener('click', resetArena);
  cameraReset.addEventListener('click', () => {
    Object.assign(settings, initialCamera);
    for (const sync of syncCameraSliders) sync();
    configureCamera();
  });
  const observer = new ResizeObserver(resize);
  observer.observe(viewport);

  const mountedInputs = modules.map((module) => module.mountInput?.({
    canvas,
    touch: {
      pad,
      aim(consume = false) {
        pointer = null;
        refreshAim();
        if (consume) touchPoint = null;
        return state.aim;
      },
    },
    dispatch: simulation.dispatch,
    getAim: (event) => event ? arenaCamera.projectPointer(event.clientX, event.clientY) : state.aim,
    isPaused: () => state.paused,
    canPressPrimary: () => {
      const player = getPlayer(state);
      const reachable = player?.hero?.form === 'storm' && (player.hammerState === 'grounded' || player.hammerState === 'outbound');
      return !!player && (reachable || canUsePrimary(player, state.tick + 1) || ((!!player.fighter || !!player.wing) && player.dash.endTick !== null));
    },
    screenToWorldDirection: arenaCamera.screenToWorldDirection,
  }));
  mountStageGestures(stagePanel, () => touchLayout);
  coarse.addEventListener('change', syncTouchLayout);
  landscape.addEventListener('change', syncTouchLayout);
  visual?.addEventListener('resize', syncVisualViewport);
  visual?.addEventListener('scroll', syncVisualViewport);
  syncTouchLayout();
  refreshPause(isRun);
  resize();
  const carriedForm = query.get('form');
  if (watch && carriedForm && Object.hasOwn(forms, carriedForm)) {
    // Use the choice once so a reload opens the element dial again.
    const clean = new URL(location.href);
    clean.searchParams.delete('form');
    history.replaceState(history.state, '', clean.href);
    watch.start(carriedForm as Form);
  }
  render();
}

// The shell must participate in layout before measuring the viewport. Keep the
// startup screen in place through the first draw (or the WebGL fallback).
document.querySelector<HTMLElement>('.shell')!.hidden = false;
initializeArena();
document.getElementById('startup')!.remove();

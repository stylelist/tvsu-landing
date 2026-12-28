/* Tver State University student journey — vanilla Canvas game */
(() => {
  'use strict';

  const root = document.querySelector('[data-student-game]');
  if (!root) return;

  const canvas = root.querySelector('[data-game-canvas]');
  const ctx = canvas?.getContext('2d', { alpha: false });
  if (!canvas || !ctx) return;

  const universitySprite = new Image();
  universitySprite.decoding = 'async';
  universitySprite.src = './assets/images/game/tvsu-main-building.png';

  const $ = (selector) => root.querySelector(selector);
  const startOverlay = $('[data-game-start]');
  const dialogOverlay = $('[data-game-dialog]');
  const finaleOverlay = $('[data-game-finale]');
  const puzzleOverlay = $('[data-game-puzzle]');
  const quizOverlay = $('[data-game-quiz]');
  const puzzleFeedback = $('[data-puzzle-feedback]');
  const yearInput = $('[data-game-year-input]');
  const yearFeedback = $('[data-game-year-feedback]');
  const startButton = $('[data-game-start-button]');
  const resumeButton = $('[data-game-resume]');
  const continueButton = $('[data-game-continue]');
  const closeDialogButton = $('[data-game-close-dialog]');
  const restartButton = $('[data-game-restart]');
  const actionHint = $('[data-game-action-hint]');
  const contextToast = $('[data-game-context-toast]');
  const actionControl = $('[data-game-control="action"]');
  const touchControls = $('[data-game-touch-controls]');
  const statusNode = $('[data-game-status]');
  const stageLabel = $('[data-game-stage-label]');
  const stageCount = $('[data-game-stage-count]');
  const progressBar = $('[data-game-progress-bar]');
  const progressTrack = $('[data-game-progress]');
  const STORAGE_KEY = 'tvsu-student-journey-v1';
  const prefersReducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const STAGE_COUNT = 13;
  const BASE_WIDTH = 960;
  const BASE_HEIGHT = 540;
  const PLATFORM_WIDTH = 260;
  const PLATFORM_STEP_X = 290;
  const FIRST_PLATFORM_WIDTH = 520;
  const FINAL_PLATFORM_WIDTH = 540;
  const ROUTE_START_OFFSET = 250;
  const PLAYER_WIDTH = 25;
  const PLAYER_HEIGHT = 46;

  const stages = [
    {
      title: 'Поступление', displayTitle: 'Поступление в Тверской\nгосударственный университет', season: 'summer',
      male: 'Поздравляем с поступлением! Теперь ты — часть ТвГУ. Впереди новые знания, интересные знакомства и открытия. Пусть студенческие годы станут одним из самых ярких этапов твоей жизни!',
      female: 'Поздравляем с поступлением! Теперь ты — часть ТвГУ. Впереди новые знания, интересные знакомства и открытия. Пусть студенческие годы станут одним из самых ярких этапов твоей жизни!'
    },
    {
      title: 'Первые университетские дни', season: 'summer',
      male: 'Первые лекции, новые аудитории и знакомство с одногруппниками — теперь всё это часть твоей повседневной жизни. Ты постепенно осваиваешься в университете и открываешь для себя студенческий мир!',
      female: 'Первые лекции, новые аудитории и знакомство с одногруппниками — теперь всё это часть твоей повседневной жизни. Ты постепенно осваиваешься в университете и открываешь для себя студенческий мир!'
    },
    {
      title: 'Студенческое сообщество', season: 'summer',
      male: 'Университетская жизнь намного шире расписания занятий! Здесь можно найти единомышленников, открыть для себя спорт, науку, творчество, волонтёрство и общественные инициативы. У тебя появляется всё больше возможностей раскрыть свои способности!',
      female: 'Университетская жизнь намного шире расписания занятий! Здесь можно найти единомышленников, открыть для себя спорт, науку, творчество, волонтёрство и общественные инициативы. У тебя появляется всё больше возможностей раскрыть свои способности!'
    },
    {
      title: 'Посвящение в студенты', season: 'autumn',
      male: 'Осенью тебя ждёт одно из самых запоминающихся событий начала студенческой жизни — посвящение в студенты! Концерт, музыка, яркие выступления и общие эмоции создают воспоминания, к которым захочется возвращаться снова и снова!',
      female: 'Осенью тебя ждёт одно из самых запоминающихся событий начала студенческой жизни — посвящение в студенты! Концерт, музыка, яркие выступления и общие эмоции создают воспоминания, к которым захочется возвращаться снова и снова!'
    },
    {
      title: 'Первая сессия', season: 'winter',
      male: 'Вот и первая сессия! Ты справился с волнением, собрал все знания воедино и преодолел свой первый серьёзный университетский рубеж. Теперь ты знаешь: труд и настойчивость помогают двигаться вперёд!',
      female: 'Вот и первая сессия! Ты справилась с волнением, собрала все знания воедино и преодолела свой первый серьёзный университетский рубеж. Теперь ты знаешь: труд и настойчивость помогают двигаться вперёд!'
    },
    {
      title: 'Первые достижения', season: 'spring',
      male: 'Первый курс подходит к завершению! Возможно, ты уже успел проявить себя в научных проектах, конкурсах или общественной деятельности. У тебя за плечами новые знакомства, знания и первые достижения. Самое время немного перевести дух!',
      female: 'Первый курс подходит к завершению! Возможно, ты уже успела проявить себя в научных проектах, конкурсах или общественной деятельности. У тебя за плечами новые знакомства, знания и первые достижения. Самое время немного перевести дух!'
    },
    {
      title: 'Первые летние каникулы', season: 'summer',
      male: 'Первый учебный год завершён! Ты освоился в университетской жизни, прошёл первые испытания и уже стал частью большого студенческого сообщества. Впереди заслуженные летние каникулы — время отдохнуть и набраться сил перед новыми открытиями!',
      female: 'Первый учебный год завершён! Ты освоилась в университетской жизни, прошла первые испытания и уже стала частью большого студенческого сообщества. Впереди заслуженные летние каникулы — время отдохнуть и набраться сил перед новыми открытиями!'
    },
    {
      title: 'Новые возможности', season: 'summer',
      male: 'Студенческая жизнь набирает обороты! Ты уже стал частью творческой команды, участвуешь в исследованиях, представляешь университет на конкурсах или помогаешь организовывать события. Твои идеи становятся проектами, а опыт — всё ценнее!',
      female: 'Студенческая жизнь набирает обороты! Ты уже стала частью творческой команды, участвуешь в исследованиях, представляешь университет на конкурсах или помогаешь организовывать события. Твои идеи становятся проектами, а опыт — всё ценнее!'
    },
    {
      title: 'Первая профессиональная практика', season: 'summer',
      male: 'Пришло время попробовать полученные знания в деле! Практика помогает познакомиться с профессиональной средой, поработать над реальными задачами и понять, как университетские знания применяются за пределами аудитории. Ещё один важный шаг к будущей профессии!',
      female: 'Пришло время попробовать полученные знания в деле! Практика помогает познакомиться с профессиональной средой, поработать над реальными задачами и понять, как университетские знания применяются за пределами аудитории. Ещё один важный шаг к будущей профессии!'
    },
    {
      title: 'Научные конференции', season: 'summer',
      male: 'Твои интересы выходят за пределы университетской аудитории! Конференции, выступления и встречи с представителями других вузов дают возможность представить исследования, обменяться идеями и познакомиться с новыми людьми. Перед тобой открывается всё больше профессиональных горизонтов!',
      female: 'Твои интересы выходят за пределы университетской аудитории! Конференции, выступления и встречи с представителями других вузов дают возможность представить исследования, обменяться идеями и познакомиться с новыми людьми. Перед тобой открывается всё больше профессиональных горизонтов!'
    },
    {
      title: 'Знакомство с работодателями', season: 'autumn',
      male: 'Ты уже задумываешься о профессиональном будущем! Встречи с представителями организаций и работодателями помогают узнать больше о востребованных профессиях, задать важные вопросы и наметить собственный карьерный маршрут. До выпуска остаётся совсем немного!',
      female: 'Ты уже задумываешься о профессиональном будущем! Встречи с представителями организаций и работодателями помогают узнать больше о востребованных профессиях, задать важные вопросы и наметить собственный карьерный маршрут. До выпуска остаётся совсем немного!'
    },
    {
      title: 'Практика на выпускном курсе', season: 'winter',
      male: 'Финальный курс! Настало время объединить всё, чему ты научился за годы обучения. Практика и работа над выпускным проектом помогают проверить свои силы, получить ценный опыт и подготовиться к самостоятельному профессиональному пути!',
      female: 'Финальный курс! Настало время объединить всё, чему ты научилась за годы обучения. Практика и работа над выпускным проектом помогают проверить свои силы, получить ценный опыт и подготовиться к самостоятельному профессиональному пути!'
    },
    {
      title: 'Выпускной', season: 'summer',
      male: 'Вот и настал выпускной! Ты прошёл большой путь, обрёл знания, опыт и настоящих друзей. Позади годы открытий, испытаний и достижений. Теперь ты готов сделать следующий шаг навстречу будущему! А история твоих студенческих лет навсегда останется с тобой!',
      female: 'Вот и настал выпускной! Ты прошла большой путь, обрела знания, опыт и настоящих друзей. Позади годы открытий, испытаний и достижений. Теперь ты готова сделать следующий шаг навстречу будущему! А история твоих студенческих лет навсегда останется с тобой!'
    }
  ];

  const finalCopy = {
    male: 'Поздравляем с выпуском из ТвГУ! В этой истории ты прошёл путь от первого шага в университет до получения диплома. Теперь перед тобой открыты новые возможности: профессиональная деятельность, собственные проекты, научная работа или продолжение образования. Ты получил знания, опыт и основу для дальнейшего развития. А каким будет следующий этап твоей жизни — решать только тебе! Твоя история продолжается!',
    female: 'Поздравляем с выпуском из ТвГУ! В этой истории ты прошла путь от первого шага в университет до получения диплома. Теперь перед тобой открыты новые возможности: профессиональная деятельность, собственные проекты, научная работа или продолжение образования. Ты получила знания, опыт и основу для дальнейшего развития. А каким будет следующий этап твоей жизни — решать только тебе! Твоя история продолжается!'
  };

  const platformPalette = [
    ['#456c83', '#72c3d6', '#e7d5a5'], ['#526c88', '#88c4dd', '#ebd6a5'],
    ['#397a72', '#7ac9a5', '#f0d47a'], ['#725078', '#c57aa3', '#f6c56f'],
    ['#536783', '#8eb4d8', '#dce9f5'], ['#557b65', '#a7d68c', '#f5d477'],
    ['#507c55', '#9dcd75', '#efd078'], ['#405f86', '#86bee5', '#f1cc7d'],
    ['#4d6c80', '#89c3d1', '#e8d4a9'], ['#496d88', '#83b9d8', '#e6d6ad'],
    ['#635c79', '#9a91c4', '#efce8c'], ['#4f6e8d', '#89c0d8', '#ebd5a5'],
    ['#5b688c', '#c5a5d5', '#f7d890']
  ];

  let width = 960;
  let height = 540;
  let renderScale = 1;
  let viewWidth = BASE_WIDTH;
  let viewHeight = BASE_HEIGHT;
  let pixelRatio = 1;
  let rafId = 0;
  let lastFrameTime = 0;
  let isInView = false;
  let selectedGender = 'male';
  let gameState = 'start';
  let completedCount = 0;
  let checkpointIndex = 0;
  let lastLandedPlatformIndex = 0;
  let lastActivatedCheckpointIndex = -1;
  let activeCheckpointIndex = -1;
  let savedData = readSave();
  let camera = { x: 0, y: 0 };
  let trampoline = null;
  let elevators = [];
  let bridge = null;
  let diagonalLift = null;
  let puzzleSelection = [null, null, null];
  let jumpPressed = false;
  let input = { left: false, right: false, jump: false };
  const activePointers = new Map();
  const activeKeys = new Map();
  const blockedKeysUntilRelease = new Set();
  let lastActionState = null;
  let actionControlAvailable = false;
  let activeContextNoticeKey = '';
  let finaleFxStartedAt = 0;
  let finaleFxEndsAt = 0;

  const platforms = stages.map((stage, index) => {
    const extraLift = index >= 7 ? 48 : 0;
    const firstElevatorRise = index >= 3 ? 54 : 0;
    const secondElevatorRise = index >= 8 ? 50 : 0;
    const diagonalRise = index >= 11 ? 32 : 0;
    return {
      index,
      x: 70 + index * PLATFORM_STEP_X + (index >= 1 ? ROUTE_START_OFFSET : 0) + (index >= 4 ? 180 : 0) + (index >= 11 ? 280 : 0),
      y: 420 - index * 82 - extraLift - firstElevatorRise - secondElevatorRise - diagonalRise - (index >= 11 ? 52 : 0),
      w: index === 0 ? FIRST_PLATFORM_WIDTH : index === STAGE_COUNT - 1 ? FINAL_PLATFORM_WIDTH : PLATFORM_WIDTH,
      h: 18,
      title: stage.title,
      palette: platformPalette[index]
    };
  });

  let player = createPlayer();
  universitySprite.onload = () => {
    if (width && height) drawFrame(performance.now());
  };

  function createPlayer() {
    return {
      x: platforms[0].x + 38,
      y: platforms[0].y - PLAYER_HEIGHT,
      w: PLAYER_WIDTH,
      h: PLAYER_HEIGHT,
      vx: 0,
      vy: 0,
      onGround: true,
      platformIndex: 0,
      ridingMechanic: null,
      coyote: 0,
      animTime: 0,
      jumpBoostTime: 0
    };
  }

  function readSave() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || !['male', 'female'].includes(data.gender)) return null;
      const completed = Math.max(0, Math.min(STAGE_COUNT, Number(data.completed) || 0));
      const legacyCheckpoint = completed > 0 ? Math.min(STAGE_COUNT - 1, completed - 1) : -1;
      const lastActivatedCheckpoint = Number.isInteger(data.lastActivatedCheckpointIndex)
        ? Math.max(-1, Math.min(STAGE_COUNT - 1, data.lastActivatedCheckpointIndex))
        : legacyCheckpoint;
      const pending = Number.isInteger(data.pendingCheckpointIndex)
        ? Math.max(-1, Math.min(STAGE_COUNT - 1, data.pendingCheckpointIndex))
        : -1;
      return {
        gender: data.gender,
        completed,
        finished: Boolean(data.finished),
        lastActivatedCheckpointIndex: lastActivatedCheckpoint,
        pendingCheckpointIndex: pending,
        mechanisms: data.mechanisms && typeof data.mechanisms === 'object' ? data.mechanisms : null
      };
    } catch (error) {
      return null;
    }
  }

  function saveProgress() {
    try {
      const mechanisms = {
        trampoline: trampoline ? { moved: trampoline.moved, armed: trampoline.armed } : null,
        elevators: elevators.map((lift) => ({ id: lift.id, activated: lift.activated, state: lift.state === 'upper' ? 'upper' : lift.state === 'lower' ? 'lower' : lift.activated ? 'upper' : 'lower' })),
        bridgeSolved: Boolean(bridge?.solved),
        diagonalLift: diagonalLift ? { quizSolved: diagonalLift.quizSolved, activated: diagonalLift.activated } : null
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        gender: selectedGender,
        completed: completedCount,
        finished: completedCount >= STAGE_COUNT,
        lastActivatedCheckpointIndex,
        pendingCheckpointIndex: gameState === 'dialog' ? activeCheckpointIndex : -1,
        mechanisms,
        updatedAt: Date.now()
      }));
    } catch (error) {
      // Игровой процесс остаётся доступен, даже если localStorage отключён.
    }
  }

  function getStageDisplayTitle(stage) {
    return stage?.displayTitle || stage?.title || 'ТвГУ';
  }

  function updateProgressUI() {
    const currentTitle = gameState === 'start'
      ? 'Выбор персонажа'
      : gameState === 'final'
        ? 'Путь пройден'
        : gameState === 'dialog'
          ? `Остановка: ${getStageDisplayTitle(stages[activeCheckpointIndex])}`
          : `Этап ${Math.min(checkpointIndex + 1, STAGE_COUNT)}: ${getStageDisplayTitle(stages[Math.min(checkpointIndex, STAGE_COUNT - 1)])}`;
    if (stageLabel) stageLabel.textContent = currentTitle;
    const visibleProgress = Math.max(completedCount, lastActivatedCheckpointIndex + 1);
    if (stageCount) stageCount.textContent = `${visibleProgress} / ${STAGE_COUNT}`;
    if (progressBar) progressBar.style.width = `${(visibleProgress / STAGE_COUNT) * 100}%`;
    if (progressTrack) progressTrack.setAttribute('aria-valuenow', String(visibleProgress));
  }

  function setStatus(message) {
    if (statusNode && statusNode.textContent !== message) statusNode.textContent = message;
  }

  function checkpointWorldX(platform) {
    if (platform.index === 0 || platform.index === STAGE_COUNT - 1) return platform.x + platform.w * .78;
    return platform.x + 180;
  }

  function syncTouchControlsState() {
    if (!touchControls) return;
    const sessionStarted = gameState !== 'start';
    const controlsLocked = gameState !== 'playing';

    /* Keep the controls in normal document flow for the whole game session.
       Lock interaction during dialogs without hiding the panel or changing its size. */
    root.classList.toggle('is-playing', sessionStarted);
    touchControls.classList.toggle('is-locked', controlsLocked);
    touchControls.setAttribute('aria-disabled', String(controlsLocked));
    if ('inert' in touchControls) touchControls.inert = controlsLocked;

    touchControls.querySelectorAll('button[data-game-control]').forEach(button => {
      const disabled = controlsLocked || (button.dataset.gameControl === 'action' && !actionControlAvailable);
      if (button.disabled !== disabled) button.disabled = disabled;
    });
  }

  function showOverlay(name) {
    if (name) hideContextNotice();
    startOverlay.hidden = name !== 'start';
    dialogOverlay.hidden = name !== 'dialog';
    puzzleOverlay.hidden = name !== 'puzzle';
    quizOverlay.hidden = name !== 'quiz';
    finaleOverlay.hidden = name !== 'final';
    syncTouchControlsState();
  }

  function hideContextNotice(clearKey = true) {
    if (contextToast) contextToast.hidden = true;
    if (clearKey) activeContextNoticeKey = '';
  }

  function showContextNotice(key, message) {
    if (!contextToast || activeContextNoticeKey === key) return;
    activeContextNoticeKey = key;
    contextToast.textContent = message;
    contextToast.hidden = false;
  }

  function getLockedContextNotice() {
    if (gameState !== 'playing' || checkpointIndex >= STAGE_COUNT) return null;
    const playerCenter = player.x + player.w / 2;
    const nextStage = stages[Math.min(checkpointIndex, STAGE_COUNT - 1)];
    const lockedMessage = `Сначала заверши остановку «${getStageDisplayTitle(nextStage)}». После этого путь откроется дальше.`;

    // A later story marker may be reached physically, but it cannot be activated out of order.
    for (let index = checkpointIndex + 1; index < STAGE_COUNT; index += 1) {
      const platform = platforms[index];
      const sphereX = checkpointWorldX(platform);
      const nearSphere = Math.abs(playerCenter - sphereX) < 43 &&
        Math.abs((player.y + player.h) - platform.y) < 58;
      if (nearSphere) {
        return { key: `checkpoint-${index}-after-${checkpointIndex}`, message: lockedMessage };
      }
    }

    const isNearPlatformObject = (platformIndex, targetX, radius = 78) =>
      player.platformIndex === platformIndex && Math.abs(playerCenter - targetX) < radius &&
      Math.abs((player.y + player.h) - platforms[platformIndex].y) < 66;

    if (trampoline && !trampoline.moved && !trampoline.moving &&
      checkpointIndex < trampoline.platformIndex + 1 &&
      isNearPlatformObject(trampoline.platformIndex, trampoline.sourceX, 88)) {
      return { key: `trampoline-${checkpointIndex}`, message: lockedMessage };
    }

    for (const lift of elevators) {
      if (checkpointIndex < lift.lowerIndex + 1 && ['upper', 'lower'].includes(lift.state) &&
        isNearPlatformObject(lift.lowerIndex, lift.controlX, 104)) {
        return { key: `${lift.id}-${checkpointIndex}`, message: lockedMessage };
      }
    }

    if (bridge && !bridge.solved && checkpointIndex < bridge.lowerIndex + 1 &&
      isNearPlatformObject(bridge.lowerIndex, bridge.controlX, 88)) {
      return { key: `bridge-${checkpointIndex}`, message: lockedMessage };
    }

    if (diagonalLift && !diagonalLift.activated && checkpointIndex < diagonalLift.lowerIndex + 1 &&
      (player.platformIndex === diagonalLift.lowerIndex || player.ridingMechanic === diagonalLift.id) &&
      Math.abs(playerCenter - (diagonalLift.x + diagonalLift.w / 2)) < 96 &&
      Math.abs((player.y + player.h) - diagonalLift.y) < 70) {
      return { key: `upper-route-${checkpointIndex}`, message: lockedMessage };
    }

    return null;
  }

  function interactionAvailability() {
    if (gameState !== 'playing') return { available: false, message: '' };

    if (trampoline && !trampoline.moved && !trampoline.moving &&
      checkpointIndex === trampoline.platformIndex + 1 && lastLandedPlatformIndex === trampoline.platformIndex &&
      player.platformIndex === trampoline.platformIndex && Math.abs(player.x - trampoline.sourceX) < 82) {
      return { available: true, message: 'Нажми E (англ.) или У (рус.) либо «Действие», чтобы передвинуть батут.' };
    }

    for (const lift of elevators) {
      if (lift.state === 'upper' && checkpointIndex === lift.lowerIndex + 1 && player.platformIndex === lift.lowerIndex &&
        player.onGround && Math.abs(player.x - lift.controlX) < 78) {
        return { available: true, message: 'Нажми E (англ.) или У (рус.) либо «Действие», чтобы вызвать лифт вниз.' };
      }
      if (lift.state === 'lower' && player.ridingMechanic === lift.id && player.onGround) {
        return { available: true, message: 'Ты на лифте. Нажми E (англ.) или У (рус.) либо «Действие», чтобы подняться.' };
      }
    }

    if (bridge && !bridge.solved && checkpointIndex === bridge.lowerIndex + 1 &&
      player.platformIndex === bridge.lowerIndex && player.onGround && Math.abs(player.x - bridge.controlX) < 78) {
      return { available: true, message: 'Нажми E (англ.) или У (рус.) либо «Действие», чтобы собрать лестницу.' };
    }

    if (diagonalLift && checkpointIndex === diagonalLift.lowerIndex + 1 &&
      player.ridingMechanic === diagonalLift.id && player.onGround && diagonalLift.state === 'idle') {
      return {
        available: true,
        message: diagonalLift.quizSolved
          ? 'Платформа готова. Нажми E (англ.) или У (рус.) либо «Действие», чтобы подняться.'
          : 'Ты на платформе. Нажми E (англ.) или У (рус.) либо «Действие», чтобы ответить на вопрос о ТвГУ.'
      };
    }

    return { available: false, message: '' };
  }

  function updateActionUI() {
    const lockedContext = getLockedContextNotice();
    if (lockedContext) showContextNotice(lockedContext.key, lockedContext.message);
    else if (activeContextNoticeKey) hideContextNotice();

    const availability = lockedContext ? { available: false, message: '' } : interactionAvailability();
    const nextState = availability.available;
    if (actionHint) {
      actionHint.hidden = !nextState;
      if (nextState && actionHint.textContent !== availability.message) actionHint.textContent = availability.message;
    }
    actionControlAvailable = nextState;
    if (lastActionState !== nextState && nextState) setStatus(availability.message);
    lastActionState = nextState;
    syncTouchControlsState();
  }

  function resetInput() {
    activeKeys.forEach((value, key) => blockedKeysUntilRelease.add(key));
    activeKeys.clear();
    input.left = false;
    input.right = false;
    input.jump = false;
    jumpPressed = false;
    activePointers.clear();
    root.querySelectorAll('.tvg-control-button.is-pressed').forEach((button) => button.classList.remove('is-pressed'));
  }

  function syncInputState() {
    const keyboardValues = Array.from(activeKeys.values());
    const pointerValues = Array.from(activePointers.values());
    input.left = keyboardValues.includes('left') || pointerValues.includes('left');
    input.right = keyboardValues.includes('right') || pointerValues.includes('right');
    input.jump = keyboardValues.includes('jump') || pointerValues.includes('jump');
  }

  function chooseGender(gender) {
    selectedGender = gender;
    root.querySelectorAll('[data-player-choice]').forEach((button) => {
      const selected = button.dataset.playerChoice === gender;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    drawCharacterPreviews();
  }

  function initialiseNewGame() {
    puzzleSelection = [null, null, null];
    updatePuzzleCells();
    completedCount = 0;
    checkpointIndex = 0;
    lastLandedPlatformIndex = 0;
    lastActivatedCheckpointIndex = -1;
    activeCheckpointIndex = -1;
    trampoline = createTrampoline();
    createMechanisms();
    player = createPlayer();
    camera = { x: 0, y: Math.max(0, player.y - BASE_HEIGHT * .65) };
    gameState = 'playing';
    resetInput();
    saveProgress();
    showOverlay(null);
    updateProgressUI();
    updateActionUI();
    setStatus('Вперёд! Доберись до первой светящейся точки.');
    canvas.focus({ preventScroll: true });
    drawFrame(performance.now());
    startLoop();
  }

  function resumeGame() {
    if (completedCount >= STAGE_COUNT) {
      createMechanisms();
      restoreMechanisms(savedData?.mechanisms);
      const finalPlatform = platforms[STAGE_COUNT - 1];
      player = createPlayer();
      player.x = checkpointWorldX(finalPlatform) - player.w / 2;
      player.y = finalPlatform.y - player.h;
      player.platformIndex = finalPlatform.index;
      player.onGround = true;
      lastLandedPlatformIndex = finalPlatform.index;
      checkpointIndex = STAGE_COUNT;
      camera = {
        x: Math.max(0, player.x - viewWidth * .32),
        y: player.y - viewHeight * .65
      };
      showFinale();
      return;
    }

    createMechanisms();
    restoreMechanisms(savedData?.mechanisms);
    if (trampoline && lastActivatedCheckpointIndex === trampoline.platformIndex && checkpointIndex === trampoline.platformIndex + 1) {
      trampoline.armed = true;
      trampoline.bounceActive = false;
      trampoline.used = false;
    }
    const spawnIndex = lastActivatedCheckpointIndex >= 0 ? lastActivatedCheckpointIndex : 0;
    const platform = platforms[spawnIndex];
    player = createPlayer();
    player.x = spawnIndex === 0 && lastActivatedCheckpointIndex < 0
      ? platform.x + 38
      : platform.x + platform.w - 56;
    player.y = platform.y - PLAYER_HEIGHT;
    player.platformIndex = spawnIndex;
    player.onGround = true;
    lastLandedPlatformIndex = spawnIndex;
    checkpointIndex = Math.max(0, lastActivatedCheckpointIndex + 1);
    activeCheckpointIndex = savedData?.pendingCheckpointIndex >= 0
      ? savedData.pendingCheckpointIndex
      : -1;
    camera = {
      x: Math.max(0, player.x - viewWidth * .32),
      y: player.y - viewHeight * .65
    };
    resetInput();

    if (activeCheckpointIndex >= 0 && activeCheckpointIndex === lastActivatedCheckpointIndex && activeCheckpointIndex >= completedCount) {
      gameState = 'dialog';
      showOverlay('dialog');
      renderCheckpointDialog(activeCheckpointIndex);
      setStatus('Остановка сохранена. Прочитай сообщение и продолжай путь.');
      stopLoop();
      drawFrame(performance.now());
      continueButton.focus({ preventScroll: true });
    } else {
      activeCheckpointIndex = -1;
      gameState = 'playing';
      showOverlay(null);
      updateActionUI();
      setStatus('Продолжаем с последней активированной контрольной точки.');
      canvas.focus({ preventScroll: true });
      drawFrame(performance.now());
      startLoop();
    }
    updateProgressUI();
  }

  function createTrampoline() {
    const platform = platforms[6];
    return {
      platformIndex: 6,
      sourceX: platform.x + 145,
      targetX: platform.x + 204,
      x: platform.x + 145,
      y: platform.y - 12,
      moving: false,
      moved: false,
      moveTime: 0,
      armed: true,
      bounceActive: false,
      used: false
    };
  }

  function createMechanisms() {
    elevators = [
      makeElevator('lift-one', 2, 3),
      makeElevator('lift-two', 7, 8)
    ];
    const lowerBridge = platforms[3];
    const upperBridge = platforms[4];
    const bridgeStart = lowerBridge.x + lowerBridge.w - 12;
    const bridgeEnd = upperBridge.x + 12;
    const stepCount = 5;
    const span = bridgeEnd - bridgeStart;
    bridge = {
      lowerIndex: 3,
      upperIndex: 4,
      controlX: lowerBridge.x + 150,
      solved: false,
      building: false,
      buildProgress: 0,
      steps: Array.from({ length: stepCount }, (_, index) => {
        const x = bridgeStart + index * (span / stepCount);
        const nextY = lowerBridge.y - ((lowerBridge.y - upperBridge.y) * (index + 1) / stepCount);
        return { x, y: nextY, w: span / stepCount + 4, h: 12, index };
      })
    };
    const lower = platforms[10];
    const upper = platforms[11];
    diagonalLift = {
      id: 'diagonal-lift',
      lowerIndex: 10,
      upperIndex: 11,
      x: lower.x + 142,
      y: lower.y - 12,
      startX: lower.x + 142,
      startY: lower.y - 12,
      endX: upper.x - 34,
      endY: upper.y - 2,
      w: 68,
      h: 13,
      state: 'idle',
      moveProgress: 0,
      quizSolved: false,
      activated: false
    };
  }

  function makeElevator(id, lowerIndex, upperIndex) {
    const lower = platforms[lowerIndex];
    const upper = platforms[upperIndex];
    return {
      id,
      lowerIndex,
      upperIndex,
      x: lower.x + 135,
      y: upper.y - 2,
      topY: upper.y - 2,
      bottomY: lower.y - 3,
      w: 112,
      h: 14,
      controlX: lower.x + 110,
      state: 'upper',
      moveTime: 0,
      activated: false
    };
  }

  function restoreMechanisms(data) {
    if (!data) return;
    if (Array.isArray(data.elevators)) {
      elevators.forEach((lift) => {
        const saved = data.elevators.find((item) => item?.id === lift.id);
        if (!saved) return;
        lift.activated = Boolean(saved.activated);
        lift.state = lift.activated || saved.state === 'upper' ? 'upper' : 'lower';
        lift.y = lift.state === 'upper' ? lift.topY : lift.bottomY;
      });
    }
    if (data.bridgeSolved) {
      bridge.solved = true;
      bridge.buildProgress = 1;
    }
    if (data.diagonalLift) {
      diagonalLift.quizSolved = Boolean(data.diagonalLift.quizSolved);
      // A solved quiz is permanent, but an unfinished ride resumes at the lower dock
      // so the player can board again without answering the question a second time.
      diagonalLift.activated = Boolean(data.diagonalLift.activated);
      diagonalLift.state = diagonalLift.activated ? 'top' : 'idle';
      diagonalLift.x = diagonalLift.activated ? diagonalLift.endX : diagonalLift.startX;
      diagonalLift.y = diagonalLift.activated ? diagonalLift.endY : diagonalLift.startY;
    }
    if (data.trampoline && trampoline) {
      trampoline.moved = Boolean(data.trampoline.moved);
      // Older saves stored a permanent `used` flag; ignore it so the trampoline can be reused.
      trampoline.armed = true;
      trampoline.bounceActive = false;
      trampoline.used = false;
      if (trampoline.moved) trampoline.x = trampoline.targetX;
    } else if (completedCount > 7 && trampoline) {
      // Compatibility with older progress saves.
      trampoline.moved = true;
      trampoline.x = trampoline.targetX;
      trampoline.armed = true;
      trampoline.used = false;
    }
  }

  function renderCheckpointDialog(index) {
    const stage = stages[index];
    $('[data-game-dialog-step]').textContent = `Этап ${index + 1} из ${STAGE_COUNT}`;
    $('[data-game-dialog-title]').textContent = getStageDisplayTitle(stage);
    $('[data-game-dialog-text]').textContent = stage[selectedGender];
  }

  function showCheckpoint(index) {
    // Activation is distinct from merely landing on a platform and from reading the story.
    player.vx = 0;
    player.vy = 0;
    player.ridingMechanic = null;
    lastActivatedCheckpointIndex = index;
    activeCheckpointIndex = index;
    checkpointIndex = index + 1;
    gameState = 'dialog';
    resetInput();
    saveProgress();
    renderCheckpointDialog(index);
    showOverlay('dialog');
    updateProgressUI();
    setStatus(`Контрольная точка ${index + 1} активирована. Прочитай историю и продолжай.`);
    stopLoop();
    drawFrame(performance.now());
    continueButton.focus({ preventScroll: true });
  }

  function continueFromDialog() {
    if (gameState !== 'dialog') return;
    const completedStage = activeCheckpointIndex;
    completedCount = Math.max(completedCount, completedStage + 1);
    activeCheckpointIndex = -1;
    if (completedCount >= STAGE_COUNT) {
      showFinale();
      return;
    }
    gameState = 'playing';
    resetInput();
    saveProgress();
    showOverlay(null);
    updateProgressUI();
    updateActionUI();
    setStatus('Продолжай путь — следующая остановка уже впереди.');
    canvas.focus({ preventScroll: true });
    drawFrame(performance.now());
    startLoop();
  }

  function showFinale() {
    gameState = 'final';
    completedCount = STAGE_COUNT;
    activeCheckpointIndex = -1;
    saveProgress();
    resetInput();
    const finalTitle = selectedGender === 'female' ? 'Выпускница ТвГУ!' : 'Выпускник ТвГУ!';
    $('[data-game-final-title]').textContent = finalTitle;
    $('[data-game-final-text]').textContent = finalCopy[selectedGender];
    showOverlay('final');
    updateProgressUI();
    setStatus(selectedGender === 'female' ? 'Поздравляем! Ты прошла весь путь студентки ТвГУ.' : 'Поздравляем! Ты прошёл весь путь студента ТвГУ.');
    stopLoop();
    finaleFxStartedAt = performance.now();
    finaleFxEndsAt = prefersReducedMotion ? finaleFxStartedAt : finaleFxStartedAt + 3600;
    drawFrame(finaleFxStartedAt);
    startLoop();
    restartButton.focus({ preventScroll: true });
  }

  function replay() {
    finaleFxStartedAt = 0;
    finaleFxEndsAt = 0;
    puzzleSelection = [null, null, null];
    updatePuzzleCells();
    const previousGender = selectedGender;
    try { window.localStorage.removeItem(STORAGE_KEY); } catch (error) { /* ignore */ }
    savedData = null;
    completedCount = 0;
    checkpointIndex = 0;
    lastLandedPlatformIndex = 0;
    lastActivatedCheckpointIndex = -1;
    activeCheckpointIndex = -1;
    selectedGender = previousGender;
    chooseGender(previousGender);
    player = createPlayer();
    trampoline = createTrampoline();
    createMechanisms();
    gameState = 'start';
    resetInput();
    showOverlay('start');
    startButton.hidden = false;
    resumeButton.hidden = true;
    updateProgressUI();
    updateActionUI();
    setStatus('Выбери героя и начни новую историю.');
    drawFrame(performance.now());
    startButton.focus({ preventScroll: true });
  }

  function startFromSelection() {
    if (savedData && (completedCount > 0 || lastActivatedCheckpointIndex >= 0)) {
      try { window.localStorage.removeItem(STORAGE_KEY); } catch (error) { /* ignore */ }
      savedData = null;
    }
    initialiseNewGame();
  }

  function beginPuzzle() {
    player.vx = 0;
    player.vy = 0;
    gameState = 'puzzle';
    updatePuzzleCells();
    if (puzzleFeedback) puzzleFeedback.textContent = 'Выбери цвет для каждой ячейки.';
    resetInput();
    showOverlay('puzzle');
    stopLoop();
    drawFrame(performance.now());
    root.querySelector('[data-puzzle-cell="0"]')?.focus({ preventScroll: true });
  }

  function closePuzzle() {
    if (gameState !== 'puzzle') return;
    gameState = 'playing';
    resetInput();
    showOverlay(null);
    updateActionUI();
    setStatus('Головоломка закрыта. Можешь вернуться к панели в любой момент.');
    canvas.focus({ preventScroll: true });
    drawFrame(performance.now());
    startLoop();
  }

  function closeYearQuiz() {
    if (gameState !== 'quiz') return;
    if (yearInput) yearInput.value = '';
    if (yearFeedback) yearFeedback.textContent = 'Введи год и проверь ответ. Попытки не ограничены.';
    $('[data-game-year-hint]').hidden = true;
    gameState = 'playing';
    resetInput();
    showOverlay(null);
    updateActionUI();
    setStatus('Окно закрыто. Когда будешь готов, снова подойди к механизму.');
    canvas.focus({ preventScroll: true });
    drawFrame(performance.now());
    startLoop();
  }

  function updatePuzzleCells() {
    root.querySelectorAll('[data-puzzle-cell]').forEach((button, index) => {
      const colorIndex = puzzleSelection[index];
      button.classList.remove('is-red', 'is-blue', 'is-yellow', 'is-correct');
      if (colorIndex === null) {
        button.textContent = '?';
        button.setAttribute('aria-label', `${['Первая', 'Вторая', 'Третья'][index]} ячейка: не выбрана`);
      } else {
        const colorNames = ['красный', 'синий', 'жёлтый'];
        const classes = ['is-red', 'is-blue', 'is-yellow'];
        button.classList.add(classes[colorIndex]);
        const isCorrect = colorIndex === index;
        button.textContent = isCorrect ? '✓' : '';
        button.classList.toggle('is-correct', isCorrect);
        button.setAttribute('aria-label', `${['Первая', 'Вторая', 'Третья'][index]} ячейка: ${colorNames[colorIndex]}. ${isCorrect ? 'Цвет совпадает с образцом.' : 'Цвет пока не совпадает с образцом.'} Нажми, чтобы изменить.`);
      }
    });
  }

  function cyclePuzzleCell(index) {
    if (gameState !== 'puzzle') return;
    puzzleSelection[index] = puzzleSelection[index] === null ? 0 : (puzzleSelection[index] + 1) % 3;
    updatePuzzleCells();
    if (puzzleFeedback) puzzleFeedback.textContent = 'Цвет выбран. Можно изменить его нажатием на ячейку.';
  }

  function resetPuzzle() {
    puzzleSelection = [null, null, null];
    updatePuzzleCells();
    if (puzzleFeedback) puzzleFeedback.textContent = 'Последовательность очищена. Попробуй ещё раз.';
  }

  function checkPuzzle() {
    if (gameState !== 'puzzle') return;
    if (puzzleSelection.some((color) => color === null)) {
      if (puzzleFeedback) puzzleFeedback.textContent = 'Заполни все три ячейки.';
      return;
    }
    if (puzzleSelection[0] !== 0 || puzzleSelection[1] !== 1 || puzzleSelection[2] !== 2) {
      if (puzzleFeedback) puzzleFeedback.textContent = 'Не совсем! Сверь цвета с образцом и попробуй снова.';
      return;
    }
    bridge.solved = true;
    bridge.building = true;
    bridge.buildProgress = 0;
    gameState = 'playing';
    resetInput();
    saveProgress();
    showOverlay(null);
    updateActionUI();
    setStatus('Верно! Лестничный переход собран. Путь открыт.');
    canvas.focus({ preventScroll: true });
    drawFrame(performance.now());
    startLoop();
  }

  function openYearQuiz() {
    player.vx = 0;
    player.vy = 0;
    gameState = 'quiz';
    if (yearInput) yearInput.value = '';
    if (yearFeedback) yearFeedback.textContent = 'Введи год и проверь ответ. Попытки не ограничены.';
    $('[data-game-year-hint]').hidden = true;
    resetInput();
    showOverlay('quiz');
    stopLoop();
    drawFrame(performance.now());
    yearInput?.focus({ preventScroll: true });
  }

  function submitYearAnswer() {
    if (gameState !== 'quiz') return;
    const answer = String(yearInput?.value || '').trim().replace(/\s+/g, '');
    if (answer !== '1870') {
      if (yearFeedback) yearFeedback.textContent = 'Это не тот год. Попробуй ещё раз или воспользуйся подсказкой.';
      yearInput?.focus({ preventScroll: true });
      return;
    }
    diagonalLift.quizSolved = true;
    diagonalLift.state = 'moving';
    diagonalLift.moveProgress = 0;
    gameState = 'playing';
    resetInput();
    saveProgress();
    showOverlay(null);
    updateActionUI();
    setStatus('Верно! Платформа начинает подъём.');
    canvas.focus({ preventScroll: true });
    drawFrame(performance.now());
    startLoop();
  }

  function triggerTrampolineBounce() {
    if (!trampoline || !trampoline.armed || !trampoline.moved) return false;
    trampoline.armed = false;
    trampoline.bounceActive = true;
    trampoline.used = true;
    player.onGround = false;
    player.vy = -790;
    player.vx = Math.max(player.vx, 165);
    player.jumpBoostTime = .42;
    player.ridingMechanic = null;
    saveProgress();
    setStatus('Пружина сработала! Двигайся вправо к следующей платформе.');
    return true;
  }

  function updateTrampolineRearm() {
    if (!trampoline || !trampoline.moved || trampoline.armed) return;
    const playerCenter = player.x + player.w / 2;
    const distance = Math.abs(playerCenter - trampoline.x);
    // Airborne means the previous contact has ended; the next landing is a new attempt.
    const hasLeftSpring = !player.onGround || player.platformIndex !== trampoline.platformIndex || distance > 43;
    if (hasLeftSpring) {
      trampoline.armed = true;
      trampoline.bounceActive = false;
      trampoline.used = false;
    }
  }

  function interact() {
    if (gameState !== 'playing') return;
    if (trampoline && !trampoline.moved && !trampoline.moving &&
      checkpointIndex === trampoline.platformIndex + 1 && lastLandedPlatformIndex === trampoline.platformIndex &&
      player.platformIndex === trampoline.platformIndex && Math.abs(player.x - trampoline.sourceX) < 82) {
      trampoline.moving = true;
      trampoline.moveTime = 0;
      updateActionUI();
      setStatus('Батут перемещается к светящемуся маркеру. Держи направление вправо!');
      return;
    }

    const lift = elevators.find((item) =>
      (item.state === 'upper' && checkpointIndex === item.lowerIndex + 1 && player.platformIndex === item.lowerIndex &&
        player.onGround && Math.abs(player.x - item.controlX) < 78) ||
      (item.state === 'lower' && player.ridingMechanic === item.id && player.onGround)
    );
    if (lift) {
      lift.state = lift.state === 'upper' ? 'descending' : 'ascending';
      lift.moveTime = 0;
      saveProgress();
      updateActionUI();
      setStatus(lift.state === 'descending' ? 'Лифт опускается. Подойди к кабине и запрыгни на неё.' : 'Лифт поднимается. Держись на платформе!');
      return;
    }

    if (bridge && !bridge.solved && checkpointIndex === bridge.lowerIndex + 1 &&
      player.platformIndex === bridge.lowerIndex && player.onGround && Math.abs(player.x - bridge.controlX) < 78) {
      beginPuzzle();
      return;
    }

    if (diagonalLift && checkpointIndex === diagonalLift.lowerIndex + 1 &&
      player.ridingMechanic === diagonalLift.id && player.onGround && diagonalLift.state === 'idle') {
      if (diagonalLift.quizSolved) {
        diagonalLift.state = 'moving';
        diagonalLift.moveProgress = 0;
        saveProgress();
        updateActionUI();
        setStatus('Платформа снова поднимается. Вопрос уже решён — можно продолжать!');
      } else {
        openYearQuiz();
      }
    }
  }

  function setInputFromPointers() {
    syncInputState();
  }

  function bindTouchControls() {
    root.querySelectorAll('[data-game-control]').forEach((button) => {
      const control = button.dataset.gameControl;
      if (control === 'action') {
        button.addEventListener('click', interact);
        return;
      }
      button.addEventListener('pointerdown', (event) => {
        if (gameState !== 'playing') return;
        event.preventDefault();
        try { button.setPointerCapture(event.pointerId); } catch (error) { /* capture can be unavailable */ }
        const wasJumping = input.jump;
        activePointers.set(event.pointerId, control);
        if (control === 'jump' && !wasJumping) jumpPressed = true;
        setInputFromPointers();
        button.classList.add('is-pressed');
      });
      const release = (event) => {
        if (!activePointers.has(event.pointerId)) return;
        activePointers.delete(event.pointerId);
        setInputFromPointers();
        const stillPressed = Array.from(activePointers.values()).includes(control);
        button.classList.toggle('is-pressed', stillPressed);
      };
      button.addEventListener('pointerup', release);
      button.addEventListener('pointercancel', release);
      button.addEventListener('lostpointercapture', release);
      button.addEventListener('contextmenu', (event) => event.preventDefault());
    });
  }

  function keyToControl(event) {
    const key = String(event.key || '').toLowerCase();
    const code = event.code || '';
    if (event.key === 'ArrowLeft' || code === 'KeyA' || key === 'a' || key === 'ф') return 'left';
    if (event.key === 'ArrowRight' || code === 'KeyD' || key === 'd' || key === 'в') return 'right';
    if (event.key === 'ArrowUp' || code === 'KeyW' || key === 'w' || key === 'ц' || code === 'Space') return 'jump';
    if (code === 'KeyE' || key === 'e' || key === 'у') return 'action';
    return null;
  }

  function isGameSessionActive() {
    return (isInView || root.contains(document.activeElement)) && ['playing', 'dialog', 'puzzle', 'quiz'].includes(gameState);
  }

  window.addEventListener('keydown', (event) => {
    const control = keyToControl(event);
    const identity = event.code || event.key;
    if (!isGameSessionActive()) return;

    if (blockedKeysUntilRelease.has(identity)) {
      if (control || event.code === 'Space' || event.key.startsWith('Arrow')) event.preventDefault();
      return;
    }

    if (gameState === 'dialog') {
      if (control || event.key === 'Enter' || event.code === 'Space') {
        // A key pressed while a dialog is open stays blocked until its physical release,
        // even when the dialog is closed before keyup arrives.
        blockedKeysUntilRelease.add(identity);
        event.preventDefault();
      }
      if (event.key === 'Enter' && !event.repeat) continueFromDialog();
      else if (event.code === 'Space' && !event.repeat) continueFromDialog();
      return;
    }

    if (gameState === 'puzzle' || gameState === 'quiz') {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (gameState === 'puzzle') closePuzzle();
        else closeYearQuiz();
        return;
      }
      const targetIsInput = event.target instanceof HTMLInputElement;
      const targetIsButton = event.target instanceof HTMLButtonElement;
      const isCaretArrow = targetIsInput && event.key.startsWith('Arrow');
      if (control && !isCaretArrow) blockedKeysUntilRelease.add(identity);
      if ((control === 'jump' && !(event.code === 'Space' && targetIsButton)) || control === 'action' || (event.key.startsWith('Arrow') && !targetIsInput)) event.preventDefault();
      if (gameState === 'quiz' && event.key === 'Enter' && !event.repeat) {
        event.preventDefault();
        submitYearAnswer();
      }
      return;
    }

    if (gameState !== 'playing' || !control) return;
    event.preventDefault();
    if (!isInView) return;
    const wasJumping = input.jump;
    activeKeys.set(identity, control);
    syncInputState();
    if (control === 'jump' && !wasJumping && !event.repeat) jumpPressed = true;
    if (control === 'action' && !event.repeat) interact();
  }, { passive: false });

  window.addEventListener('keyup', (event) => {
    const control = keyToControl(event);
    const identity = event.code || event.key;
    if (blockedKeysUntilRelease.has(identity)) {
      blockedKeysUntilRelease.delete(identity);
      if (isGameSessionActive() && (control || event.code === 'Space' || event.key.startsWith('Arrow'))) event.preventDefault();
      return;
    }
    if (isGameSessionActive() && control) event.preventDefault();
    if (activeKeys.has(identity)) {
      activeKeys.delete(identity);
      syncInputState();
    }
  }, { passive: false });

  window.addEventListener('blur', resetInput);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      resetInput();
      saveProgress();
      stopLoop();
    } else {
      startLoop();
    }
  });
  window.addEventListener('pagehide', saveProgress);

  function setCanvasSize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    width = rect.width;
    height = rect.height;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.8);
    const backingWidth = Math.max(1, Math.round(width * pixelRatio));
    const backingHeight = Math.max(1, Math.round(height * pixelRatio));
    if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
      canvas.width = backingWidth;
      canvas.height = backingHeight;
    }
    renderScale = Math.max(.56, Math.min(width / BASE_WIDTH, height / BASE_HEIGHT));
    viewWidth = width / renderScale;
    viewHeight = height / renderScale;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.imageSmoothingEnabled = false;
    drawFrame(performance.now());
  }

  function startLoop() {
    const finaleActive = gameState === 'final' && finaleFxEndsAt > performance.now();
    if (rafId || (gameState !== 'playing' && !finaleActive) || !isInView || document.hidden) return;
    lastFrameTime = performance.now();
    rafId = window.requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
    lastFrameTime = 0;
  }

  function loop(now) {
    rafId = 0;
    const playing = gameState === 'playing';
    const finaleActive = gameState === 'final' && now <= finaleFxEndsAt;
    if ((!playing && !finaleActive) || !isInView || document.hidden) return;
    const dt = Math.min(.032, Math.max(.001, (now - (lastFrameTime || now)) / 1000));
    lastFrameTime = now;
    if (playing) updateGame(dt);
    drawFrame(now);
    if (gameState === 'playing' || (gameState === 'final' && now < finaleFxEndsAt)) {
      rafId = window.requestAnimationFrame(loop);
    } else {
      finaleFxStartedAt = 0;
      finaleFxEndsAt = 0;
    }
  }

  function updateMechanisms(dt) {
    if (trampoline?.moving) {
      trampoline.moveTime += dt;
      const moveProgress = Math.min(1, trampoline.moveTime / .42);
      const ease = 1 - Math.pow(1 - moveProgress, 3);
      trampoline.x = trampoline.sourceX + (trampoline.targetX - trampoline.sourceX) * ease;
      if (moveProgress >= 1) {
        trampoline.moving = false;
        trampoline.moved = true;
        trampoline.x = trampoline.targetX;
        if (player.onGround && player.platformIndex === trampoline.platformIndex &&
          Math.abs(player.x + player.w / 2 - trampoline.x) < 62) {
          triggerTrampolineBounce();
        }
        saveProgress();
      }
    }

    elevators.forEach((lift) => {
      const previousY = lift.y;
      if (lift.state === 'descending' || lift.state === 'ascending') {
        lift.moveTime += dt;
        const progress = Math.min(1, lift.moveTime / .95);
        const eased = progress * progress * (3 - 2 * progress);
        if (lift.state === 'descending') lift.y = lift.topY + (lift.bottomY - lift.topY) * eased;
        else lift.y = lift.bottomY + (lift.topY - lift.bottomY) * eased;
        if (progress >= 1) {
          if (lift.state === 'descending') lift.state = 'lower';
          else {
            lift.state = 'upper';
            lift.activated = true;
          }
          lift.moveTime = 0;
          saveProgress();
          setStatus(lift.state === 'lower'
            ? 'Лифт на нижней площадке. Запрыгни на кабину и нажми действие.'
            : 'Лифт доставил тебя наверх. Можно продолжать путь!');
        }
      }
      if (player.ridingMechanic === lift.id) {
        player.y += lift.y - previousY;
        player.vy = 0;
        player.onGround = true;
        if (lift.state === 'upper' && lift.activated) player.platformIndex = lift.upperIndex;
        else player.platformIndex = lift.lowerIndex;
      }
    });

    if (bridge?.building) {
      bridge.buildProgress = Math.min(1, bridge.buildProgress + dt / .78);
      if (bridge.buildProgress >= 1) {
        bridge.building = false;
        saveProgress();
        setStatus('Мост восстановлен! Теперь можно перейти на следующую платформу.');
      }
    }

    if (diagonalLift?.state === 'moving') {
      const previousX = diagonalLift.x;
      const previousY = diagonalLift.y;
      diagonalLift.moveProgress = Math.min(1, diagonalLift.moveProgress + dt / 1.15);
      const eased = diagonalLift.moveProgress * diagonalLift.moveProgress * (3 - 2 * diagonalLift.moveProgress);
      diagonalLift.x = diagonalLift.startX + (diagonalLift.endX - diagonalLift.startX) * eased;
      diagonalLift.y = diagonalLift.startY + (diagonalLift.endY - diagonalLift.startY) * eased;
      if (player.ridingMechanic === diagonalLift.id) {
        player.x += diagonalLift.x - previousX;
        player.y += diagonalLift.y - previousY;
        player.vy = 0;
        player.onGround = true;
      }
      if (diagonalLift.moveProgress >= 1) {
        diagonalLift.state = 'top';
        diagonalLift.activated = true;
        diagonalLift.x = diagonalLift.endX;
        diagonalLift.y = diagonalLift.endY;
        if (player.ridingMechanic === diagonalLift.id) player.platformIndex = diagonalLift.upperIndex;
        saveProgress();
        setStatus('Подъём завершён! Ты на верхней платформе. Продолжай путь.');
      }
    }
  }

  function getDynamicPlatforms() {
    const dynamic = elevators.map((lift) => ({
      x: lift.x, y: lift.y, w: lift.w, h: lift.h,
      platformIndex: lift.state === 'upper' && lift.activated ? lift.upperIndex : lift.lowerIndex,
      mechanicId: lift.id
    }));
    if (diagonalLift && diagonalLift.state !== 'top') {
      dynamic.push({
        x: diagonalLift.x, y: diagonalLift.y, w: diagonalLift.w, h: diagonalLift.h,
        platformIndex: diagonalLift.lowerIndex, mechanicId: diagonalLift.id
      });
    } else if (diagonalLift?.state === 'top') {
      dynamic.push({
        x: diagonalLift.x, y: diagonalLift.y, w: diagonalLift.w, h: diagonalLift.h,
        platformIndex: diagonalLift.upperIndex, mechanicId: diagonalLift.id
      });
    }
    if (bridge?.solved && bridge.buildProgress >= 1) {
      bridge.steps.forEach((step) => dynamic.push({
        x: step.x, y: step.y, w: step.w, h: step.h,
        platformIndex: bridge.lowerIndex, mechanicId: null
      }));
    }
    return dynamic;
  }

  function updateGame(dt) {
    const platformBefore = player.platformIndex;
    player.animTime += dt;
    updateMechanisms(dt);

    const direction = Number(input.right) - Number(input.left);
    const speed = 250;
    const desiredVx = direction * speed;
    const horizontalEase = player.onGround ? 15 : 8;
    player.vx += (desiredVx - player.vx) * Math.min(1, dt * horizontalEase);
    if (!direction && Math.abs(player.vx) < 8) player.vx = 0;

    updateTrampolineRearm();
    if (trampoline?.moved && trampoline.armed && player.onGround &&
      player.platformIndex === trampoline.platformIndex && Math.abs(player.x + player.w / 2 - trampoline.x) < 30) {
      triggerTrampolineBounce();
    }

    if (jumpPressed && (player.onGround || player.coyote > 0)) {
      player.vy = -590;
      player.onGround = false;
      player.coyote = 0;
      player.ridingMechanic = null;
    }
    jumpPressed = false;

    if (player.onGround) player.coyote = .1;
    else player.coyote = Math.max(0, player.coyote - dt);
    if (player.jumpBoostTime > 0) player.jumpBoostTime = Math.max(0, player.jumpBoostTime - dt);

    const previousBottom = player.y + player.h;
    player.x += player.vx * dt;
    if (trampoline?.moving && player.onGround && player.platformIndex === trampoline.platformIndex) {
      const currentPlatform = platforms[trampoline.platformIndex];
      player.x = Math.min(player.x, currentPlatform.x + currentPlatform.w - player.w * .5);
    }
    player.x = Math.max(14, Math.min(platforms[STAGE_COUNT - 1].x + platforms[STAGE_COUNT - 1].w + 40, player.x));

    const rider = player.ridingMechanic
      ? getDynamicPlatforms().find((item) => item.mechanicId === player.ridingMechanic)
      : null;
    const ridingStill = Boolean(rider && player.x + player.w * .8 > rider.x && player.x + player.w * .2 < rider.x + rider.w &&
      !jumpPressed);

    if (ridingStill) {
      player.y = rider.y - player.h;
      player.vy = 0;
      player.onGround = true;
      player.platformIndex = rider.platformIndex;
    } else {
      if (player.ridingMechanic) player.ridingMechanic = null;
      player.vy += 1450 * dt;
      player.y += player.vy * dt;
      player.onGround = false;

      let landing = null;
      if (player.vy >= 0) {
        const candidates = platforms.map((platform) => ({
          x: platform.x, y: platform.y, w: platform.w, h: platform.h,
          platformIndex: platform.index, mechanicId: null
        })).concat(getDynamicPlatforms());
        for (const surface of candidates) {
          const overlapsX = player.x + player.w * .48 > surface.x && player.x - player.w * .48 < surface.x + surface.w;
          const crossedTop = previousBottom <= surface.y + 3 && player.y + player.h >= surface.y && player.y + player.h <= surface.y + 28;
          if (overlapsX && crossedTop && (!landing || surface.y < landing.y)) landing = surface;
        }
      }

      if (landing) {
        player.y = landing.y - player.h;
        player.vy = 0;
        player.onGround = true;
        player.platformIndex = landing.platformIndex;
        player.ridingMechanic = landing.mechanicId;
        lastLandedPlatformIndex = Math.max(lastLandedPlatformIndex, landing.platformIndex);
      }
    }

    if (player.y > platforms[Math.max(0, lastActivatedCheckpointIndex)].y + 230) {
      // Falling never advances the checkpoint: respawn only at the last activated story marker.
      const respawnIndex = lastActivatedCheckpointIndex >= 0 ? lastActivatedCheckpointIndex : 0;
      const safe = platforms[respawnIndex];
      player.x = safe.x + 42;
      player.y = safe.y - player.h;
      player.vx = 0;
      player.vy = 0;
      player.onGround = true;
      player.platformIndex = respawnIndex;
      player.ridingMechanic = null;
      lastLandedPlatformIndex = respawnIndex;
      checkpointIndex = Math.max(0, lastActivatedCheckpointIndex + 1);
      if (trampoline && respawnIndex === trampoline.platformIndex && trampoline.moved) {
        trampoline.armed = true;
        trampoline.bounceActive = false;
        trampoline.used = false;
      }
      if (diagonalLift && respawnIndex <= diagonalLift.lowerIndex && checkpointIndex === diagonalLift.lowerIndex + 1 &&
        diagonalLift.state !== 'idle') {
        // Keep the solved history question, but return the ride to its boarding dock after a fall.
        diagonalLift.state = 'idle';
        diagonalLift.activated = false;
        diagonalLift.moveProgress = 0;
        diagonalLift.x = diagonalLift.startX;
        diagonalLift.y = diagonalLift.startY;
        saveProgress();
      }
      setStatus('Ты вернулся к последней активированной контрольной точке. Попробуй ещё раз!');
    }

    if (!player.onGround && direction) player.animTime += dt * .7;
    if (player.onGround && Math.abs(player.vx) < 15) player.animTime *= .99;

    if (player.onGround && player.platformIndex === checkpointIndex && checkpointIndex < STAGE_COUNT) {
      const platform = platforms[checkpointIndex];
      const sphereX = checkpointWorldX(platform);
      const nearSphere = Math.abs(player.x - sphereX) < 27 && Math.abs((player.y + player.h) - platform.y) < 9;
      if (nearSphere) {
        showCheckpoint(checkpointIndex);
        return;
      }
    }

    if (platformBefore !== player.platformIndex) updateActionUI();
    updateActionUI();
    const desiredCameraX = Math.max(0, player.x - viewWidth * .33);
    const desiredCameraY = player.y - viewHeight * .62;
    camera.x += (desiredCameraX - camera.x) * Math.min(1, dt * 5);
    camera.y += (desiredCameraY - camera.y) * Math.min(1, dt * 5);
  }

  function drawFrame(now = 0) {
    if (!ctx || !width || !height) return;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.scale(renderScale, renderScale);
    const stageIndex = gameState === 'start' ? 0 : Math.min(STAGE_COUNT - 1, Math.max(0, player.platformIndex || checkpointIndex));
    drawBackground(now, stageIndex);
    drawCity(now, stageIndex);
    drawAmbientParticles(now, stageIndex);
    drawWorld(now, stageIndex);
    if (gameState === 'final') drawFinaleEffects(now);
    ctx.restore();
  }

  function drawBackground(now, stageIndex) {
    const season = stages[stageIndex]?.season || 'summer';
    const palettes = {
      summer: ['#9edcf0', '#6fb8dc', '#d8e9d8'],
      autumn: ['#e9c79d', '#c68e86', '#f0d5a3'],
      winter: ['#b8d7ec', '#7eacd1', '#dce8f0'],
      spring: ['#bce3d3', '#86c2bf', '#e5e9c7']
    };
    const colors = palettes[season] || palettes.summer;
    const gradient = ctx.createLinearGradient(0, 0, 0, viewHeight);
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(.68, colors[1]);
    gradient.addColorStop(1, colors[2]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, viewWidth, viewHeight);

    const sunX = viewWidth * .78 - camera.x * .025;
    const sunY = viewHeight * .19 - camera.y * .035;
    ctx.fillStyle = season === 'winter' ? 'rgba(255,255,255,.55)' : 'rgba(255,244,190,.75)';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 5; i += 1) {
      const cloudDrift = prefersReducedMotion ? 0 : (now * .006) % 1200;
      const cloudX = ((i * 238 - camera.x * .12 + cloudDrift) % (viewWidth + 180)) - 90;
      const cloudY = 62 + (i % 3) * 54 - camera.y * .02;
      drawCloud(cloudX, cloudY, .72 + (i % 2) * .22);
    }
  }

  function drawCloud(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(255,255,255,.47)';
    ctx.fillRect(0, 10, 78, 16);
    ctx.fillRect(14, 0, 25, 16);
    ctx.fillRect(36, 4, 25, 16);
    ctx.restore();
  }

  function drawCity(now, stageIndex) {
    const season = stages[stageIndex]?.season || 'summer';
    const horizon = Math.round(viewHeight * .35 - camera.y * .115);
    const farOffset = ((camera.x * .12) % 206 + 206) % 206;
    const nearOffset = ((camera.x * .24) % 236 + 236) % 236;

    // Distant city blocks form a continuous skyline with varied historic roofs and façades.
    for (let index = -1; index < Math.ceil(viewWidth / 206) + 2; index += 1) {
      const style = ((index + 17) % 6 + 6) % 6;
      const x = Math.round(index * 206 - farOffset - 20);
      const width = 206 + (style % 3) * 5;
      const height = 88 + ((style * 23 + 31) % 48);
      drawCityBuilding(x, horizon + 145, width, height, style, season, true);
    }

    const riverY = Math.round(horizon + 147);
    ctx.fillStyle = season === 'winter' ? '#83b2ca' : season === 'autumn' ? '#4d91ad' : '#438eae';
    ctx.fillRect(0, riverY, viewWidth, 59);
    ctx.fillStyle = 'rgba(217,243,250,.34)';
    for (let index = 0; index < 17; index += 1) {
      const x = ((index * 91 - camera.x * .31 + (prefersReducedMotion ? 0 : now * .009)) % (viewWidth + 100) + viewWidth + 100) % (viewWidth + 100) - 50;
      const y = riverY + 9 + (index % 4) * 12;
      ctx.fillRect(Math.round(x), y, 22 + (index % 5) * 7, 2);
      if (index % 3 === 0) ctx.fillRect(Math.round(x + 13), y + 4, 17, 1);
    }

    // Stone bridge with a shallow arch, parapet and regularly spaced piers.
    const bridgeLeft = Math.round(viewWidth * .31 - camera.x * .23);
    const bridgeWidth = Math.round(viewWidth * .43);
    const bridgeY = riverY + 22;
    ctx.fillStyle = '#778493';
    ctx.fillRect(bridgeLeft, bridgeY - 10, bridgeWidth, 10);
    ctx.fillStyle = '#c9c4b5';
    ctx.fillRect(bridgeLeft, bridgeY - 13, bridgeWidth, 4);
    ctx.fillStyle = '#5c6877';
    for (let index = 0; index < 4; index += 1) {
      const pierX = bridgeLeft + 22 + index * (bridgeWidth / 4);
      ctx.fillRect(Math.round(pierX), bridgeY - 2, 9, 25);
      ctx.fillStyle = '#9b9b91';
      ctx.fillRect(Math.round(pierX - 2), bridgeY + 19, 13, 4);
      ctx.fillStyle = '#5c6877';
    }
    ctx.fillStyle = '#d7d0bc';
    ctx.fillRect(bridgeLeft + 8, bridgeY - 17, bridgeWidth - 16, 3);
    for (let index = 0; index < 11; index += 1) {
      const railX = bridgeLeft + 15 + index * ((bridgeWidth - 30) / 10);
      ctx.fillRect(Math.round(railX), bridgeY - 26, 2, 13);
    }

    // Promenade and embankment connect the city to the river instead of leaving objects suspended.
    const promenadeY = riverY + 58;
    ctx.fillStyle = '#766f67';
    ctx.fillRect(0, promenadeY, viewWidth, 10);
    ctx.fillStyle = '#c7bca6';
    ctx.fillRect(0, promenadeY, viewWidth, 4);
    ctx.fillStyle = '#9b8e7c';
    ctx.fillRect(0, promenadeY + 10, viewWidth, 9);
    ctx.fillStyle = '#596d73';
    ctx.fillRect(0, promenadeY + 19, viewWidth, 3);

    // A connected row of old-town blocks, small shops and civic façades stands behind the promenade.
    for (let index = -1; index < Math.ceil(viewWidth / 236) + 2; index += 1) {
      const style = ((index + 23) % 7 + 7) % 7;
      const x = Math.round(index * 236 - nearOffset - 24);
      const width = 236 + (style % 3) * 7;
      const height = 77 + ((style * 19 + 27) % 43);
      drawCityBuilding(x, promenadeY + 1, width, height, style + 1, season, false);
    }

    // Trees and street furniture sit on the promenade line and share its ground plane.
    for (let index = -1; index < Math.ceil(viewWidth / 178) + 2; index += 1) {
      const x = Math.round(index * 178 - (camera.x * .34 % 178));
      if (index % 2 === 0) drawTree(x + 55, promenadeY + 3, season, .68 + (index % 3) * .08);
      else drawStreetLamp(x + 75, promenadeY + 2);
    }

    const roadY = promenadeY + 30;
    ctx.fillStyle = season === 'winter' ? '#68757b' : '#4d5963';
    ctx.fillRect(0, roadY, viewWidth, viewHeight - roadY);
    ctx.fillStyle = '#c5b9a2';
    ctx.fillRect(0, roadY, viewWidth, 5);
    ctx.fillStyle = 'rgba(245,226,183,.76)';
    for (let index = 0; index < Math.ceil(viewWidth / 132) + 1; index += 1) {
      ctx.fillRect(Math.round(index * 132 - (camera.x * .52 % 132)), roadY + 28, 54, 3);
    }
    ctx.fillStyle = '#8c8171';
    ctx.fillRect(0, roadY + 49, viewWidth, 4);

    // Slightly lower the contrast of the urban layers so playable surfaces read first.
    // The sky and clouds remain untouched; platforms and gameplay objects are drawn afterwards.
    ctx.fillStyle = 'rgba(18, 35, 54, .13)';
    ctx.fillRect(0, Math.max(0, horizon + 34), viewWidth, Math.max(0, viewHeight - horizon - 34));
  }

  function drawCityBuilding(x, baseY, width, height, style, season, distant) {
    const palettes = season === 'winter'
      ? [['#c6d1d2', '#8e9da8', '#51677e', '#e2e8e7'], ['#b6c8d0', '#879baa', '#4b647a', '#dce4e4'], ['#d3d4ca', '#969b9b', '#586e82', '#e8e7dc']]
      : season === 'autumn'
        ? [['#dfc9aa', '#9d7969', '#485b72', '#efd9ae'], ['#d4b8a4', '#956e67', '#48546a', '#e9c89b'], ['#d9d0b1', '#9b8872', '#4d6074', '#eddaa9']]
        : season === 'spring'
          ? [['#e3d6c1', '#a28c78', '#4e667b', '#e9dfc9'], ['#cdd7cf', '#8c9a8f', '#4c6877', '#e5e7d8'], ['#dfcbb5', '#987b6b', '#52677b', '#f0dfc2']]
          : [['#e5d4b8', '#a48670', '#425b73', '#f0dfc0'], ['#d8c6b0', '#8c8173', '#4b6075', '#e9dbbd'], ['#d7d9ce', '#8a9994', '#4b687d', '#e7e8d9']];
    const palette = palettes[style % palettes.length];
    const [wall, trim, windowColor, highlight] = palette;
    const left = Math.round(x);
    const top = Math.round(baseY - height);
    const w = Math.round(width);
    const h = Math.round(height);

    ctx.fillStyle = distant ? 'rgba(27,51,75,.22)' : 'rgba(27,45,63,.32)';
    ctx.fillRect(left + 5, top + 6, w, h);
    ctx.fillStyle = wall;
    ctx.fillRect(left, top + 8, w, h - 8);
    ctx.fillStyle = highlight;
    ctx.fillRect(left + 4, top + 11, w - 8, 3);
    ctx.fillStyle = trim;
    ctx.fillRect(left - 2, top + 6, w + 4, 6);
    ctx.fillRect(left, baseY - 8, w, 8);

    // Roof silhouettes vary from merchant-house mansards to pitched tiled roofs.
    ctx.fillStyle = style % 3 === 0 ? '#596879' : style % 3 === 1 ? '#695b58' : '#6a6d69';
    if (style % 3 === 0) {
      ctx.fillRect(left - 5, top + 1, w + 10, 7);
      ctx.fillRect(left + 8, top - 7, w - 16, 8);
    } else {
      ctx.beginPath();
      ctx.moveTo(left - 5, top + 9);
      ctx.lineTo(left + Math.round(w * .24), top - 9);
      ctx.lineTo(left + Math.round(w * .72), top - 9);
      ctx.lineTo(left + w + 5, top + 9);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#9b8472';
      ctx.fillRect(left + 5, top + 7, w - 10, 3);
    }

    const columns = Math.max(3, Math.floor(w / 32));
    const rows = h > 95 ? 2 : 1;
    const gap = w / columns;
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const wx = Math.round(left + column * gap + gap * .31);
        const wy = Math.round(top + 20 + row * 31 + (row === 1 ? 1 : 0));
        const ww = Math.max(7, Math.round(gap * .37));
        const wh = distant ? 13 : 17;
        ctx.fillStyle = '#594f4b';
        ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
        ctx.fillStyle = windowColor;
        ctx.fillRect(wx, wy, ww, wh);
        ctx.fillStyle = 'rgba(210,232,241,.62)';
        ctx.fillRect(wx + 2, wy + 2, Math.max(2, ww - 4), 2);
        ctx.fillStyle = 'rgba(35,58,79,.62)';
        ctx.fillRect(wx + Math.floor(ww / 2), wy, 1, wh);
        ctx.fillRect(wx, wy + Math.floor(wh / 2), ww, 1);
        ctx.fillStyle = trim;
        ctx.fillRect(wx - 3, wy + wh + 2, ww + 6, 2);
      }
    }

    // Shopfronts, entry doors and awnings ground each block along the same street line.
    if (!distant) {
      const doorX = Math.round(left + w * .5 - 8);
      ctx.fillStyle = '#3e4c59';
      ctx.fillRect(doorX, baseY - 31, 16, 23);
      ctx.fillStyle = '#a9c5c8';
      ctx.fillRect(doorX + 3, baseY - 28, 10, 11);
      ctx.fillStyle = '#806b56';
      ctx.fillRect(left + 5, baseY - 28, 24, 4);
      ctx.fillRect(left + w - 29, baseY - 28, 24, 4);
      if (style % 2 === 0) {
        ctx.fillStyle = '#9c4f56';
        ctx.fillRect(left + 2, baseY - 42, 39, 5);
        ctx.fillRect(left + w - 42, baseY - 42, 39, 5);
        ctx.fillStyle = '#e5bf83';
        ctx.fillRect(left + 5, baseY - 36, 34, 3);
        ctx.fillRect(left + w - 39, baseY - 36, 34, 3);
      }
    }
    if (style % 7 === 5) {
      ctx.fillStyle = '#655b56';
      ctx.fillRect(left + Math.floor(w * .47), top - 27, 16, 24);
      ctx.fillRect(left + Math.floor(w * .44), top - 31, 22, 5);
      ctx.fillStyle = '#d7c3a2';
      ctx.fillRect(left + Math.floor(w * .49), top - 22, 4, 10);
    }
  }

  function drawStreetLamp(x, groundY) {
    const sx = Math.round(x);
    const gy = Math.round(groundY);
    ctx.fillStyle = '#394c5d';
    ctx.fillRect(sx - 2, gy - 48, 4, 48);
    ctx.fillRect(sx - 9, gy - 48, 18, 3);
    ctx.fillRect(sx - 6, gy - 57, 12, 10);
    ctx.fillStyle = '#ffdf9a';
    ctx.fillRect(sx - 4, gy - 55, 8, 6);
    ctx.fillStyle = 'rgba(255,221,151,.15)';
    ctx.fillRect(sx - 10, gy - 58, 20, 2);
  }

  function drawTree(x, y, season, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#765c4b';
    ctx.fillRect(-4, -43, 9, 44);
    const leaf = season === 'autumn' ? '#bd8054' : season === 'winter' ? '#91b2c5' : season === 'spring' ? '#79b98c' : '#4d9870';
    ctx.fillStyle = leaf;
    ctx.fillRect(-24, -67, 45, 28);
    ctx.fillRect(-17, -80, 31, 20);
    ctx.fillRect(-29, -57, 14, 18);
    ctx.fillRect(8, -58, 18, 19);
    if (season === 'autumn') {
      ctx.fillStyle = '#e6bd67';
      ctx.fillRect(-13, -71, 5, 5);
      ctx.fillRect(9, -55, 5, 5);
    }
    if (season === 'spring') {
      ctx.fillStyle = '#f2c5d5';
      ctx.fillRect(-15, -72, 5, 5);
      ctx.fillRect(9, -62, 5, 5);
    }
    ctx.restore();
  }

  function drawAmbientParticles(now, stageIndex) {
    const season = stages[stageIndex]?.season || 'summer';
    if (prefersReducedMotion || season === 'summer') return;
    const count = season === 'winter' ? 16 : 10;
    const color = season === 'winter' ? 'rgba(255,255,255,.78)' : season === 'autumn' ? 'rgba(224,150,77,.82)' : 'rgba(255,214,224,.8)';
    ctx.fillStyle = color;
    for (let i = 0; i < count; i += 1) {
      const x = (i * 83 + Math.sin(now * .0007 + i) * 16 + (now * .012 * (i % 2 ? 1 : -1))) % viewWidth;
      const y = (i * 59 + (now * (season === 'winter' ? .025 : .035))) % viewHeight;
      const size = season === 'winter' ? 3 : 4;
      ctx.fillRect((x + viewWidth) % viewWidth, y, size, size);
    }
  }

  function drawWorld(now, stageIndex) {
    for (const platform of platforms) {
      const screenX = platform.x - camera.x;
      const screenY = platform.y - camera.y;
      if (screenX < -300 || screenX > viewWidth + 300 || screenY < -220 || screenY > viewHeight + 180) continue;
      drawStageArtwork(platform, now);
      drawPlatform(platform);
      drawCheckpoint(platform, now);
    }

    if (trampoline && trampoline.platformIndex >= Math.max(0, stageIndex - 2) && trampoline.platformIndex <= stageIndex + 2) {
      drawTrampoline(trampoline);
    }
    elevators.forEach((lift) => {
      if (lift.lowerIndex >= stageIndex - 2 && lift.lowerIndex <= stageIndex + 2) drawElevator(lift, now);
    });
    if (bridge && bridge.lowerIndex >= stageIndex - 2 && bridge.lowerIndex <= stageIndex + 2) drawBridge(bridge);
    if (diagonalLift && diagonalLift.lowerIndex >= stageIndex - 2 && diagonalLift.lowerIndex <= stageIndex + 2) drawDiagonalLift(diagonalLift);

    drawPlayer(now);
  }

  function drawPlatform(platform) {
    const x = Math.round(platform.x - camera.x);
    const y = Math.round(platform.y - camera.y);
    const [main, top, trim] = platform.palette;

    // Dark silhouette and compact drop shadow separate the walkable surface from the city.
    ctx.fillStyle = 'rgba(7, 20, 38, .44)';
    ctx.fillRect(x + 3, y + 15, platform.w - 6, 9);
    ctx.fillStyle = '#263d58';
    ctx.fillRect(x - 2, y - 2, platform.w + 4, platform.h + 3);

    ctx.fillStyle = main;
    ctx.fillRect(x, y, platform.w, platform.h);
    ctx.fillStyle = top;
    ctx.fillRect(x, y, platform.w, 7);
    ctx.fillStyle = '#f1f3ce';
    ctx.fillRect(x + 1, y, platform.w - 2, 2);
    ctx.fillStyle = trim;
    ctx.fillRect(x + 8, y + 7, 14, 4);
    ctx.fillRect(x + platform.w - 31, y + 7, 17, 4);
    ctx.fillStyle = 'rgba(255,255,255,.42)';
    ctx.fillRect(x + 32, y + 2, 34, 2);
    ctx.fillStyle = 'rgba(14,38,61,.46)';
    for (let i = 0; i < 5; i += 1) ctx.fillRect(x + 36 + i * 36, y + 12, 13, 2);
  }

  function drawCheckpoint(platform, now) {
    const x = Math.round(checkpointWorldX(platform) - camera.x);
    const y = Math.round(platform.y - 49 - camera.y);
    const pulse = 1 + Math.sin(now * .004 + platform.index) * .08;
    const colors = platform.index === 12 ? ['#ffe7a0', '#fff8d5'] : ['#75ecff', '#e7ffff'];
    ctx.fillStyle = 'rgba(79,222,255,.13)';
    ctx.fillRect(x - 18 * pulse, y - 18 * pulse, 36 * pulse, 36 * pulse);
    ctx.fillStyle = colors[0];
    ctx.fillRect(x - 5, y - 12, 10, 24);
    ctx.fillRect(x - 12, y - 5, 24, 10);
    ctx.fillStyle = colors[1];
    ctx.fillRect(x - 3, y - 9, 6, 18);
    ctx.fillRect(x - 9, y - 3, 18, 6);
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    ctx.fillRect(x - 2, y - 2, 4, 4);
  }

  function drawTrampoline(gameTrampoline) {
    const x = Math.round(gameTrampoline.x - camera.x);
    const y = Math.round(gameTrampoline.y - camera.y);
    const platform = platforms[gameTrampoline.platformIndex];
    const targetX = gameTrampoline.targetX - camera.x;
    const targetY = platform.y - camera.y;
    if (!gameTrampoline.moved) {
      ctx.fillStyle = 'rgba(255,233,127,.23)';
      ctx.fillRect(targetX - 18, targetY - 27, 38, 7);
      ctx.fillStyle = 'rgba(255,245,189,.7)';
      ctx.fillRect(targetX - 14, targetY - 24, 30, 2);
    }
    ctx.fillStyle = '#415a89';
    ctx.fillRect(x - 25, y - 4, 50, 9);
    ctx.fillStyle = gameTrampoline.moved ? '#ffcb78' : '#74d9f3';
    ctx.fillRect(x - 24, y - 9, 48, 7);
    ctx.fillStyle = '#e7faff';
    ctx.fillRect(x - 18, y - 11, 36, 3);
    ctx.fillStyle = '#263d6a';
    ctx.fillRect(x - 19, y + 5, 5, 10);
    ctx.fillRect(x + 14, y + 5, 5, 10);
    if (gameTrampoline.moved) {
      ctx.fillStyle = 'rgba(255,219,125,.65)';
      ctx.fillRect(x - 30, y - 19, 60, 2);
    }
  }

  function drawStageArtwork(platform, now) {
    const x = Math.round(platform.x - camera.x);
    const screenY = Math.round(platform.y - camera.y);
    const i = platform.index;
    drawStageEnvironment(platform);
    const signOffset = (i === 0 || i === STAGE_COUNT - 1) ? 288 : (i === 2 || i === 7) ? 244 : 166;
    const signTitle = getStageDisplayTitle(stages[i]);
    const signHeight = i === 0 ? 78 : 64;
    drawStageSign(x + 4, screenY - signOffset, signTitle, platform.w - 8, signHeight);
    // Artwork helpers receive screen-space X and world-space ground Y.
    switch (i) {
      case 0: drawUniversity(x, platform.y, platform.w); break;
      case 1: drawClassroom(x + 48, platform.y, now); break;
      case 2: drawCommunity(x + 38, platform.y, now); break;
      case 3: drawConcert(x + 42, platform.y, now); break;
      case 4: drawExam(x + 46, platform.y); break;
      case 5: drawAchievements(x + 44, platform.y); break;
      case 6: drawSummerBreak(x + 44, platform.y, now); break;
      case 7: drawProjects(x + 42, platform.y, now); break;
      case 8: drawPractice(x + 45, platform.y, now); break;
      case 9: drawConference(x + 40, platform.y); break;
      case 10: drawCareer(x + 38, platform.y, now); break;
      case 11: drawFinalPractice(x + 40, platform.y, now); break;
      case 12: drawGraduation(x, platform.y, now, platform.w); break;
      default: break;
    }
  }

  function drawStageEnvironment(platform) {
    const themes = [
      ['#dac9aa', '#8e6e60', '#c4e3e8'], ['#b5d7d2', '#477783', '#e4f0e2'],
      ['#d7c6df', '#80638d', '#f0d7a4'], ['#8c6b91', '#d56a83', '#f5bc70'],
      ['#c5d5e0', '#6f849b', '#f3e8c8'], ['#d2dfc1', '#789b79', '#f0cf88'],
      ['#cce2c8', '#6e9c79', '#ffe08a'], ['#c4d9e3', '#557c9c', '#9cdbec'],
      ['#d8d1c4', '#826e5c', '#8ec7d8'], ['#cadbe7', '#607f9e', '#e6d49a'],
      ['#e1d7c6', '#6a7891', '#8ec7d8'], ['#c6d6e2', '#5a6e8b', '#e5c88c'],
      ['#f0dfc0', '#9d6f7a', '#f7d98f']
    ];
    const [wall, trim, accent] = themes[platform.index] || themes[0];
    const x = Math.round(platform.x - camera.x);
    const y = Math.round(platform.y - camera.y);
    const w = platform.w;
    // Low-contrast pixel-art room frames help each platform read as a cohesive place.
    ctx.fillStyle = 'rgba(9,27,64,.10)';
    ctx.fillRect(x + 4, y - 122, w - 8, 118);
    ctx.fillStyle = wall;
    ctx.globalAlpha = .23;
    ctx.fillRect(x + 8, y - 116, w - 16, 5);
    ctx.fillRect(x + 8, y - 116, 5, 104);
    ctx.fillRect(x + w - 13, y - 116, 5, 104);
    ctx.globalAlpha = 1;
    ctx.fillStyle = trim;
    ctx.fillRect(x + 8, y - 15, w - 16, 3);
    ctx.fillStyle = accent;
    ctx.globalAlpha = .58;
    ctx.fillRect(x + 20, y - 111, 28, 4);
    ctx.fillRect(x + w - 48, y - 111, 28, 4);
    ctx.globalAlpha = 1;
  }

  function drawStageSign(x, y, title, width = PLATFORM_WIDTH - 8, height = 64) {
    const signWidth = Math.max(150, width);
    const signHeight = height;
    ctx.fillStyle = 'rgba(9,27,64,.92)';
    ctx.fillRect(x, y, signWidth, signHeight);
    ctx.fillStyle = 'rgba(151,222,255,.9)';
    ctx.fillRect(x + 4, y + 6, 3, signHeight - 12);
    ctx.fillRect(x + signWidth - 7, y + 6, 3, signHeight - 12);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5fbff';

    const explicitLines = String(title).toUpperCase().split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const hasExplicitBreaks = explicitLines.length > 1;
    const words = String(title).toUpperCase().replace(/\r?\n/g, ' ').split(/\s+/);
    const groups = [];
    for (let index = 0; index < words.length; index += 1) {
      const word = words[index];
      // Keep short Russian prepositions and conjunctions attached to the following word.
      if (word.length <= 2 && index < words.length - 1) {
        groups.push(`${word} ${words[index + 1]}`);
        index += 1;
      } else groups.push(word);
    }

    const maxWidth = signWidth - 22;
    let fontSize = 18;
    let lines = [];
    while (fontSize >= 14) {
      ctx.font = `bold ${fontSize}px ui-monospace,monospace`;
      if (hasExplicitBreaks) {
        lines = explicitLines.slice();
      } else {
        lines = [];
        let line = '';
        groups.forEach((group) => {
          const candidate = line ? `${line} ${group}` : group;
          if (line && ctx.measureText(candidate).width > maxWidth) {
            lines.push(line);
            line = group;
          } else line = candidate;
        });
        if (line) lines.push(line);
      }
      if (lines.length <= 3 && lines.every((item) => ctx.measureText(item).width <= maxWidth)) break;
      fontSize -= 1;
    }
    const visibleLines = lines.slice(0, 3);
    const lineHeight = Math.min(20, Math.max(16, Math.round(fontSize * 1.08)));
    const startY = y + signHeight / 2 - ((visibleLines.length - 1) * lineHeight) / 2;
    visibleLines.forEach((text, index) => ctx.fillText(text, x + signWidth / 2, startY + index * lineHeight, maxWidth));
    ctx.textAlign = 'left';
  }

  function drawElevator(lift, now) {
    const x = Math.round(lift.x - camera.x);
    const y = Math.round(lift.y - camera.y);
    const top = Math.round(lift.topY - camera.y);
    const bottom = Math.round(lift.bottomY - camera.y);
    ctx.fillStyle = 'rgba(20,45,79,.28)';
    ctx.fillRect(x + 9, top + 5, 5, Math.max(5, bottom - top));
    ctx.fillRect(x + lift.w - 14, top + 5, 5, Math.max(5, bottom - top));
    ctx.fillStyle = '#4b6888';
    ctx.fillRect(x + 7, top + 4, 4, Math.max(5, bottom - top));
    ctx.fillRect(x + lift.w - 11, top + 4, 4, Math.max(5, bottom - top));
    ctx.fillStyle = '#91b7d0';
    ctx.fillRect(x + 3, y - 10, lift.w - 6, 12);
    ctx.fillStyle = '#315b83';
    ctx.fillRect(x, y - 4, lift.w, 12);
    ctx.fillStyle = '#d1f4ff';
    ctx.fillRect(x + 5, y - 9, lift.w - 10, 4);
    ctx.fillStyle = '#6bd9f4';
    ctx.fillRect(x + 8, y - 1, 7, 5);
    ctx.fillRect(x + lift.w - 15, y - 1, 7, 5);
    ctx.fillStyle = '#f7d77f';
    ctx.fillRect(x + lift.w / 2 - 3, y - 23, 6, 6);
    const controlX = Math.round(lift.controlX - camera.x);
    const controlY = Math.round(platforms[lift.lowerIndex].y - camera.y);
    ctx.fillStyle = '#344f76';
    ctx.fillRect(controlX - 9, controlY - 30, 18, 30);
    ctx.fillStyle = '#8edcf0';
    ctx.fillRect(controlX - 6, controlY - 25, 12, 10);
    ctx.fillStyle = lift.state === 'upper' ? '#f5cb70' : '#77e1ca';
    ctx.fillRect(controlX - 3, controlY - 10, 6, 6);
    ctx.fillStyle = 'rgba(10,36,71,.85)';
    ctx.fillRect(x + 18, y - 19, lift.w - 36, 9);
    ctx.fillStyle = '#eafaff';
    ctx.font = 'bold 7px ui-monospace,monospace';
    const indicator = lift.state === 'descending' ? '↓' : lift.state === 'ascending' ? '↑' : lift.state === 'lower' ? 'E' : '↕';
    ctx.fillText(indicator, x + lift.w / 2 - 2, y - 12);
    if (lift.state === 'descending' || lift.state === 'ascending') {
      ctx.fillStyle = 'rgba(117,226,255,.85)';
      ctx.fillRect(x + lift.w / 2 - 1, Math.min(top, bottom) + ((now * .08) % Math.max(1, bottom - top)), 2, 8);
    }
  }

  function drawBridge(gameBridge) {
    const lower = platforms[gameBridge.lowerIndex];
    const upper = platforms[gameBridge.upperIndex];
    const startX = lower.x + lower.w - 12 - camera.x;
    const endX = upper.x + 12 - camera.x;
    const lowerY = lower.y - camera.y;
    const upperY = upper.y - camera.y;
    ctx.fillStyle = '#526b88';
    ctx.fillRect(startX - 7, lowerY - 5, 11, 18);
    ctx.fillRect(endX - 4, upperY - 5, 11, 18);
    const panelX = Math.round(gameBridge.controlX - camera.x);
    ctx.fillStyle = '#344f76';
    ctx.fillRect(panelX - 10, lowerY - 31, 20, 29);
    ctx.fillStyle = '#9bdbeb';
    ctx.fillRect(panelX - 7, lowerY - 26, 14, 11);
    ctx.fillStyle = gameBridge.solved ? '#76e0bd' : '#e8c86f';
    ctx.fillRect(panelX - 3, lowerY - 10, 6, 5);
    if (gameBridge.solved) {
      ctx.save();
      ctx.globalAlpha = Math.max(.18, gameBridge.buildProgress);
      gameBridge.steps.forEach((step, index) => {
        const x = Math.round(step.x - camera.x);
        const y = Math.round(step.y - camera.y + (1 - gameBridge.buildProgress) * 34);
        ctx.fillStyle = index % 2 ? '#547c9a' : '#658aa3';
        ctx.fillRect(x, y, step.w, 12);
        ctx.fillStyle = '#b7e5ea';
        ctx.fillRect(x + 2, y, step.w - 4, 3);
        ctx.fillStyle = '#e3ca83';
        ctx.fillRect(x + 7, y + 7, 12, 3);
      });
      ctx.restore();
      if (gameBridge.buildProgress >= 1) return;
    }
    const middleX = (startX + endX) / 2;
    ctx.fillStyle = '#607994';
    ctx.fillRect(startX, lowerY - 7, Math.max(10, middleX - startX - 13), 9);
    ctx.fillRect(middleX + 13, upperY - 7, Math.max(10, endX - middleX - 13), 9);
    ctx.fillStyle = '#e2c47a';
    ctx.fillRect(startX + 4, lowerY - 11, Math.max(5, middleX - startX - 22), 3);
    ctx.fillRect(middleX + 18, upperY - 11, Math.max(5, endX - middleX - 22), 3);
    ctx.fillStyle = '#f2d67b';
    ctx.fillRect(middleX - 6, Math.min(lowerY, upperY) - 25, 12, 12);
    ctx.fillStyle = '#fff3c8';
    ctx.fillRect(middleX - 2, Math.min(lowerY, upperY) - 21, 4, 4);
  }

  function drawDiagonalLift(lift) {
    const x = lift.x - camera.x;
    const y = lift.y - camera.y;
    const startX = lift.startX - camera.x;
    const startY = lift.startY - camera.y;
    const endX = lift.endX - camera.x;
    const endY = lift.endY - camera.y;
    ctx.strokeStyle = '#617f9f';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(startX + lift.w / 2, startY + 13);
    ctx.lineTo(endX + lift.w / 2, endY + 13);
    ctx.stroke();
    ctx.strokeStyle = '#b8e4ed';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(startX + lift.w / 2, startY + 8);
    ctx.lineTo(endX + lift.w / 2, endY + 8);
    ctx.stroke();
    ctx.fillStyle = '#385d84';
    ctx.fillRect(Math.round(x), Math.round(y), lift.w, lift.h);
    ctx.fillStyle = '#7dd7ec';
    ctx.fillRect(Math.round(x + 4), Math.round(y - 4), lift.w - 8, 5);
    ctx.fillStyle = '#e9faff';
    ctx.fillRect(Math.round(x + 13), Math.round(y + 4), 8, 3);
    ctx.fillRect(Math.round(x + lift.w - 21), Math.round(y + 4), 8, 3);
    ctx.fillStyle = '#ffdb83';
    ctx.fillRect(Math.round(x + lift.w / 2 - 4), Math.round(y - 14), 8, 6);
  }

  function drawUniversity(platformX, ground, platformWidth) {
    const groundY = Math.round(ground - camera.y);
    const spriteScaleWidth = Math.min(platformWidth - 34, platformWidth * .93, 500);
    // The source PNG has transparent padding around the painted façade. Crop it at render
    // time and retain the original source-pixel scale, so the visible base sits on the platform.
    const sourceCrop = { x: 4, y: 78, w: 1568, h: 555 };
    const buildingWidth = spriteScaleWidth * sourceCrop.w / 1600;
    const buildingHeight = spriteScaleWidth * sourceCrop.h / 1600;
    const buildingX = Math.round(platformX + (platformWidth - buildingWidth) / 2);
    const buildingY = Math.round(groundY - buildingHeight);

    if (universitySprite.complete && universitySprite.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        universitySprite,
        sourceCrop.x, sourceCrop.y, sourceCrop.w, sourceCrop.h,
        buildingX, buildingY, buildingWidth, buildingHeight
      );
    } else {
      // Lightweight fallback while the transparent building sprite is loading.
      ctx.fillStyle = '#e3d8c3';
      ctx.fillRect(buildingX + 12, groundY - 165, buildingWidth - 24, 161);
      ctx.fillStyle = '#536579';
      ctx.fillRect(buildingX + 8, groundY - 168, buildingWidth - 16, 7);
      for (let row = 0; row < 3; row += 1) {
        for (let column = 0; column < 11; column += 1) {
          const wx = buildingX + 24 + column * ((buildingWidth - 48) / 11);
          const wy = groundY - 145 + row * 45;
          ctx.fillStyle = '#495b71'; ctx.fillRect(wx, wy, 18, 30);
          ctx.fillStyle = '#8bb3c5'; ctx.fillRect(wx + 3, wy + 3, 12, 24);
        }
      }
      ctx.fillStyle = '#624d43';
      ctx.fillRect(platformX + platformWidth / 2 - 17, groundY - 49, 34, 45);
    }

    // A restrained contact line makes the façade visibly meet the platform surface.
    ctx.fillStyle = 'rgba(29, 42, 55, .34)';
    ctx.fillRect(Math.round(buildingX + 5), groundY - 2, Math.max(1, Math.round(buildingWidth - 10)), 2);

    // Steps, lamps and low planters make the façade feel grounded on the campus platform.
    const center = platformX + platformWidth / 2;
    ctx.fillStyle = '#b8aa91';
    ctx.fillRect(Math.round(center - 42), groundY - 8, 84, 5);
    ctx.fillStyle = '#e6dbc5';
    ctx.fillRect(Math.round(center - 34), groundY - 13, 68, 5);
    ctx.fillRect(Math.round(center - 26), groundY - 18, 52, 5);
    for (const side of [-1, 1]) {
      const lampX = Math.round(center + side * (buildingWidth * .43));
      ctx.fillStyle = '#3c4d5c';
      ctx.fillRect(lampX - 2, groundY - 57, 4, 54);
      ctx.fillRect(lampX - 8, groundY - 58, 16, 4);
      ctx.fillStyle = '#ffe5a0';
      ctx.fillRect(lampX - 4, groundY - 65, 8, 8);
      ctx.fillStyle = 'rgba(255,225,155,.22)';
      ctx.fillRect(lampX - 9, groundY - 67, 18, 2);
      const planterX = Math.round(center + side * (platformWidth * .44));
      ctx.fillStyle = '#7b624e';
      ctx.fillRect(planterX - 17, groundY - 10, 34, 10);
      ctx.fillStyle = '#4d956c';
      ctx.fillRect(planterX - 13, groundY - 21, 26, 12);
      ctx.fillRect(planterX - 8, groundY - 27, 16, 8);
    }
  }

  function drawClassroom(x, ground, now) {
    const y = ground - camera.y;
    ctx.fillStyle = '#285a66'; ctx.fillRect(x + 4, y - 76, 80, 39);
    ctx.fillStyle = '#7ac3bd'; ctx.fillRect(x + 8, y - 71, 72, 29);
    ctx.fillStyle = '#f8ebc9'; ctx.font = 'bold 7px monospace'; ctx.fillText('ЛЕКЦИЯ', x + 23, y - 58);
    ctx.fillStyle = '#a87d58'; ctx.fillRect(x + 2, y - 22, 56, 8); ctx.fillRect(x + 8, y - 14, 5, 14); ctx.fillRect(x + 47, y - 14, 5, 14);
    ctx.fillStyle = '#d6d8df'; ctx.fillRect(x + 15, y - 34, 18, 10);
    drawAvatar(ctx, x + 103, y, 'female', 'idle', now, 0);
    drawAvatar(ctx, x + 150, y, 'male', 'idle', now, 1);
    ctx.fillStyle = '#dbbd81'; ctx.fillRect(x + 119, y - 12, 16, 9);
    ctx.fillStyle = '#6389a4'; ctx.fillRect(x + 128, y - 16, 12, 6);
  }

  function drawCommunity(x, ground, now) {
    const y = ground - camera.y;
    ctx.fillStyle = '#e7e8ef'; ctx.fillRect(x + 5, y - 84, 5, 65); ctx.fillRect(x + 5, y - 84, 48, 5); ctx.fillRect(x + 47, y - 84, 5, 24);
    ctx.fillStyle = '#d84b58'; ctx.fillRect(x + 43, y - 63, 16, 5); ctx.fillRect(x + 55, y - 58, 5, 11);
    ctx.fillStyle = '#f0a25d'; ctx.fillRect(x + 70, y - 15, 11, 11); ctx.fillStyle = '#fff1cb'; ctx.fillRect(x + 74, y - 11, 3, 3);
    ctx.fillStyle = '#68a9c7'; ctx.fillRect(x + 98, y - 37, 17, 22); ctx.fillStyle = '#d8f3ff'; ctx.fillRect(x + 103, y - 45, 7, 9); ctx.fillRect(x + 109, y - 52, 4, 9);
    ctx.fillStyle = '#d47a92'; ctx.fillRect(x + 135, y - 61, 20, 7); ctx.fillRect(x + 143, y - 54, 4, 21);
    ctx.fillStyle = '#e35d7c'; ctx.fillRect(x + 159, y - 78, 6, 6); ctx.fillRect(x + 171, y - 78, 6, 6); ctx.fillRect(x + 162, y - 72, 12, 5); ctx.fillRect(x + 166, y - 67, 4, 4);
    drawAvatar(ctx, x + 177, y, 'male', 'idle', now, 2);
    ctx.fillStyle = '#f6d06d'; ctx.fillRect(x + 185, y - 92, 8, 8); ctx.fillRect(x + 181, y - 88, 16, 3);
  }

  function drawConcert(x, ground, now) {
    const y = ground - camera.y;
    ctx.fillStyle = '#5c477e'; ctx.fillRect(x + 3, y - 68, 150, 66);
    ctx.fillStyle = '#d56a83'; ctx.fillRect(x + 3, y - 68, 150, 7);
    ctx.fillStyle = '#f5b963'; ctx.fillRect(x + 12, y - 87, 17, 17); ctx.fillRect(x + 127, y - 87, 17, 17);
    ctx.fillStyle = '#8f80c9'; ctx.fillRect(x + 18, y - 57, 9, 22); ctx.fillRect(x + 131, y - 57, 9, 22);
    ctx.fillStyle = '#202b4f'; ctx.fillRect(x + 46, y - 30, 13, 29); ctx.fillRect(x + 101, y - 30, 13, 29);
    ctx.fillStyle = '#6dd9ef'; ctx.fillRect(x + 47, y - 34, 11, 4); ctx.fillRect(x + 102, y - 34, 11, 4);
    drawAvatar(ctx, x + 78, y, 'female', 'walk', now, 2);
    ctx.fillStyle = '#f7df92'; ctx.fillRect(x + 72, y - 59, 2, 9); ctx.fillRect(x + 68, y - 55, 10, 2);
    ctx.fillStyle = '#f3a1c0'; ctx.fillRect(x + 90, y - 77, 4, 4); ctx.fillRect(x + 112, y - 82, 4, 4); ctx.fillRect(x + 38, y - 75, 4, 4);
  }

  function drawExam(x, ground) {
    const y = ground - camera.y;
    drawBookStack(x + 7, y - 2, 3);
    ctx.fillStyle = '#e6e5d6'; ctx.fillRect(x + 69, y - 74, 34, 34);
    ctx.fillStyle = '#b65059'; ctx.fillRect(x + 75, y - 67, 22, 5);
    ctx.fillStyle = '#647da2'; ctx.fillRect(x + 75, y - 56, 22, 3); ctx.fillRect(x + 75, y - 48, 15, 3);
    ctx.fillStyle = '#f2e7bc'; ctx.fillRect(x + 117, y - 40, 35, 29);
    ctx.fillStyle = '#4d6380'; ctx.fillRect(x + 126, y - 59, 15, 17);
    ctx.fillStyle = '#efc3d0'; ctx.fillRect(x + 127, y - 55, 13, 3);
    ctx.fillStyle = '#f4f8fc'; ctx.fillRect(x + 161, y - 86, 3, 5); ctx.fillRect(x + 174, y - 46, 3, 5); ctx.fillRect(x + 52, y - 96, 3, 5);
  }

  function drawAchievements(x, ground) {
    const y = ground - camera.y;
    ctx.fillStyle = '#b88637'; ctx.fillRect(x + 8, y - 51, 35, 35); ctx.fillRect(x + 1, y - 48, 8, 16); ctx.fillRect(x + 42, y - 48, 8, 16);
    ctx.fillStyle = '#ffdf86'; ctx.fillRect(x + 20, y - 64, 12, 14); ctx.fillRect(x + 18, y - 54, 16, 5);
    ctx.fillStyle = '#f3ecd5'; ctx.fillRect(x + 71, y - 72, 54, 53); ctx.fillStyle = '#a3c6d6'; ctx.fillRect(x + 77, y - 65, 41, 5); ctx.fillStyle = '#c76e8d'; ctx.fillRect(x + 77, y - 53, 25, 4); ctx.fillRect(x + 77, y - 44, 34, 4);
    drawTree(x + 158, y, 'spring', .67);
    ctx.fillStyle = '#efb6ca'; ctx.fillRect(x + 153, y - 65, 5, 5); ctx.fillRect(x + 171, y - 53, 5, 5);
  }

  function drawSummerBreak(x, ground, now) {
    const y = ground - camera.y;
    ctx.fillStyle = '#ffda76'; ctx.fillRect(x + 17, y - 103, 27, 27); ctx.fillRect(x + 25, y - 111, 11, 43); ctx.fillRect(x + 9, y - 95, 43, 11);
    drawTree(x + 103, y, 'summer', .96);
    ctx.fillStyle = '#7e614a'; ctx.fillRect(x + 134, y - 24, 49, 5); ctx.fillRect(x + 139, y - 19, 5, 19); ctx.fillRect(x + 174, y - 19, 5, 19);
    ctx.fillStyle = '#d0a76e'; ctx.fillRect(x + 131, y - 28, 55, 5);
    ctx.fillStyle = '#70b7d4'; ctx.fillRect(x + 73, y - 17, 14, 13);
    ctx.fillStyle = '#e9f7ff'; ctx.fillRect(x + 77, y - 13, 7, 3);
    if (Math.sin(now * .002) > .3) { ctx.fillStyle = '#fff1a7'; ctx.fillRect(x + 51, y - 84, 4, 4); }
  }

  function drawProjects(x, ground, now) {
    const y = ground - camera.y;
    ctx.fillStyle = '#3e536d'; ctx.fillRect(x + 10, y - 65, 74, 48);
    ctx.fillStyle = '#8bd5e7'; ctx.fillRect(x + 15, y - 60, 64, 37);
    ctx.fillStyle = '#315f91'; ctx.fillRect(x + 27, y - 50, 38, 21);
    ctx.fillStyle = '#d5f6ff'; ctx.fillRect(x + 31, y - 47, 28, 3); ctx.fillRect(x + 31, y - 40, 20, 3);
    ctx.fillStyle = '#687b9d'; ctx.fillRect(x + 6, y - 15, 83, 6); ctx.fillRect(x + 20, y - 9, 54, 8);
    ctx.fillStyle = '#b7863d'; ctx.fillRect(x + 109, y - 40, 25, 25); ctx.fillRect(x + 104, y - 18, 35, 4);
    ctx.fillStyle = '#f6d57f'; ctx.fillRect(x + 117, y - 50, 9, 12);
    drawAvatar(ctx, x + 166, y, 'female', 'walk', now, 1);
  }

  function drawPractice(x, ground, now) {
    const y = ground - camera.y;
    ctx.fillStyle = '#765b4a'; ctx.fillRect(x + 4, y - 30, 104, 8); ctx.fillRect(x + 12, y - 22, 7, 22); ctx.fillRect(x + 96, y - 22, 7, 22);
    ctx.fillStyle = '#384f71'; ctx.fillRect(x + 25, y - 79, 45, 45); ctx.fillStyle = '#8fd2e3'; ctx.fillRect(x + 30, y - 74, 35, 34); ctx.fillStyle = '#f3e7c4'; ctx.fillRect(x + 35, y - 68, 23, 3); ctx.fillRect(x + 35, y - 60, 16, 3);
    ctx.fillStyle = '#e2d7bf'; ctx.fillRect(x + 77, y - 48, 21, 17); ctx.fillStyle = '#b68c64'; ctx.fillRect(x + 80, y - 44, 15, 9);
    drawAvatar(ctx, x + 157, y, 'male', 'idle', now, 2);
  }

  function drawConference(x, ground) {
    const y = ground - camera.y;
    ctx.fillStyle = '#365675'; ctx.fillRect(x + 4, y - 91, 90, 55);
    ctx.fillStyle = '#d9eff5'; ctx.fillRect(x + 10, y - 85, 78, 43);
    ctx.fillStyle = '#5c91bd'; ctx.fillRect(x + 17, y - 76, 20, 25); ctx.fillRect(x + 43, y - 68, 9, 17); ctx.fillRect(x + 57, y - 78, 23, 27);
    ctx.fillStyle = '#d17b83'; ctx.fillRect(x + 112, y - 48, 30, 38); ctx.fillRect(x + 108, y - 52, 38, 6);
    ctx.fillStyle = '#f2e6c8'; ctx.fillRect(x + 118, y - 43, 18, 5);
    ctx.fillStyle = '#718aa7'; ctx.fillRect(x + 149, y - 70, 38, 46); ctx.fillStyle = '#dce9f3'; ctx.fillRect(x + 154, y - 65, 28, 34);
    ctx.fillStyle = '#9b7fb6'; ctx.fillRect(x + 159, y - 58, 5, 22); ctx.fillRect(x + 168, y - 52, 5, 16); ctx.fillRect(x + 177, y - 61, 4, 25);
  }

  function drawCareer(x, ground, now) {
    const y = ground - camera.y;
    ctx.fillStyle = '#e9e3d3'; ctx.fillRect(x + 3, y - 83, 92, 64);
    ctx.fillStyle = '#2c4f79'; ctx.fillRect(x + 3, y - 83, 92, 13);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 7px sans-serif'; ctx.fillText('КАРЬЕРА', x + 29, y - 74);
    ctx.fillStyle = '#82b8cf'; ctx.fillRect(x + 15, y - 59, 30, 28); ctx.fillRect(x + 54, y - 59, 30, 28);
    ctx.fillStyle = '#fff'; ctx.fillRect(x + 20, y - 54, 20, 4); ctx.fillRect(x + 59, y - 54, 20, 4);
    ctx.fillStyle = '#77583d'; ctx.fillRect(x + 111, y - 37, 33, 25); ctx.fillStyle = '#bf9a61'; ctx.fillRect(x + 115, y - 42, 25, 6); ctx.fillRect(x + 124, y - 34, 8, 3);
    drawAvatar(ctx, x + 169, y, 'male', 'idle', now, 1);
  }

  function drawFinalPractice(x, ground, now) {
    const y = ground - camera.y;
    ctx.fillStyle = '#534e66'; ctx.fillRect(x + 7, y - 73, 79, 48);
    ctx.fillStyle = '#b8dbe5'; ctx.fillRect(x + 13, y - 67, 67, 36);
    ctx.fillStyle = '#526e9e'; ctx.fillRect(x + 20, y - 58, 23, 20); ctx.fillStyle = '#dceaff'; ctx.fillRect(x + 24, y - 54, 15, 3); ctx.fillRect(x + 24, y - 47, 12, 3);
    ctx.fillStyle = '#705847'; ctx.fillRect(x + 1, y - 21, 92, 7); ctx.fillRect(x + 10, y - 14, 6, 14); ctx.fillRect(x + 77, y - 14, 6, 14);
    ctx.fillStyle = '#efe5cc'; ctx.fillRect(x + 107, y - 57, 33, 33); ctx.fillStyle = '#b96b77'; ctx.fillRect(x + 113, y - 50, 21, 4); ctx.fillRect(x + 113, y - 41, 18, 3); ctx.fillRect(x + 113, y - 34, 22, 3);
    drawAvatar(ctx, x + 168, y, 'female', 'idle', now, 0);
  }

  function drawGraduation(x, ground, now, platformWidth) {
    const y = ground - camera.y;
    drawUniversity(x, ground, platformWidth);

    // A restrained festive arch and warm lights frame the same university façade.
    const center = x + platformWidth / 2;
    ctx.fillStyle = '#f3d996';
    ctx.fillRect(Math.round(x + 18), y - 111, 5, 107);
    ctx.fillRect(Math.round(x + platformWidth - 23), y - 111, 5, 107);
    ctx.fillRect(Math.round(x + 18), y - 116, Math.round(platformWidth - 36), 7);
    ctx.fillStyle = '#d56f84';
    for (let index = 0; index < 13; index += 1) {
      const flagX = Math.round(x + 35 + index * (platformWidth - 70) / 12);
      ctx.fillRect(flagX, y - 109 + (index % 2) * 2, 4, 12);
      ctx.fillStyle = '#f6d078';
      ctx.fillRect(flagX + 1, y - 96 + (index % 2) * 2, 2, 3);
      ctx.fillStyle = '#d56f84';
    }

    // Seven distinct pixel graduates gather in front of the building.
    const robeColors = ['#253b65', '#344c76', '#4d3e6e', '#2c5361', '#5a3f59', '#34435d', '#4b536b'];
    for (let index = 0; index < 7; index += 1) {
      const graduateX = x + 84 + index * ((platformWidth - 168) / 6);
      drawGraduate(graduateX, y, now, index, robeColors[index]);
    }

    drawGraduationConfetti(x, y, platformWidth, now);
    // Small diploma and bouquet details complete the foreground composition.
    ctx.fillStyle = '#f6e8c8';
    ctx.fillRect(Math.round(x + 24), y - 35, 18, 14);
    ctx.fillStyle = '#d9b866';
    ctx.fillRect(Math.round(x + 28), y - 31, 10, 2);
    ctx.fillStyle = '#e27f96';
    ctx.fillRect(Math.round(x + platformWidth - 46), y - 34, 5, 7);
    ctx.fillRect(Math.round(x + platformWidth - 40), y - 39, 5, 8);
    ctx.fillRect(Math.round(x + platformWidth - 34), y - 33, 5, 7);
  }

  function drawGraduate(centerX, feetY, now, variant, robeColor) {
    const sway = prefersReducedMotion ? 0 : Math.round(Math.sin(now * .0024 + variant * .8) * 1.2);
    const faceGender = variant % 2 ? 'female' : 'male';
    drawAvatar(ctx, centerX, feetY, faceGender, 'idle', now, variant % 3, .88);
    const y = Math.round(feetY + sway);
    const x = Math.round(centerX);
    ctx.fillStyle = robeColor;
    ctx.fillRect(x - 10, y - 35, 20, 28);
    ctx.fillRect(x - 14, y - 31, 6, 15);
    ctx.fillRect(x + 8, y - 31, 6, 15);
    ctx.fillRect(x - 12, y - 11, 24, 8);
    ctx.fillStyle = '#e9d8bd';
    ctx.fillRect(x - 2, y - 33, 4, 24);
    ctx.fillStyle = variant % 2 ? '#c96d83' : '#e1bd70';
    ctx.fillRect(x - 1, y - 29, 2, 17);
    ctx.fillStyle = '#26354d';
    ctx.fillRect(x - 10, y - 4, 8, 3);
    ctx.fillRect(x + 2, y - 4, 8, 3);
    // Square academic cap with a tiny tassel; all seven use slightly different variants.
    ctx.fillStyle = '#202f4a';
    ctx.fillRect(x - 10, y - 53, 20, 4);
    ctx.fillRect(x - 7, y - 57, 14, 4);
    ctx.fillStyle = '#d9bd73';
    ctx.fillRect(x + 7, y - 52, 2, 9);
    ctx.fillRect(x + 5, y - 44, 5, 2);
  }

  function drawGraduationConfetti(x, groundY, platformWidth, now) {
    if (prefersReducedMotion) return;
    const colors = ['#f5c85f', '#ed8298', '#85d4e5', '#a6d58b', '#d7a8ec', '#fff0c6'];
    const cycle = 2500;
    for (let index = 0; index < 30; index += 1) {
      const age = (now + index * 113) % cycle;
      if (age > 1700) continue;
      const progress = age / 1700;
      const spread = ((index * 47) % Math.max(1, platformWidth - 40)) + 20;
      const drift = Math.sin(age * .004 + index * 1.7) * (8 + progress * 13);
      const px = Math.round(x + spread + drift);
      const py = Math.round(groundY - 130 - progress * (105 + (index % 4) * 9));
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(Math.sin(age * .006 + index) * .75);
      ctx.fillStyle = colors[index % colors.length];
      ctx.fillRect(-2, -3, 4, 6);
      ctx.restore();
    }
  }

  function drawFinaleEffects(now) {
    if (!finaleFxStartedAt || now > finaleFxEndsAt || prefersReducedMotion) return;
    const elapsed = now - finaleFxStartedAt;
    const colors = ['#ffe18a', '#ff8fa8', '#8edfff', '#a8e8b4', '#d6a8ef', '#fff4d2'];
    const bursts = [
      { at: 180, x: viewWidth * .24, y: viewHeight * .26 },
      { at: 760, x: viewWidth * .76, y: viewHeight * .23 },
      { at: 1450, x: viewWidth * .5, y: viewHeight * .18 }
    ];
    bursts.forEach((burst, burstIndex) => {
      const age = elapsed - burst.at;
      if (age < 0 || age > 1050) return;
      const progress = age / 1050;
      const radius = 8 + progress * 54;
      for (let index = 0; index < 18; index += 1) {
        const angle = (Math.PI * 2 * index) / 18 + burstIndex * .13;
        const px = burst.x + Math.cos(angle) * radius;
        const py = burst.y + Math.sin(angle) * radius;
        ctx.globalAlpha = 1 - progress;
        ctx.fillStyle = colors[(index + burstIndex) % colors.length];
        ctx.fillRect(Math.round(px), Math.round(py), 4, 4);
        if (index % 3 === 0) ctx.fillRect(Math.round(px + 2), Math.round(py + 4), 2, 3);
      }
    });
    if (elapsed < 2800) {
      for (let index = 0; index < 34; index += 1) {
        const age = (elapsed + index * 79) % 1900;
        const progress = age / 1900;
        const px = (index * 67 + Math.sin(age * .004 + index) * 12) % viewWidth;
        const py = -8 + progress * (viewHeight * .72) + (index % 5) * 5;
        ctx.globalAlpha = .9 * (1 - progress * .45);
        ctx.fillStyle = colors[index % colors.length];
        ctx.fillRect(Math.round(px), Math.round(py), 3 + index % 2, 5);
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawBookStack(x, y, count) {
    const colors = ['#d76f7f', '#6798bd', '#e7bc67', '#6d9d86'];
    for (let i = 0; i < count; i += 1) {
      const yy = y - i * 9;
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(x + (i % 2) * 4, yy - 8, 49 - (i % 2) * 4, 8);
      ctx.fillStyle = 'rgba(255,255,255,.65)';
      ctx.fillRect(x + 7, yy - 6, 29, 2);
    }
  }

  function drawAvatar(context, centerX, feetY, gender, pose, time, variant = 0, scale = 1, facing = 1) {
    context.save();
    context.translate(Math.round(centerX), Math.round(feetY));
    context.scale(scale * facing, scale);
    const bob = !prefersReducedMotion && pose === 'idle' ? Math.round(Math.sin(time * .003 + variant) * 1.2) : 0;
    context.translate(0, bob);
    const palettes = [
      { top: '#397bb1', trim: '#8fd6e7', pants: '#34466c', hair: '#382f38', skin: '#e8b58c', shoe: '#f3f5ef' },
      { top: '#c86b83', trim: '#f4b9c9', pants: '#41405e', hair: '#51372f', skin: '#f0c39b', shoe: '#f8f2eb' },
      { top: '#4c8b78', trim: '#b5e3c9', pants: '#3e5267', hair: '#302c39', skin: '#dca77f', shoe: '#eff5ee' }
    ];
    const colors = palettes[variant % palettes.length];
    const isFemale = gender === 'female';
    const swing = prefersReducedMotion ? 0 : pose === 'walk' ? Math.round(Math.sin(time * .018 + variant) * 4) : pose === 'jump' ? -2 : 0;
    // Backpack and silhouette
    context.fillStyle = '#9f6b58'; context.fillRect(-15, -39, 7, 20); context.fillRect(-15, -37, 9, 4);
    // Legs
    context.fillStyle = colors.pants;
    context.fillRect(-9, -24, 8, 15 + Math.max(0, swing));
    context.fillRect(2, -24, 8, 15 + Math.max(0, -swing));
    // Shoes
    context.fillStyle = colors.shoe;
    context.fillRect(-11 + Math.max(0, swing), -9, 12, 5);
    context.fillRect(1 + Math.max(0, -swing), -9, 12, 5);
    context.fillStyle = '#35445f';
    context.fillRect(-10 + Math.max(0, swing), -4, 11, 2);
    context.fillRect(2 + Math.max(0, -swing), -4, 11, 2);
    // Torso / hoodie
    context.fillStyle = colors.top;
    context.fillRect(-12, -43, 24, 21);
    context.fillRect(-14, -39, 5, 15);
    context.fillRect(9, -39, 5, 15);
    context.fillStyle = colors.trim;
    context.fillRect(-4, -40, 8, 3);
    context.fillRect(-2, -33, 4, 8);
    // Arms
    context.fillStyle = colors.skin;
    const armShift = prefersReducedMotion ? 0 : pose === 'walk' ? Math.round(Math.sin(time * .018 + variant + Math.PI) * 3) : pose === 'jump' ? -5 : 0;
    context.fillRect(-16, -36 + armShift, 5, 13);
    context.fillRect(11, -36 - armShift, 5, 13);
    context.fillRect(-16, -24 + armShift, 5, 4);
    context.fillRect(11, -24 - armShift, 5, 4);
    // Neck and face
    context.fillStyle = colors.skin; context.fillRect(-4, -49, 8, 7);
    context.fillRect(-9, -61, 18, 14);
    context.fillRect(-7, -64, 14, 4);
    // Hair
    context.fillStyle = colors.hair;
    if (isFemale) {
      context.fillRect(-10, -66, 20, 7);
      context.fillRect(-11, -62, 4, 17);
      context.fillRect(7, -62, 5, 19);
      context.fillRect(-7, -69, 13, 4);
    } else {
      context.fillRect(-10, -67, 20, 7);
      context.fillRect(-8, -71, 15, 5);
      context.fillRect(6, -63, 4, 4);
    }
    // Face details
    context.fillStyle = '#35405a';
    context.fillRect(-5, -57, 2, 2); context.fillRect(4, -57, 2, 2);
    context.fillStyle = '#b86d67'; context.fillRect(-1, -51, 3, 1);
    // Collar / jacket seam
    context.fillStyle = 'rgba(255,255,255,.52)'; context.fillRect(-1, -42, 2, 3);
    context.restore();
  }

  function drawPlayer(now) {
    const screenX = Math.round(player.x - camera.x);
    const screenY = Math.round(player.y + player.h - camera.y);
    ctx.fillStyle = 'rgba(15,35,63,.22)';
    ctx.fillRect(screenX - 15, screenY - 2, 30, 4);
    const pose = !player.onGround ? 'jump' : Math.abs(player.vx) > 28 ? 'walk' : 'idle';
    drawAvatar(ctx, screenX, screenY, selectedGender, pose, now, 0, 1, player.vx < -15 ? -1 : 1);
  }

  function drawCharacterPreviews() {
    root.querySelectorAll('[data-character-preview]').forEach((preview) => {
      const previewCtx = preview.getContext('2d');
      if (!previewCtx) return;
      previewCtx.clearRect(0, 0, preview.width, preview.height);
      previewCtx.imageSmoothingEnabled = false;
      previewCtx.fillStyle = 'rgba(124,198,231,.08)';
      previewCtx.fillRect(0, 0, preview.width, preview.height);
      drawAvatar(previewCtx, preview.width / 2, preview.height - 2, preview.dataset.characterPreview, 'idle', 240, preview.dataset.characterPreview === 'female' ? 1 : 0, .78);
    });
  }

  const resizeObserver = new ResizeObserver(setCanvasSize);
  resizeObserver.observe(canvas);
  if ('IntersectionObserver' in window) {
    const visibilityObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        isInView = entry.isIntersecting && entry.intersectionRatio > .08;
        if (isInView) startLoop();
        else {
          resetInput();
          stopLoop();
        }
      });
    }, { threshold: [0, .04, .2] });
    visibilityObserver.observe(root);
  } else {
    isInView = true;
  }

  root.querySelectorAll('[data-player-choice]').forEach((button) => {
    button.addEventListener('click', () => chooseGender(button.dataset.playerChoice));
  });
  startButton.addEventListener('click', startFromSelection);
  resumeButton.addEventListener('click', resumeGame);
  continueButton.addEventListener('click', continueFromDialog);
  closeDialogButton.addEventListener('click', continueFromDialog);
  restartButton.addEventListener('click', replay);
  bindTouchControls();
  root.querySelectorAll('[data-puzzle-cell]').forEach((button) => {
    button.addEventListener('click', () => cyclePuzzleCell(Number(button.dataset.puzzleCell)));
  });
  $('[data-puzzle-reset]').addEventListener('click', resetPuzzle);
  $('[data-puzzle-check]').addEventListener('click', checkPuzzle);
  $('[data-game-close-puzzle]').addEventListener('click', closePuzzle);
  $('[data-game-close-quiz]').addEventListener('click', closeYearQuiz);
  $('[data-game-year-hint-button]').addEventListener('click', () => {
    const hint = $('[data-game-year-hint]');
    hint.hidden = !hint.hidden;
  });
  $('[data-game-year-submit]').addEventListener('click', submitYearAnswer);
  yearInput?.addEventListener('input', () => {
    const cleaned = yearInput.value.replace(/\D/g, '').slice(0, 4);
    if (yearInput.value !== cleaned) yearInput.value = cleaned;
  });

  if (savedData) {
    selectedGender = savedData.gender;
    completedCount = savedData.completed;
    lastActivatedCheckpointIndex = savedData.lastActivatedCheckpointIndex;
    checkpointIndex = Math.max(0, lastActivatedCheckpointIndex + 1);
    chooseGender(selectedGender);
    if (completedCount > 0 || lastActivatedCheckpointIndex >= 0) {
      resumeButton.hidden = false;
      resumeButton.textContent = completedCount >= STAGE_COUNT ? 'Посмотреть финал' : 'Продолжить прохождение';
      startButton.textContent = 'Начать заново';
    }
  }

  trampoline = createTrampoline();
  createMechanisms();
  player = createPlayer();
  updateProgressUI();
  drawCharacterPreviews();
  setCanvasSize();
  showOverlay('start');
  setStatus(savedData?.completed ? 'У тебя уже есть сохранённый прогресс — можешь продолжить.' : 'Выбери персонажа и отправляйся в путешествие.');
})();

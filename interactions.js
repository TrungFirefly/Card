(() => {
  const hand = document.querySelector('.hand');
  const playerDeck = document.querySelector('.player-deck');
  const handCount = document.getElementById('playerHandCount');
  const enemyHand = document.querySelector('.enemy-hand');
  const enemyHandCount = document.querySelector('.enemy-hand-count');
  const toast = document.getElementById('toast');
  const endTurnBtn = document.getElementById('endTurnBtn');
  const playerSlots = [...document.querySelectorAll('.arena .player-front .slot, .arena .player-back .slot')];
  const enemyFrontSlots = [...document.querySelectorAll('.arena .enemy-front .slot')];
  const enemyBackSlots = [...document.querySelectorAll('.arena .enemy-back .slot')];
  const allEnemySlots = [...enemyFrontSlots, ...enemyBackSlots];
  if (!hand || !playerDeck || !toast || !playerSlots.length) return;

  /* ================= Cấu hình Kỹ Năng ================= */
  const FIREFLY_BASE_SKILLS = [
    { kind:'basic', pos:'tl', iconFile:'Tiên Phong/Firefly/firefly4.png', title:'TẤN CÔNG THƯỜNG', name:'Chỉ Lệnh: Lực Đẩy Bùng Phát', cost:0, targetMode:'single_enemy', desc:'Gây ST Hỏa cho 1 kẻ địch.' },
    { kind:'combat', pos:'tr', iconFile:'Tiên Phong/Firefly/firefly5.png', title:'CHIẾN KỸ', name:'Chỉ Lệnh: Oanh Tạc Trên Không', cost:45, targetMode:'blast_enemy', desc:'Gây ST Hỏa cho tối đa 3 kẻ địch; mục tiêu ở giữa nhận thêm 15% ST.' }
  ];
  const FIREFLY_EMPOWERED_SKILLS = [
    { kind:'empowered-basic', pos:'tl', iconFile:'Tiên Phong/Firefly/firefly1.png', title:'TẤN CÔNG THƯỜNG', name:'Đom Đóm IV - Nhát Chém Kích Nổ', cost:0, targetMode:'single_enemy', desc:'Gây ST Hỏa bằng 20% HP tối đa của mục tiêu + 85% ATK của Firefly.' },
    { kind:'empowered-combat', pos:'tr', iconFile:'Tiên Phong/Firefly/firefly2.png', title:'CHIẾN KỸ', name:'Đom Đóm IV - Sao Chết Quá Tải', cost:45, targetMode:'blast_enemy', desc:'Gây ST Hỏa cho tối đa 3 kẻ địch bằng 30% HP tối đa của mỗi mục tiêu + 150% ATK Firefly; gắn Giảm giáp.' }
  ];
  const FIREFLY_SUPPORT_SKILL = {
    kind:'support', pos:'bl', iconFile:'Tiên Phong/Firefly/firefly3.png', title:'KỸ NĂNG HỖ TRỢ',
    name:'Thiêu Đốt Giới Hạn', cost:35, targetMode:'self',
    desc:'Tiêu 20% HP tối đa của thẻ, tăng 20% ST gây ra duy trì 3 hiệp.'
  };
  const FIREFLY_ULTIMATE_SKILL = {
    kind:'ultimate', pos:'br', iconFile:'Tiên Phong/Firefly/Ultimate.png', title:'TỐI THƯỢNG',
    name:'Đom Đóm IV - Sao Chết Quá Tải', cost:0, isUltimate:true,
    desc:'Vào trạng thái Cường Hóa 3 hiệp, tăng 120% sát thương gây ra; tiêu diệt kẻ địch hồi 45% HP tối đa.'
  };
  function fireflySkillSet(card) {
    const support = { ...FIREFLY_SUPPORT_SKILL, isLocked:Number(card.dataset.buffTurns || 0) > 0, cooldown:Number(card.dataset.buffTurns || 0) };
    if (Number(card.dataset.ultTurns || 0) > 0) return [...FIREFLY_EMPOWERED_SKILLS, support];
    return [
      ...FIREFLY_BASE_SKILLS,
      support,
      { ...FIREFLY_ULTIMATE_SKILL, progress:Number(card.dataset.ultProgress || 0), isUnlocked:card.dataset.ultUnlocked === 'true' }
    ];
  }

  const CARD_CONFIG = {
    'TIÊN PHONG': {
      cost: 25,
      icon: '♟',
      row: 'back',
      maxHp: 300,
      atk: 100,
      skills: [
        { pos: 'tl', icon: '⚔️', name: 'Trảm Kích', cost: 10, desc: 'Chém trực diện mục tiêu tuyến trước, gây 120% ATK.' },
        { pos: 'tr', icon: '🔥', name: 'Xung Phong', cost: 20, desc: 'Lao tới gây 160% ATK và tăng 15% Tỷ lệ Bạo kích.' },
        { pos: 'bl', icon: '⚡', name: 'Liên Hoàn', cost: 25, desc: 'Tấn công 2 lần liên tiếp, bỏ qua 20% DEF đối thủ.' },
        { pos: 'br', icon: '💥', name: 'Tuyệt Kỹ', cost: 40, desc: 'Dồn toàn lực bùng nổ sát thương chuẩn lên 1 kẻ địch.' }
      ]
    },
    'PHÒNG VỆ': {
      cost: 20,
      icon: '◇',
      row: 'front',
      maxHp: 450,
      atk: 60,
      skills: [
        { pos: 'tl', icon: '🛡️', name: 'Khiên Chắn', cost: 10, desc: 'Tạo giáp hấp thụ 150 sát thương cho bản thân.' },
        { pos: 'tr', icon: '💚', name: 'Hồi Phục', cost: 15, desc: 'Trị liệu 180 HP cho đồng minh tuyến sau thấp máu nhất.' },
        { pos: 'bl', icon: '✨', name: 'Cường Hóa', cost: 20, desc: 'Tăng +25% ATK và +15% CRIT DMG cho thẻ Tiên Phong.' },
        { pos: 'br', icon: '🏰', name: 'Pháo Đài', cost: 30, desc: 'Khiêu khích toàn bộ đòn đánh thường trong 1 lượt.' }
      ]
    },
    'SIÊU VIỆT': {
      cost: 30,
      icon: '✦',
      row: null,
      skills: [
        { pos: 'tl', icon: '🌟', name: 'Thức Tỉnh', cost: 15, desc: 'Mở khóa nội tại ẩn cho nhân vật được trang bị.' },
        { pos: 'tr', icon: '🔮', name: 'Đột Phá', cost: 25, desc: 'Nâng cấp toàn bộ chỉ số cơ bản thêm +20%.' },
        { pos: 'bl', icon: '🌀', name: 'Cộng Hưởng', cost: 20, desc: 'Hồi lại 15 Syx mỗi khi nhân vật hạ gục mục tiêu.' },
        { pos: 'br', icon: '👑', name: 'Siêu Giới Hạn', cost: 35, desc: 'Kích hoạt trạng thái Siêu Việt trong 2 lượt.' }
      ]
    },
    'ĐẶC BIỆT': {
      cost: 35,
      icon: '✧',
      row: null,
      skills: [
        { pos: 'tl', icon: '🎲', name: 'Biến Số', cost: 15, desc: 'Đảo ngược hiệu ứng bất lợi thành buff tăng công.' },
        { pos: 'tr', icon: '⏳', name: 'Ngưng Đọng', cost: 25, desc: 'Khóa 1 kỹ năng của đối thủ trong lượt kế tiếp.' },
        { pos: 'bl', icon: '🌌', name: 'Triệu Hồi Ẩn', cost: 30, desc: 'Gọi bóng phân thân hỗ trợ tấn công theo lượt.' },
        { pos: 'br', icon: '☄️', name: 'Thiên Thạch', cost: 45, desc: 'Giáng đòn diện rộng lên toàn bộ tuyến trước địch.' }
      ]
    },
    'PHÉP': {
      cost: 15,
      icon: '⌁',
      row: null,
      skills: [
        { pos: 'tl', icon: '💧', name: 'Dòng Chảy Syx', cost: 0, desc: 'Hồi ngay lập tức +20 Syx cho người thi triển.' },
        { pos: 'tr', icon: '📜', name: 'Rút Bài Nhanh', cost: 10, desc: 'Rút thêm 1 lá bài từ bộ bài chính.' },
        { pos: 'bl', icon: '🧪', name: 'Thanh Tẩy', cost: 15, desc: 'Xóa bỏ mọi hiệu ứng khống chế trên sân.' },
        { pos: 'br', icon: '⚡', name: 'Quá Tải', cost: 20, desc: 'Cho phép đặt thêm 1 thẻ bài nữa trong lượt này.' }
      ]
    }
  };

  /* ================= Hệ thống tài nguyên Syx & HP ================= */
  const MAX_SYX = 100;
  const MAX_RESERVE = 25;
  const MAX_PLAYS_PER_TURN = 2;
  const FIREFLY_VIDEO_SRC = './Tiên Phong/Firefly/Fyrefly_Type-IV_Deathstar_Overload_Preview (online-video-cutter.com).mp4';

  const state = {
    player: { hp: 1000, maxHp: 1000, syx: 100, reserve: 0, playsThisTurn: 0, deck: 20 },
    enemy: { hp: 1000, maxHp: 1000, syx: 100, reserve: 0, playsThisTurn: 0, deck: 20, aiActionsLeft: 5 }
  };

  function updateResourceUI(who) {
    const data = state[who];
    const hpVal = document.getElementById(`${who}HpVal`);
    const hpBar = document.getElementById(`${who}HpBar`);
    const syxVal = document.getElementById(`${who}SyxVal`);
    const reserveVal = document.getElementById(`${who}ReserveVal`);
    const pipsWrap = document.getElementById(`${who}SyxPips`);
    const deckCount = document.getElementById(`${who}DeckCount`);

    if (hpVal) hpVal.textContent = `${data.hp} / ${data.maxHp}`;
    if (hpBar) hpBar.style.width = `${Math.max(0, Math.min(100, (data.hp / data.maxHp) * 100))}%`;
    if (syxVal) syxVal.textContent = `${data.syx} / ${MAX_SYX}`;
    if (reserveVal) reserveVal.textContent = `DỰ TRỮ ${data.reserve} / ${MAX_RESERVE}`;
    if (deckCount) deckCount.textContent = data.deck;

    if (pipsWrap) {
      const pips = [...pipsWrap.querySelectorAll('i')];
      pips.forEach((pip, idx) => {
        const chunk = Math.max(0, Math.min(25, data.syx - idx * 25));
        pip.style.setProperty('--fill', `${(chunk / 25) * 100}%`);
      });
    }
  }

  function spendSyx(who, amount) {
    const data = state[who];
    const totalAvailable = data.syx + data.reserve;
    if (totalAvailable < amount) return false;
    if (data.syx >= amount) {
      data.syx -= amount;
    } else {
      const remain = amount - data.syx;
      data.syx = 0;
      data.reserve -= remain;
    }
    updateResourceUI(who);
    return true;
  }

  function gainSyx(who, amount) {
    const data = state[who];
    const total = data.syx + amount;
    if (total <= MAX_SYX) {
      data.syx = total;
    } else {
      const overflow = total - MAX_SYX;
      data.syx = MAX_SYX;
      data.reserve = Math.min(MAX_RESERVE, data.reserve + overflow);
    }
    updateResourceUI(who);
  }

  function updateTurnBadgeText() {
    if (badges.player) {
      badges.player.textContent = `LƯỢT CỦA BẠN · ĐÃ ĐẶT ${state.player.playsThisTurn}/${MAX_PLAYS_PER_TURN}`;
    }
  }

  updateResourceUI('player');
  updateResourceUI('enemy');

  /* ================= Quản lý bài trên tay & Kéo thả ================= */
  const MAX_HAND = 5;
  let draggedCard = null;
  let toastTimer = 0;
  let drawCursor = 0;
  let drawTurnPending = false;

  const liveHandCards = () => [...hand.querySelectorAll('.hand-card')];
  const cardType = card => card?.dataset.type || card?.querySelector('.card-type')?.textContent.trim() || '';
  const rowOf = slot => slot.closest('.player-front') ? 'front' : 'back';
  const expected = row => row === 'front' ? 'PHÒNG VỆ' : 'TIÊN PHONG';

  const templates = liveHandCards().map(card => card.cloneNode(true));

  function showToast(message, success = false, info = false) {
    toast.textContent = message;
    toast.classList.toggle('success', success);
    toast.classList.toggle('info', info);
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), success ? 2200 : 2800);
  }

  function handSize(handElement) {
    return handElement === enemyHand
      ? handElement?.querySelectorAll('.enemy-hand-card').length || 0
      : liveHandCards().length;
  }

  function hasRoom(handElement) {
    const limit = Number(handElement?.dataset.handLimit) || MAX_HAND;
    return handSize(handElement) < Math.min(limit, MAX_HAND);
  }

  function updateHandCounts() {
    if (handCount) handCount.textContent = `${handSize(hand)} / ${MAX_HAND}`;
    if (enemyHandCount) enemyHandCount.textContent = `${handSize(enemyHand)} / ${MAX_HAND}`;
  }

  function clearDragState() {
    playerSlots.forEach(slot => slot.classList.remove('valid-target', 'drop-hover', 'unconfigured'));
    liveHandCards().forEach(card => card.classList.remove('is-dragging'));
  }

  function bindHandCard(card) {
    if (card.dataset.interactionBound) return;
    card.dataset.interactionBound = 'true';
    card.draggable = true;

    card.addEventListener('dragstart', event => {
      if (!canAct()) {
        event.preventDefault();
        showToast('Chưa đến lượt của bạn — hãy chờ đối thủ.', false, true);
        return;
      }
      closeSkillWheel();
      clearTargetingMode();
      draggedCard = card;
      card.classList.add('is-dragging');
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', cardType(card));
      const type = cardType(card);
      const expectedRow = CARD_CONFIG[type]?.row || '';
      playerSlots.forEach(slot => {
        slot.classList.toggle('valid-target', rowOf(slot) === expectedRow);
        slot.classList.toggle('unconfigured', !expectedRow);
      });
    });

    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      card.addEventListener('pointerenter', () => {
        const cards = liveHandCards();
        const index = cards.indexOf(card);
        if (index < 0) return;
        hand.classList.add('has-focus');
        cards.forEach((other, otherIndex) => {
          other.classList.toggle('active', other === card);
          if (other !== card) {
            const side = otherIndex < index ? -1 : 1;
            const offset = Math.min(20, 8 + Math.abs(otherIndex - index) * 3);
            other.style.setProperty('--shift', `${side * offset}px`);
          }
        });
      });
    }
  }

  hand.addEventListener('pointerleave', () => {
    hand.classList.remove('has-focus');
    liveHandCards().forEach(card => {
      card.classList.remove('active');
      card.style.removeProperty('--shift');
    });
  });

  function drawCard() {
    if (drawTurnPending) return;
    if (!canAct()) {
      showToast('Chưa đến lượt của bạn — hãy chờ đối thủ.', false, true);
      return;
    }
    if (!hasRoom(hand)) {
      showToast('Bạn đã cầm tối đa 5 thẻ (5/5).', false, true);
      return;
    }
    if (state.player.deck <= 0 || !templates.length) {
      showToast('Bộ bài đã hết!', false, true);
      return;
    }
    state.player.deck -= 1;
    drawTurnPending = true;
    updateResourceUI('player');

    const card = templates[drawCursor++ % templates.length].cloneNode(true);
    card.classList.remove('active', 'suggested', 'is-dragging', 'shake');
    delete card.dataset.interactionBound;
    hand.appendChild(card);
    bindHandCard(card);
    updateHandCounts();

    const source = playerDeck.getBoundingClientRect();
    const target = card.getBoundingClientRect();
    const dx = source.left + source.width / 2 - target.left - target.width / 2;
    const dy = source.top + source.height / 2 - target.top - target.height / 2;
    playerDeck.classList.add('is-drawing');
    card.classList.add('drawing');
    if (typeof card.animate === 'function') {
      card.style.transformOrigin = 'center center';
      const flight = card.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(.28) rotate(-9deg)`, opacity: .25, filter: 'drop-shadow(0 0 12px #d7e0e8)' },
        { transform: `translate(${dx * .16}px, ${dy * .16}px) scale(1.12) rotate(3deg)`, opacity: 1, filter: 'drop-shadow(0 0 14px #d7e0e8)', offset: .78 },
        { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1, filter: 'drop-shadow(0 2px 8px #cbd5de)' }
      ], { duration: 680, easing: 'cubic-bezier(.18,.85,.3,1)', fill: 'both' });
      flight.onfinish = () => {
        flight.cancel();
        card.style.transformOrigin = '';
        card.classList.remove('drawing');
      };
    } else {
      card.classList.add('drawn-enter');
      setTimeout(() => card.classList.remove('drawn-enter'), 680);
    }
    setTimeout(() => {
      playerDeck.classList.remove('is-drawing');
      drawTurnPending = false;
      if (turn.side === 'player') endTurn('player');
    }, 820);
    showToast(`Đã rút 1 thẻ — ${handSize(hand)} / ${MAX_HAND}.`, true);
  }

  liveHandCards().forEach(bindHandCard);
  updateHandCounts();
  playerDeck.addEventListener('click', drawCard);
  playerDeck.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      drawCard();
    }
  });

  /* ================= Cập nhật hiển thị HP nhỏ trên thẻ ================= */
  function syncCardMiniHp(slot) {
    const placed = slot.querySelector('.placed-card');
    if (!placed) return;
    let badge = slot.querySelector('.card-mini-hp');
    if (!badge) {
      badge = document.createElement('div');
      badge.className = 'card-mini-hp';
      badge.innerHTML = '<div class="card-hp-track"><i></i></div><span class="card-hp-value"></span>';
      slot.appendChild(badge);
    }
    const hp = Number(placed.dataset.hp || 300);
    const maxHp = Number(placed.dataset.maxHp || 300);
    const buffTurns = Number(placed.dataset.buffTurns || 0);
    const ultTurns = Number(placed.dataset.ultTurns || 0);
    const status = ultTurns > 0 ? ` · CƯỜNG HÓA ${ultTurns}h` : (buffTurns > 0 ? ` · +20% ST ${buffTurns}h` : '');
    const ratio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
    badge.querySelector('.card-hp-track i').style.width = `${ratio * 100}%`;
    badge.querySelector('.card-hp-value').textContent = `${hp} / ${maxHp}`;
    badge.classList.toggle('is-low', ratio <= .3);
    badge.classList.toggle('is-mid', ratio > .3 && ratio <= .6);
    badge.title = `HP ${hp}/${maxHp}${status}`;
    badge.setAttribute('aria-label', `Máu ${hp} trên ${maxHp}${status}`);
  }

  function damageCardSlot(slot, dmg) {
    const placed = slot.querySelector('.placed-card');
    if (!placed) return { killed:false, damage:0 };
    const armorBonus = Math.max(0, Number(placed.dataset.armorDown || 0));
    const dealt = Math.round(dmg * (1 + armorBonus));
    const hp = Math.max(0, Number(placed.dataset.hp || 300) - dealt);
    placed.dataset.hp = String(hp);
    syncCardMiniHp(slot);

    placed.animate([
      { transform: 'translateX(0) scale(1)', filter: 'brightness(2)' },
      { transform: 'translateX(-8px) scale(.95)', filter: 'brightness(1.5)' },
      { transform: 'translateX(8px) scale(1.03)' },
      { transform: 'translateX(0) scale(1)', filter: 'brightness(1)' }
    ], { duration: 360 });

    if (hp <= 0) {
      setTimeout(() => {
        slot.classList.remove('occupied');
        slot.innerHTML = `<span class="plus">＋</span><span>ĐẶT THẺ</span>`;
        showToast('Một thẻ bài của đối thủ đã bị tiêu diệt!', true);
      }, 380);
    }
    return { killed:hp <= 0, damage:dealt };
  }

  /* ================= Hệ Thống Chọn Mục Tiêu Khi Dùng Skill ================= */
  let targetingState = null;

  // Ảnh attack.png / buff.png (nếu chưa có file thì tự hiện biểu tượng thay thế)
  function makeOverlay(kind) {
    const el = document.createElement('div');
    el.className = kind === 'attack' ? 'target-overlay-attack' : 'target-overlay-buff';
    const img = new Image();
    img.src = `${kind}.png`;
    img.alt = kind === 'attack' ? 'Attack' : 'Buff';
    img.onerror = () => {
      const fb = document.createElement('span');
      fb.className = 'overlay-fallback';
      fb.textContent = kind === 'attack' ? '⚔️' : '✨';
      img.replaceWith(fb);
    };
    el.appendChild(img);
    return el;
  }

  /* ===== Đòn đánh đổi hình theo trạng thái Firefly ===== */
  let fireflyFxUid = 0;
  function playFireflyStrike(casterCard, targetSlot, style) {
    const source = casterCard.getBoundingClientRect();
    const target = targetSlot.getBoundingClientRect();
    const sx = source.left + source.width / 2;
    const sy = source.top + source.height / 2;
    const tx = target.left + target.width / 2;
    const ty = target.top + target.height / 2;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const empowered = Number(casterCard.dataset.ultTurns || 0) > 0;
    const punchRotation = Math.atan2(ty - sy, tx - sx) * 180 / Math.PI + 42;
    const projectile = document.createElement('div');
    projectile.className = `firefly-projectile ${empowered ? 'is-slash' : 'is-punch'}${style === 'burst' ? ' is-wide' : ''}`;
    projectile.setAttribute('aria-hidden', 'true');
    const fxId = `firefly-fx-${++fireflyFxUid}`;

    if (empowered) {
      projectile.innerHTML = `<svg class="firefly-crescent" viewBox="0 0 220 100" aria-hidden="true"><defs><linearGradient id="${fxId}-blade" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#079f91"/><stop offset=".42" stop-color="#40edc4"/><stop offset=".78" stop-color="#caffdc"/><stop offset="1" stop-color="#fff1a0"/></linearGradient><linearGradient id="${fxId}-fire" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#ff4328"/><stop offset=".52" stop-color="#ff9b25"/><stop offset="1" stop-color="#fff2a0"/></linearGradient></defs><path class="fire-ribbon" stroke="url(#${fxId}-fire)" d="M5 82C25 56 40 18 72 10 96 5 120 8 146 11 178 18 200 30 216 84"/><path class="crescent-blade" fill="url(#${fxId}-blade)" d="M5 78C22 57 38 21 68 12 87 6 108 8 128 11 153 14 174 20 189 29 202 42 209 62 216 82 199 77 185 72 173 66 154 51 134 38 112 34 91 30 76 31 61 36 42 44 23 64 5 78Z"/><path class="crescent-spine" d="M8 75C26 53 42 20 70 12 91 6 112 8 130 11 158 15 180 22 194 34"/><path class="crescent-edge" d="M8 77C26 64 43 45 62 37 79 31 95 30 112 34 137 39 157 55 175 67 189 74 202 79 215 82"/><path class="fire-ribbon fire-ribbon-inner" stroke="url(#${fxId}-fire)" d="M8 78C31 63 46 44 64 37 81 31 96 31 112 34 139 40 159 57 177 68 192 76 204 80 215 83"/><path class="fire-wisp fire-wisp-a" fill="url(#${fxId}-fire)" d="M10 75C16 60 24 47 38 36 32 53 32 62 19 72Z"/><path class="fire-wisp fire-wisp-b" fill="url(#${fxId}-fire)" d="M43 35C48 23 58 14 74 10 65 22 62 31 53 40Z"/><path class="fire-wisp fire-wisp-c" fill="url(#${fxId}-fire)" d="M99 10C113 5 132 7 149 12 133 15 124 18 111 16Z"/><path class="fire-wisp fire-wisp-d" fill="url(#${fxId}-fire)" d="M181 28C197 39 207 57 215 78 202 67 196 53 188 46Z"/></svg><i></i><i></i><i></i>`;
    } else {
      projectile.innerHTML = `<svg class="fire-punch-svg" viewBox="0 0 140 125" aria-hidden="true"><defs><linearGradient id="${fxId}-fire" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#ff9f24"/><stop offset=".42" stop-color="#ffbb35"/><stop offset=".78" stop-color="#ffd25d"/><stop offset="1" stop-color="#fff0a0"/></linearGradient><linearGradient id="${fxId}-arm" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#e95a1c"/><stop offset=".5" stop-color="#ff9d28"/><stop offset="1" stop-color="#ffd15b"/></linearGradient></defs><path class="punch-brush" d="M12 36 21 31 17 20 29 28 36 14 42 26 53 18 51 32 42 43 30 48 22 62 28 75 17 83 22 66 12 57Z M42 19 52 11 55 24 68 18 65 31 52 39Z"/><path class="punch-trail" d="M2 43 36 37M0 56 33 51M8 27 39 31M7 72 34 64M20 16 43 24"/><path class="punch-speed" d="M13 36 40 33M7 62 37 56M17 79 41 67"/><path class="punch-fist-shadow" d="M8 104 34 116 65 78Q54 70 52 61L53 34Q54 25 62 25 70 25 69 34L69 22Q70 13 78 13 87 13 86 23L85 37 90 24Q93 16 101 19 108 22 104 31L99 44 105 34Q110 28 116 33 122 38 117 46L110 60Q117 57 121 63 124 69 119 75L109 89Q102 98 89 96L73 92 51 120 31 117Z"/><path class="punch-arm" d="M12 101 35 111 65 75Q55 68 54 60L55 34Q56 26 63 27 70 28 69 37L70 23Q71 15 78 15 85 15 84 24L83 40 89 25Q92 19 99 21 105 24 102 32L97 48 105 36Q109 31 114 35 119 39 115 47L108 63Q116 59 119 65 121 70 117 76L107 88Q100 94 88 92L71 88 49 116 32 113Z"/><path class="punch-fist" fill="url(#${fxId}-fire)" d="M53 61 54 35Q55 28 62 29 69 30 68 38L69 24Q70 17 77 17 84 17 83 26L82 41 88 27Q91 21 97 23 103 26 100 34L95 49 103 38Q107 33 112 37 117 41 113 48L105 64Q113 60 116 66 118 71 114 76L104 87Q98 92 87 90L71 86 62 78Q54 72 53 61Z"/><path class="punch-thumb" d="M57 58Q64 48 74 52L91 59Q97 62 94 68 91 73 85 70L76 66Q69 64 63 77L54 70Q51 64 57 58Z"/><path class="punch-knuckles" d="M57 35Q63 34 62 43M72 24Q79 24 77 37M90 28Q96 29 92 42"/><path class="punch-crease" d="M57 54Q63 49 70 51M72 65 66 76M85 70 80 82M42 86 34 101"/><path class="punch-glint" d="M57 38Q59 31 64 32M72 28Q74 21 79 21"/></svg><i></i><i></i><i></i>`;
    }
    projectile.style.left = `${sx}px`;
    projectile.style.top = `${sy}px`;
    document.body.appendChild(projectile);

    const impact = () => {
      projectile.remove();
      const fx = document.createElement('div');
      fx.className = `firefly-impact ${style === 'burst' ? 'is-burst' : 'is-slash'} ${empowered ? 'empowered-form' : 'base-form'}`;
      fx.setAttribute('aria-hidden', 'true');
      targetSlot.appendChild(fx);
      targetSlot.classList.remove('firefly-hit');
      void targetSlot.offsetWidth;
      targetSlot.classList.add('firefly-hit');
      window.setTimeout(() => { fx.remove(); targetSlot.classList.remove('firefly-hit'); }, reducedMotion ? 180 : 620);
    };
    if (reducedMotion || typeof projectile.animate !== 'function') { impact(); return Promise.resolve(); }
    const facing = empowered ? '' : ` rotate(${punchRotation}deg)`;
    const flight = projectile.animate([
      { left:`${sx}px`, top:`${sy}px`, transform:`translate(-50%,-50%)${facing} scale(.42)`, opacity:0 },
      { left:`${sx + (tx - sx) * .38}px`, top:`${sy + (ty - sy) * .38}px`, transform:`translate(-50%,-50%)${facing} scale(1.04)`, opacity:1, offset:.42 },
      { left:`${tx}px`, top:`${ty}px`, transform:`translate(-50%,-50%)${facing} scale(1.08)`, opacity:1 }
    ], { duration:style === 'burst' ? 560 : 430, easing:'cubic-bezier(.18,.72,.24,1)', fill:'forwards' });
    return flight.finished.catch(() => {}).then(impact);
  }
  function floatDamage(slot, text, cls = '') {
    const tag = document.createElement('div');
    tag.className = `float-dmg ${cls}`;
    tag.textContent = text;
    slot.appendChild(tag);
    setTimeout(() => tag.remove(), 1100);
  }

  let fireflyPreviewAura = null;
  let fireflyPreviewPanel = null;
  let fireflyPreviewVideo = null;
  function makeFireflyVideo(loop = true) {
    const video = document.createElement('video');
    video.src = FIREFLY_VIDEO_SRC;
    video.loop = false;
    video.muted = true;
    video.autoplay = false;
    video.playsInline = true;
    video.preload = 'auto';
    return video;
  }

  function startFireflyUltimateAtmosphere() {
    if (fireflyPreviewAura) return;
    fireflyPreviewAura = document.createElement('div');
    fireflyPreviewAura.className = 'firefly-ultimate-aura';
    document.body.appendChild(fireflyPreviewAura);
    requestAnimationFrame(() => fireflyPreviewAura?.classList.add('show'));
  }

  function showFireflyUltimateFrame() {
    if (fireflyPreviewPanel) return;
    fireflyPreviewPanel = document.createElement('aside');
    fireflyPreviewPanel.className = 'firefly-ultimate-video-panel';
    const title = document.createElement('div');
    title.className = 'firefly-preview-title';
    title.textContent = 'FIREFLY · TYPE-IV';
    fireflyPreviewVideo = makeFireflyVideo(false);
    const stillFrame = fireflyPreviewVideo;
    stillFrame.className = 'firefly-preview-video still-frame';
    stillFrame.addEventListener('loadedmetadata', () => {
      const stillAt = Math.min(1.6, Math.max(0, stillFrame.duration * .18));
      stillFrame.currentTime = stillAt;
    }, { once:true });
    stillFrame.addEventListener('seeked', () => stillFrame.pause(), { once:true });
    fireflyPreviewPanel.append(title, stillFrame);
    document.body.appendChild(fireflyPreviewPanel);
    requestAnimationFrame(() => fireflyPreviewPanel?.classList.add('show'));
  }

  function stopFireflyUltimateAtmosphere() {
    fireflyPreviewAura?.classList.remove('show');
    fireflyPreviewPanel?.classList.remove('show');
    fireflyPreviewVideo?.pause();
    const oldAura = fireflyPreviewAura;
    const oldPanel = fireflyPreviewPanel;
    window.setTimeout(() => {
      oldAura?.remove();
      oldPanel?.remove();
      if (fireflyPreviewAura === oldAura) fireflyPreviewAura = null;
      if (fireflyPreviewPanel === oldPanel) fireflyPreviewPanel = null;
      if (fireflyPreviewPanel === null) fireflyPreviewVideo = null;
    }, 550);
  }

  function playFireflyUltimateCinematic(onComplete) {
    const stage = document.createElement('div');
    stage.className = 'firefly-ultimate-cinematic';
    const hero = document.createElement('img');
    hero.className = 'ultimate-cinematic-hero';
    hero.src = 'Tiên Phong/Firefly/fireflyultimate.png';
    hero.alt = 'Firefly · Sao Chết Quá Tải';
    hero.onerror = () => hero.remove();
    const caption = document.createElement('div');
    caption.className = 'ultimate-cinematic-caption';
    caption.innerHTML = '<small>FIRE FLY · TYPE-IV</small><strong>SAO CHẾT QUÁ TẢI</strong><span>CƯỜNG HÓA</span>';
    stage.append(hero, caption);
    document.body.appendChild(stage);
    requestAnimationFrame(() => stage.classList.add('show'));
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      stage.classList.add('exit');
      window.setTimeout(() => {
        stage.remove();
        onComplete?.();
      }, 850);
    };
    window.setTimeout(finish, 5600);
  }

  function syncFireflyUltimateMarker(slot, turns) {
    const placed = slot.querySelector('.placed-card');
    if (!placed) return;
    let marker = slot.querySelector('.firefly-ultimate-marker');
    if (turns <= 0) {
      marker?.remove();
      return;
    }
    if (!marker) {
      marker = document.createElement('div');
      marker.className = 'firefly-ultimate-marker';
      marker.innerHTML = '<img src="Tiên Phong/Firefly/Ultimate.png" alt=""><span class="firefly-ultimate-turns"></span><div class="firefly-ultimate-tooltip"><strong>Đom Đóm IV - Sao Chết Quá Tải</strong><span>Duy trì <b class="firefly-ultimate-turn-count"></b> hiệp · Tăng 120% sát thương gây ra</span></div>';
      marker.setAttribute('aria-label', 'Đom Đóm IV - Sao Chết Quá Tải');
      slot.appendChild(marker);
    }
    marker.querySelector('.firefly-ultimate-turns').textContent = String(turns);
    marker.querySelector('.firefly-ultimate-turn-count').textContent = String(turns);
  }

  function activateFireflyUltimate(slot, card) {
    if (card.dataset.ultUnlocked !== 'true' || Number(card.dataset.ultTurns || 0) > 0) return;
    card.dataset.ultTurns = '3';
    card.dataset.ultProgress = '0';
    card.dataset.ultUnlocked = 'false';
    card.classList.add('has-empowered-aura');
    syncFireflyUltimateMarker(slot, 3);
    slot.appendChild(buildFireWings());
    syncCardMiniHp(slot);
    closeSkillWheel();
    startFireflyUltimateAtmosphere();
    playFireflyUltimateCinematic();
    window.setTimeout(() => showToast('Firefly vào trạng thái Cường Hóa trong 3 hiệp!', true), 4800);
  }

  function advanceFireflyUltimate(card) {
    const progress = Math.min(5, Number(card.dataset.ultProgress || 0) + 1);
    card.dataset.ultProgress = String(progress);
    if (progress === 5 && card.dataset.ultUnlocked !== 'true') {
      card.dataset.ultUnlocked = 'true';
      const slot = card.closest('.slot');
      const ultimateBubble = slot?.querySelector('.skill-bubble.ultimate-skill');
      if (ultimateBubble) {
        ultimateBubble.classList.remove('is-locked');
        ultimateBubble.classList.add('is-ready');
        ultimateBubble.querySelector('.ultimate-lock-net')?.remove();
        const status = ultimateBubble.querySelector('.skill-cost');
        if (status) status.textContent = 'SẴN SÀNG';
      }
      showToast('TỐI THƯỢNG CỦA FIREFLY ĐÃ MỞ KHÓA!', true);
    }
  }

  function applyArmorDown(slot) {
    const target = slot.querySelector('.placed-card');
    if (!target) return;
    target.dataset.armorDown = '0.2';
    let badge = slot.querySelector('.armor-down-badge');
    if (!badge) {
      badge = document.createElement('div');
      badge.className = 'armor-down-badge';
      badge.setAttribute('aria-label', 'Giảm giáp');
      badge.innerHTML = '<img src="Tiên Phong/Firefly/giamgiap.png" alt="Giảm giáp">';
      slot.appendChild(badge);
    }
    badge.classList.remove('applied');
    void badge.offsetWidth;
    badge.classList.add('applied');
  }

  function healFireflyOnKill(slot, card) {
    const maxHp = Number(card.dataset.maxHp || 350);
    const current = Number(card.dataset.hp || maxHp);
    const next = Math.min(maxHp, current + Math.round(maxHp * .45));
    const restored = next - current;
    if (restored <= 0) return;
    card.dataset.hp = String(next);
    syncCardMiniHp(slot);
    floatDamage(slot, `+${restored} HP`, 'heal');
  }
  function clearTargetingMode() {
    document.querySelector('.target-backdrop')?.remove();
    document.querySelectorAll('.enemy-targetable').forEach(s => {
      s.classList.remove('enemy-targetable', 'enemy-picked');
      s.querySelector('.target-overlay-attack')?.remove();
    });
    document.querySelectorAll('.self-targetable').forEach(s => {
      s.classList.remove('self-targetable');
      s.querySelector('.target-overlay-buff')?.remove();
    });
    targetingState?.casterCard?.classList.remove('self-select');
    document.querySelector('.scene')?.classList.remove('targeting');
    if (!activeSkillSlot) {
      document.querySelectorAll('.slots.has-active-row').forEach(r => r.classList.remove('has-active-row'));
    }
    targetingState = null;
  }

  function enterTargetingMode(casterSlot, casterCard, skill) {
    clearTargetingMode();
    closeSkillWheel();

    if (skill.targetMode === 'self') {
      // Kỹ năng đặc biệt: aura CAM bật quanh thẻ (vẫn giữ aura lửa gốc), bấm vào Firefly để kích hoạt
      casterCard.classList.add('self-select');
      casterSlot.classList.add('self-targetable');
      casterSlot.closest('.slots')?.classList.add('has-active-row');
      document.querySelector('.scene')?.classList.add('targeting');
    targetingState = { mode: 'self', casterSlot, casterCard, skill };
      showToast(`Bấm vào thẻ ${casterCard.dataset.cardName || 'Firefly'} để kích hoạt [${skill.name}]!`, false, true);
      return;
    }

    // Tấn Công Thường (chọn 1) hoặc Chiến Kỹ (chọn tối đa 3, tùy số kẻ địch đang có trên sân)
    const occupiedEnemies = allEnemySlots.filter(s => s.classList.contains('occupied'));
    if (!occupiedEnemies.length) {
      showToast('Trên sân đối thủ chưa có thẻ bài nào để tấn công!');
      return;
    }
    const need = skill.targetMode === 'blast_enemy' ? Math.min(3, occupiedEnemies.length) : 1;

    const backdrop = document.createElement('div');
    backdrop.className = 'target-backdrop';
    document.body.appendChild(backdrop);

    // Aura đỏ cho tất cả mục tiêu có thể chọn
    occupiedEnemies.forEach(eSlot => {
      eSlot.classList.add('enemy-targetable');
      eSlot.closest('.slots')?.classList.add('has-active-row');
    });

    document.querySelector('.scene')?.classList.add('targeting');
    targetingState = { mode: 'enemy', casterSlot, casterCard, skill, need, picked: [], locked: false };
    showToast(need === 1
      ? `Chọn 1 kẻ địch để dùng [${skill.name}]!`
      : `Chọn ${need} kẻ địch để dùng [${skill.name}] (0/${need})!`, false, true);
  }

  async function resolveEnemySkill() {
    const st = targetingState;
    if (!st) return;
    const { casterSlot, casterCard, skill, picked } = st;

    if (!spendSyx('player', skill.cost)) {
      showToast(`Không đủ Syx! Cần ${skill.cost} Syx.`);
      clearTargetingMode();
      return;
    }

    const isFirefly = casterCard.dataset.cardName === 'Firefly';
    const empowered = isFirefly && Number(casterCard.dataset.ultTurns || 0) > 0;
    const baseAtk = Number(casterCard.dataset.atk || 120);
    const multiplier = (1 + Number(casterCard.dataset.dmgBonus || 0)) * (empowered ? 2.2 : 1);

    if (skill.targetMode === 'single_enemy') {
      const slot = picked[0];
      const target = slot.querySelector('.placed-card');
      const maxTargetHp = Number(target?.dataset.maxHp || 300);
      const baseDamage = empowered && skill.kind === 'empowered-basic'
        ? maxTargetHp * .20 + baseAtk * .85
        : baseAtk;
      if (isFirefly) await playFireflyStrike(casterCard, slot, 'slash');
      const result = damageCardSlot(slot, Math.round(baseDamage * multiplier));
      floatDamage(slot, `-${result.damage}`);
      if (result.killed && empowered) healFireflyOnKill(casterSlot, casterCard);
      showToast(`${skill.name} gây ${result.damage} ST Hỏa lên mục tiêu!`, true);
    } else {
      const ordered = [...picked].sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
      if (isFirefly) {
        await Promise.all(ordered.map(async (target, index) => {
          if (index) await new Promise(resolve => setTimeout(resolve, index * 95));
          await playFireflyStrike(casterCard, target, 'burst');
        }));
      }
      ordered.forEach((targetSlot, idx) => {
        const target = targetSlot.querySelector('.placed-card');
        const maxTargetHp = Number(target?.dataset.maxHp || 300);
        const isCenter = ordered.length === 3 && idx === 1;
        const baseDamage = empowered && skill.kind === 'empowered-combat'
          ? maxTargetHp * .30 + baseAtk * 1.5
          : baseAtk * 1.35 * (isCenter ? 1.15 : 1);
        const result = damageCardSlot(targetSlot, Math.round(baseDamage * multiplier));
        floatDamage(targetSlot, `-${result.damage}`, isCenter ? 'crit' : '');
        if (empowered && skill.kind === 'empowered-combat' && !result.killed) applyArmorDown(targetSlot);
        if (result.killed && empowered) healFireflyOnKill(casterSlot, casterCard);
      });
      if (isFirefly && (skill.kind === 'combat' || skill.kind === 'empowered-combat')) advanceFireflyUltimate(casterCard);
      showToast(empowered && skill.kind === 'empowered-combat'
        ? `${skill.name} thiêu đốt mục tiêu và gắn Giảm giáp!`
        : `${skill.name} thiêu đốt ${ordered.length} mục tiêu${ordered.length === 3 ? ' (mục tiêu giữa +15% ST)' : ''}!`, true);
    }
    clearTargetingMode();
  }

  function executeTargetedSkill(clickedSlot) {
    if (!targetingState) return false;
    if (targetingState.locked) return true;
    const { mode, casterSlot, casterCard, skill } = targetingState;

    /* --- Kỹ Năng Đặc Biệt: bấm vào chính Firefly --- */
    if (mode === 'self') {
      if (clickedSlot !== casterSlot) {
        clearTargetingMode();
        return false;
      }
      if (!spendSyx('player', skill.cost)) {
        showToast(`Không đủ Syx! Cần ${skill.cost} Syx.`);
        clearTargetingMode();
        return true;
      }
      const maxHp = Number(casterCard.dataset.maxHp || 350);
      const curHp = Number(casterCard.dataset.hp || 350);
      const hpCost = Math.round(maxHp * 0.2);
      casterCard.dataset.hp = Math.max(1, curHp - hpCost);
      casterCard.dataset.buffTurns = 3;
      casterCard.dataset.buffSetRound = String(turn.round);
      casterCard.dataset.dmgBonus = 0.2;
      casterCard.classList.add('has-ult-aura');   // aura cam duy trì suốt 3 hiệp
      syncCardMiniHp(casterSlot);

      clearTargetingMode();

      // Lớp phủ xanh lá nhạt xám + buff.png hiện lên trên thẻ
      const overlay = makeOverlay('buff');
      casterSlot.appendChild(overlay);
      floatDamage(casterSlot, `-${hpCost} HP`, 'self');
      setTimeout(() => overlay.remove(), 1100);

      showToast(`Firefly tiêu ${hpCost} HP (20% HP tối đa), tăng +20% sát thương trong 3 hiệp!`, true);
      return true;
    }

    /* --- Tấn Công Thường / Chiến Kỹ: tự chọn từng mục tiêu rồi mới tấn công --- */
    if (!clickedSlot.classList.contains('enemy-targetable')) {
      clearTargetingMode();
      return false;
    }
    const st = targetingState;
    const idx = st.picked.indexOf(clickedSlot);
    if (idx >= 0) {                       // bấm lại để bỏ chọn
      st.picked.splice(idx, 1);
      clickedSlot.classList.remove('enemy-picked');
      clickedSlot.querySelector('.target-overlay-attack')?.remove();
    } else {                              // chọn: phủ đỏ xám + attack.png
      st.picked.push(clickedSlot);
      clickedSlot.classList.add('enemy-picked');
      clickedSlot.appendChild(makeOverlay('attack'));
    }

    if (st.need > 1 && st.picked.length < st.need) {
      showToast(`Đã chọn ${st.picked.length}/${st.need} — chọn thêm ${st.need - st.picked.length} kẻ địch nữa.`, false, true);
      return true;
    }
    if (st.picked.length === st.need) {
      st.locked = true;                   // chọn đủ → tấn công
      setTimeout(resolveEnemySkill, 480);
    }
    return true;
  }

  /* ================= 4 / 3 Bong Bóng Skill Khi Bấm Vào Thẻ Trên Sân ================= */
  let activeSkillSlot = null;

  function closeSkillWheel() {
    if (!activeSkillSlot) return;
    const oldSlot = activeSkillSlot;
    oldSlot.closest('.slots')?.classList.remove('has-active-row');
    oldSlot.classList.remove('has-skill-open');
    oldSlot.querySelector('.placed-card')?.classList.remove('selected');
    const radial = oldSlot.querySelector('.skill-radial');
    if (radial) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        radial.remove();
      } else {
        radial.classList.add('closing');
        window.setTimeout(() => radial.remove(), 340);
      }
    }
    activeSkillSlot = null;
  }

  function openSkillWheel(slot, placedCard, isEnemyCard, fromHover = false) {
    if (targetingState) {
      executeTargetedSkill(slot);
      return;
    }
    if (activeSkillSlot === slot) {
      if (!fromHover) closeSkillWheel();
      return;
    }
    closeSkillWheel();

    const isFirefly = placedCard.dataset.cardName === 'Firefly';
    const type = cardType(placedCard);
    const skills = isFirefly ? fireflySkillSet(placedCard) : CARD_CONFIG[type]?.skills;
    if (!skills) return;

    activeSkillSlot = slot;
    slot.closest('.slots')?.classList.add('has-active-row');
    slot.classList.add('has-skill-open');
    placedCard.classList.add('selected');

    const radial = document.createElement('div');
    radial.className = 'skill-radial';

    skills.forEach(skill => {
      const bubble = document.createElement('div');
      const skillLocked = (skill.isUltimate && !skill.isUnlocked) || (skill.kind === 'support' && skill.isLocked);
      bubble.className = `skill-bubble${skill.isUltimate ? ' ultimate-skill' : ''}${skill.isUltimate && skill.isUnlocked ? ' is-ready' : ''}${skillLocked ? ' is-locked' : ''}${skill.kind === 'support' && skill.isLocked ? ' is-cooldown' : ''}`;
      bubble.dataset.pos = skill.pos;
      const iconMarkup = skill.iconFile ? `<img src="${skill.iconFile}" alt="">` : (skill.icon || '✦');
      const lockMarkup = skillLocked ? `<div class="ultimate-lock-net" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50 50L4 4M50 50L96 4M50 50L4 96M50 50L96 96"/></svg><img src="Tiên Phong/Firefly/lock.png" alt=""></div>` : '';
      const progressMarkup = skill.isUltimate ? `<div class="ultimate-charge"><div class="ultimate-charge-track"><i style="width:${Math.min(100, skill.progress * 20)}%"></i></div><span>${skill.progress}/5</span></div>` : '';
      const costLabel = skill.isUltimate ? (skill.isUnlocked ? 'SẴN SÀNG' : 'ĐANG KHÓA') : (skill.kind === 'support' && skill.isLocked ? `HỒI ${skill.cooldown} HIỆP` : `${skill.cost} SYX`);
      bubble.innerHTML = `
        <div class="skill-icon-box">${iconMarkup}${lockMarkup}</div>
        <div class="skill-info">
          <div class="skill-head">
            <span class="skill-name">${skill.title || skill.name}</span>
            <span class="skill-cost">${costLabel}</span>
          </div>
          ${skill.title ? `<div class="skill-sub">${skill.name}</div>` : ''}
          <div class="skill-desc">${skill.desc}</div>
          ${progressMarkup}
        </div>
      `;

      bubble.addEventListener('pointerenter', () => radial.classList.add('has-hover'));
      bubble.addEventListener('pointerleave', () => radial.classList.remove('has-hover'));

      bubble.addEventListener('click', ev => {
        ev.stopPropagation();
        if (isEnemyCard) {
          showToast(`Đang xem kỹ năng [${skill.name}] của thẻ đối thủ.`, false, true);
          return;
        }
        if (!canAct()) {
          showToast('Chưa đến lượt của bạn — không thể dùng kỹ năng.', false, true);
          return;
        }
        if (skill.kind === 'support' && Number(placedCard.dataset.buffTurns || 0) > 0) {
          showToast(`Kỹ năng hỗ trợ đang hồi ${placedCard.dataset.buffTurns} hiệp nữa.`, false, true);
          return;
        }
        if ((state.player.syx + state.player.reserve) < skill.cost) {
          showToast(`Không đủ Syx! Cần ${skill.cost} Syx để dùng [${skill.name}].`);
          return;
        }

        // Nếu là kỹ năng của Firefly có chọn mục tiêu
        if (skill.isUltimate) {
          if (!skill.isUnlocked) {
            showToast(`Cần dùng Chiến Kỹ ${skill.progress}/5 lần để mở TỐI THƯỢNG.`, false, true);
            return;
          }
          activateFireflyUltimate(slot, placedCard);
          return;
        }
        if (skill.targetMode) {
          enterTargetingMode(slot, placedCard, skill);
          return;
        }

        if (!spendSyx('player', skill.cost)) {
          showToast(`Không đủ Syx! Cần ${skill.cost} Syx.`);
          return;
        }
        showToast(`Đã kích hoạt [${skill.name}] (-${skill.cost} Syx)!`, true);
        closeSkillWheel();
      });

      radial.appendChild(bubble);
    });

    slot.appendChild(radial);
  }

  document.addEventListener('click', event => {
    if (targetingState) {
      const clickedSlot = event.target.closest('.slot');
      if (clickedSlot) {
        executeTargetedSkill(clickedSlot);
      } else {
        clearTargetingMode();
      }
      return;
    }
    if (activeSkillSlot && !activeSkillSlot.contains(event.target)) {
      closeSkillWheel();
    }
  });

  function attachPlacedCardEvents(slot, placedCard, isEnemyCard = false) {
    placedCard.addEventListener('click', event => {
      event.stopPropagation();
      if (placedCard.dataset.cardName === 'Firefly' && Number(placedCard.dataset.ultTurns || 0) > 0) {
        showFireflyUltimateFrame();
      }
      if (targetingState) {
        executeTargetedSkill(slot);
        return;
      }
      openSkillWheel(slot, placedCard, isEnemyCard);
    });
  }


  /* ================= Cánh lửa Firefly (SVG, tỏa ra 2 phía như ảnh mẫu) ================= */
  let wingUid = 0;
  const WING_PATH = 'M0,118 C10,92 4,70 22,50 C26,64 34,66 38,58 C40,38 58,22 82,2 C78,30 86,42 100,38 C94,58 106,66 128,60 C114,82 120,96 142,98 C118,110 114,126 130,144 C110,142 100,152 102,172 C88,162 76,168 72,188 C62,172 50,174 44,194 C42,174 28,168 12,172 C22,157 16,142 0,136 Z';

  function wingSvg(uid) {
    return `
      <svg class="fire-wing-svg" viewBox="-6 -6 156 214" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="wg-o-${uid}" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stop-color="#ff3d00"/><stop offset=".55" stop-color="#ff6a12"/><stop offset="1" stop-color="#ffa43a"/>
          </linearGradient>
          <linearGradient id="wg-m-${uid}" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stop-color="#ff8a1c"/><stop offset=".6" stop-color="#ffc247"/><stop offset="1" stop-color="#ffe58a"/>
          </linearGradient>
          <linearGradient id="wg-i-${uid}" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stop-color="#fff2b8"/><stop offset="1" stop-color="#ffffff"/>
          </linearGradient>
          <filter id="wg-f-${uid}" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency=".018 .03" numOctaves="2" seed="3" result="n">
              <animate attributeName="baseFrequency" dur="1.6s" values=".018 .03;.026 .045;.018 .03" repeatCount="indefinite"/>
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="n" scale="11"/>
          </filter>
        </defs>
        <g filter="url(#wg-f-${uid})">
          <path d="${WING_PATH}" fill="url(#wg-o-${uid})"/>
          <path d="${WING_PATH}" fill="url(#wg-m-${uid})" transform="translate(0 112) scale(.72) translate(0 -112)"/>
          <path d="${WING_PATH}" fill="url(#wg-i-${uid})" transform="translate(0 110) scale(.42) translate(0 -110)"/>
        </g>
      </svg>`;
  }

  function buildFireWings() {
    const uid = ++wingUid;
    const wrap = document.createElement('div');
    wrap.className = 'fire-wings-fx';
    const sparks = Array.from({ length: 5 }, (_, i) => `<i class="ember" style="--i:${i}"></i>`).join('');
    wrap.innerHTML = `
      <span class="fire-wing left">${wingSvg(uid + 'l')}${sparks}</span>
      <span class="fire-wing right">${wingSvg(uid + 'r')}${sparks}</span>`;
    // Cánh lửa chỉ hiện lúc vừa đặt: giữ ~2.6s rồi mờ dần và biến mất, chỉ còn aura cam đỏ quanh thẻ
    setTimeout(() => wrap.classList.add('fade-out'), 2600);
    setTimeout(() => wrap.remove(), 3500);
    return wrap;
  }

  /* ================= Đặt thẻ của Người Chơi ================= */
  playerSlots.forEach(slot => {
    slot.addEventListener('dragover', event => {
      event.preventDefault();
      slot.classList.add('drop-hover');
    });
    slot.addEventListener('dragleave', () => slot.classList.remove('drop-hover'));
    slot.addEventListener('drop', event => {
      event.preventDefault();
      slot.classList.remove('drop-hover');
      if (!draggedCard) return;
      if (!canAct()) {
        clearDragState();
        draggedCard = null;
        return;
      }

      if (state.player.playsThisTurn >= MAX_PLAYS_PER_TURN) {
        showToast(`Mỗi lượt chỉ được đặt tối đa ${MAX_PLAYS_PER_TURN} lá bài!`);
        clearDragState();
        draggedCard = null;
        return;
      }

      const type = cardType(draggedCard);
      const row = rowOf(slot);
      if (slot.classList.contains('occupied')) {
        const rejectedCard = draggedCard;
        rejectedCard.classList.add('shake');
        setTimeout(() => rejectedCard.classList.remove('shake'), 520);
        showToast('Ô này đã có thẻ. Hãy chọn một ô trống.');
        clearDragState();
        draggedCard = null;
        return;
      }

      if (type !== 'PHÒNG VỆ' && type !== 'TIÊN PHONG') {
        showToast(`Chưa thiết lập vị trí bàn cờ cho thẻ ${type}.`, false, true);
        clearDragState();
        draggedCard = null;
        return;
      }

      if (type !== expected(row)) {
        const rejectedCard = draggedCard;
        slot.classList.add('invalid-drop');
        rejectedCard.classList.add('shake');
        setTimeout(() => {
          slot.classList.remove('invalid-drop');
          rejectedCard.classList.remove('shake');
        }, 850);
        liveHandCards().forEach(card => card.classList.remove('suggested'));
        const hint = liveHandCards().find(card => cardType(card) === expected(row));
        if (hint) {
          hint.classList.add('suggested');
          setTimeout(() => hint.classList.remove('suggested'), 2300);
        }
        showToast(`Sai vị trí — Tuyến ${row === 'front' ? 'trước' : 'sau'} chỉ dùng thẻ ${expected(row)}.`);
        clearDragState();
        draggedCard = null;
        return;
      }

      const cost = CARD_CONFIG[type]?.cost ?? 25;
      if (!spendSyx('player', cost)) {
        const rejectedCard = draggedCard;
        rejectedCard.classList.add('shake');
        setTimeout(() => rejectedCard.classList.remove('shake'), 520);
        showToast(`Không đủ Syx! Thẻ ${type} cần ${cost} Syx.`);
        clearDragState();
        draggedCard = null;
        return;
      }

      state.player.playsThisTurn += 1;
      updateTurnBadgeText();

      const played = draggedCard;
      const isFirefly = played.dataset.cardName === 'Firefly';
      const placed = played.cloneNode(true);
      placed.querySelector('.card-hover-role')?.remove();
      placed.classList.remove('hand-card', 'active', 'suggested', 'is-dragging', 'shake');
      placed.classList.add('placed-card', 'slam');
      placed.dataset.type = type;
      placed.dataset.maxHp = isFirefly ? 350 : (CARD_CONFIG[type]?.maxHp || 300);
      placed.dataset.hp = placed.dataset.maxHp;
      placed.dataset.atk = isFirefly ? 130 : (CARD_CONFIG[type]?.atk || 100);
      placed.draggable = false;

      slot.replaceChildren(placed);
      slot.classList.add('occupied', 'landing');



      syncCardMiniHp(slot);
      attachPlacedCardEvents(slot, placed, false);

      played.remove();
      updateHandCounts();
      clearDragState();
      setTimeout(() => {
        placed.classList.remove('slam');
        slot.classList.remove('landing');
      }, 600);
      showToast(`Đã đặt ${isFirefly ? 'Firefly (Tiên Phong)' : type} (-${cost} Syx). Bấm vào thẻ để dùng skill!`, true);
      draggedCard = null;
    });
  });

  document.addEventListener('dragend', () => {
    clearDragState();
    draggedCard = null;
  });

  /* ================= AI Đối Thủ Hành Động (5 hành động trong 5 lượt) ================= */
  let aiTimers = [];
  function clearAiTimers() {
    aiTimers.forEach(id => clearTimeout(id));
    aiTimers = [];
  }

  function enemyDrawCard() {
    if (!enemyHand || !hasRoom(enemyHand) || state.enemy.deck <= 0) return;
    state.enemy.deck -= 1;
    updateResourceUI('enemy');
    const backCard = document.createElement('span');
    backCard.className = 'enemy-hand-card';
    enemyHand.insertBefore(backCard, enemyHandCount);
    updateHandCounts();
  }

  function enemyPlaceCard(type) {
    const targetSlots = type === 'PHÒNG VỆ' ? enemyFrontSlots : enemyBackSlots;
    const emptySlot = targetSlots.find(s => !s.classList.contains('occupied'));
    const handCards = [...enemyHand.querySelectorAll('.enemy-hand-card')];
    if (!emptySlot || !handCards.length) return false;

    const cost = CARD_CONFIG[type].cost;
    if (!spendSyx('enemy', cost)) return false;

    handCards[handCards.length - 1].remove();
    updateHandCounts();

    const placed = document.createElement('div');
    placed.className = 'placed-card slam';
    placed.dataset.type = type;
    placed.dataset.maxHp = CARD_CONFIG[type].maxHp || 300;
    placed.dataset.hp = placed.dataset.maxHp;
    placed.dataset.atk = CARD_CONFIG[type].atk || 90;
    placed.innerHTML = `
      <span class="card-cost">${cost}</span>
      <span class="card-art">${CARD_CONFIG[type].icon}</span>
      <span class="card-type">${type}</span>
    `;
    emptySlot.replaceChildren(placed);
    emptySlot.classList.add('occupied', 'landing');
    syncCardMiniHp(emptySlot);
    attachPlacedCardEvents(emptySlot, placed, true);

    setTimeout(() => {
      placed.classList.remove('slam');
      emptySlot.classList.remove('landing');
    }, 600);

    showToast(`Đối thủ đặt thẻ ${type} (-${cost} Syx)!`, false, true);
    return true;
  }

  function runEnemyTurnAI() {
    clearAiTimers();

    const cardsOnEnemySide = allEnemySlots.filter(slot => slot.classList.contains('occupied')).length;
    const cardsNeeded = Math.max(0, 3 - cardsOnEnemySide);
    if (cardsNeeded === 0) {
      aiTimers.push(setTimeout(() => {
        showToast('Đối thủ đã đủ 3 thẻ trên sân.', false, true);
        endTurn('enemy');
      }, 1800));
      return;
    }

    const actionsThisTurn = Math.min(cardsNeeded, 2);
    const plan = turn.round % 2 === 1 ? ['PHÒNG VỆ', 'TIÊN PHONG'] : ['TIÊN PHONG', 'PHÒNG VỆ'];

    for (let i = 0; i < actionsThisTurn; i++) {
      const cardTypeToPlay = plan[i % plan.length];
      aiTimers.push(setTimeout(() => {
        if (turn.side === 'enemy') enemyDrawCard();
      }, 500 + i * 1450));
      aiTimers.push(setTimeout(() => {
        if (turn.side !== 'enemy') return;
        const ok = enemyPlaceCard(cardTypeToPlay);
        if (!ok) showToast('Đối thủ đang chờ đủ Syx để đặt thẻ.', false, true);
      }, 1050 + i * 1450));
    }

    aiTimers.push(setTimeout(() => {
      if (turn.side === 'enemy') endTurn('enemy');
    }, 1550 + actionsThisTurn * 1450));
  }

  /* ================= Lượt chơi, Hồi Syx & Đồng hồ đếm ngược ================= */
  const TURN_SECONDS = Math.max(3, Number(new URLSearchParams(location.search).get('turn')) || 50);
  const URGENT_AT = 10;
  const LOCK_ON_ENEMY_TURN = true;
  const scene = document.querySelector('.scene');
  const arena = document.querySelector('.arena');
  const turnPill = document.querySelector('.turn');
  const clock = document.getElementById('turnClock');
  const badges = { player: document.getElementById('badgePlayer'), enemy: document.getElementById('badgeEnemy') };
  const clockDigits = document.getElementById('clockDigits');
  const banner = document.getElementById('turnBanner');
  const turn = { side: 'player', round: 1, deadline: 0, shown: -1, bannerTimer: 0 };
  const canAct = () => turn.side === 'player' || !LOCK_ON_ENEMY_TURN;

  function renderClock(secs) {
    clockDigits.textContent = String(secs).padStart(2, '0');
    const urgent = secs <= URGENT_AT;
    clock.classList.toggle('urgent', urgent);
    clockDigits.classList.remove('beat');
    if (urgent) {
      void clockDigits.offsetWidth;
      clockDigits.classList.add('beat');
    }
  }

  function tickBuffDurations() {
    playerSlots.forEach(slot => {
      const placed = slot.querySelector('.placed-card');
      if (!placed) return;
      const turns = Number(placed.dataset.buffTurns || 0);
      if (turns > 0 && Number(placed.dataset.buffSetRound || -1) !== turn.round) {
        const next = turns - 1;
        placed.dataset.buffTurns = next;
        if (next <= 0) {
          placed.dataset.dmgBonus = 0;
          placed.classList.remove('has-ult-aura');
        }
      }
      const ultTurns = Number(placed.dataset.ultTurns || 0);
      if (ultTurns > 0) {
        const nextUlt = ultTurns - 1;
        placed.dataset.ultTurns = String(nextUlt);
        syncFireflyUltimateMarker(slot, nextUlt);
        if (nextUlt <= 0) {
          placed.dataset.ultTurns = '0';
          placed.classList.remove('has-empowered-aura');
          stopFireflyUltimateAtmosphere();
          showToast('Trạng thái Cường Hóa của Firefly đã kết thúc.', false, true);
        }
      }
      syncCardMiniHp(slot);
    });
  }

  function endTurn(currentSide) {
    closeSkillWheel();
    clearTargetingMode();
    if (currentSide === 'player') {
      tickBuffDurations();
    }

    const hasCardsOnBoard = currentSide === 'player'
      ? playerSlots.some(s => s.classList.contains('occupied'))
      : allEnemySlots.some(s => s.classList.contains('occupied'));

    const bonusRegen = hasCardsOnBoard ? 45 : 25;
    gainSyx(currentSide, bonusRegen);

    if (currentSide === 'player') {
      showToast(`Kết thúc lượt! Bạn được hồi +${bonusRegen} Syx (dư tự vào Dự Trữ).`, true);
      setTurn('enemy');
    } else {
      setTurn('player');
    }
  }

  if (endTurnBtn) {
    endTurnBtn.addEventListener('click', () => {
      if (turn.side !== 'player') return;
      endTurn('player');
    });
  }

  function setTurn(side, first = false) {
    clearAiTimers();
    closeSkillWheel();
    clearTargetingMode();
    if (!first && side === 'player') turn.round += 1;
    turn.side = side;
    turn.deadline = Date.now() + TURN_SECONDS * 1000;
    turn.shown = TURN_SECONDS;
    state[side].playsThisTurn = 0;
    clearDragState();
    draggedCard = null;

    const enemy = side === 'enemy';
    const text = enemy ? 'LƯỢT ĐỐI THỦ' : 'LƯỢT CỦA BẠN';
    scene.classList.toggle('enemy-turn', enemy);
    clock.classList.toggle('is-enemy', enemy);
    clock.classList.toggle('is-player', !enemy);
    if (endTurnBtn) endTurnBtn.disabled = enemy;

    updateTurnBadgeText();
    Object.entries(badges).forEach(([name, el]) => {
      el.classList.remove('show');
      if (name === side) {
        void el.offsetWidth;
        el.classList.add('show');
      }
    });
    if (turnPill) turnPill.textContent = `LƯỢT ${turn.round} · ${enemy ? 'ĐỐI THỦ' : 'CỦA BẠN'}`;
    renderClock(TURN_SECONDS);

    arena.classList.remove('aura-player', 'aura-enemy');
    void arena.offsetWidth;
    arena.classList.add(enemy ? 'aura-enemy' : 'aura-player');

    banner.className = `turn-banner ${side}`;
    banner.textContent = text;
    void banner.offsetWidth;
    banner.classList.add('show');
    clearTimeout(turn.bannerTimer);
    turn.bannerTimer = setTimeout(() => banner.classList.remove('show'), 1750);

    if (enemy) {
      runEnemyTurnAI();
    }
  }

  if (clock && clockDigits && badges.player && badges.enemy && banner && scene) {
    setTurn('player', true);
    setInterval(() => {
      const remain = turn.deadline - Date.now();
      if (remain <= 0) {
        endTurn(turn.side);
        return;
      }
      const secs = Math.ceil(remain / 1000);
      if (secs !== turn.shown) {
        turn.shown = secs;
        renderClock(secs);
      }
    }, 150);
  }
})();

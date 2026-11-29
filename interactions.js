(() => {
  const hand = document.querySelector('.hand');
  const playerDeck = document.querySelector('.player-deck');
  const handCount = document.getElementById('playerHandCount');
  const enemyHand = document.querySelector('.enemy-hand');
  const enemyHandCount = document.querySelector('.enemy-hand-count');
  const toast = document.getElementById('toast');
  const endTurnBtn = document.getElementById('endTurnBtn');
  const elementMenu = document.getElementById('elementMenu');
  const elementGuide = document.getElementById('elementGuide');
  const ELEMENTS = {
    Iriso:{label:'IRISO',branch:'Hệ chính',color:'#e34b35'}, Noxis:{label:'NOXIS',branch:'Hệ phụ',color:'#67517f'},
    Aquilo:{label:'AQUILO',branch:'Hệ chính',color:'#278fc8'}, Glacio:{label:'GLACIO',branch:'Hệ phụ',color:'#4b9eaf'},
    Verdi:{label:'VERDI',branch:'Hệ chính',color:'#36864d'}, Solum:{label:'SOLUM',branch:'Hệ phụ',color:'#967044'},
    Volta:{label:'VOLTA',branch:'Hệ chính',color:'#6f54cf'}, Solis:{label:'SOLIS',branch:'Hệ phụ',color:'#c69b19'},
    Zephyro:{label:'ZEPHYRO',branch:'Hệ chính',color:'#258e83'}
  };
  const CARD_ARTWORK = {
    tsv1:'Thẻ Siêu Việt/tsv1/tsv1.png', tsv2:'Thẻ Siêu Việt/tsv2/tsv2.png',
    tsv3:'Thẻ Siêu Việt/tsv3/tsv3.png', tsv4:'Thẻ Siêu Việt/tsv4/tsv4.png',
    tdb1:'Thẻ Đặc Biệt/tdb1/tdb1.png', tdb2:'Thẻ Đặc Biệt/tdb2/tdb2.png', tdb3:'Thẻ Đặc Biệt/tdb3/tdb3.png',
    tp1:'Thẻ Phép/tp1/tp1.png', tp2:'Thẻ Phép/tp2/tp2.png', tp3:'Thẻ Phép/tp3/tp3.png',
    tp4:'Thẻ Phép/tp4/tp4.png', tp5:'Thẻ Phép/tp5/tp5.png'
  };
  const CARD_DESCRIPTIONS = {
    firefly:'Tiên Phong · Nhân vật tấn công chủ lực. Bấm thẻ trên sân để xem kỹ năng.',
    'demo-defense':'Phòng Vệ · Nhân vật hỗ trợ tuyến trước.',
    tsv1:'Cường Hóa · Kéo lên một nhân vật trên sân để tăng 20% ATK trong 2 hiệp.',
    tsv2:'Xúc Xắc · Tốn 25 Syx. Tung xúc xắc: 1–3 tăng 15% DEF cả đội trong 3 hiệp; 4–5 tăng 15% ATK trong 3 hiệp; 6 nhận cả hai hiệu ứng suốt trận.',
    tsv3:'Trái Tim Hỏa Long · Tốn 40 Syx. Kéo lên một nhân vật: tăng ATK trong 2 hiệp và gây thêm sát thương Iriso theo HP tối đa mục tiêu. Nhân vật Iriso nhận hiệu ứng mạnh hơn.',
    tsv4:'Giày Tốc Độ · Tốn 35 Syx. Kéo lên một nhân vật để tăng tốc độ, đổi một phần DEF lấy sát thương gây ra lâu dài; Zephyro và Volta nhận thêm hiệu ứng.',
    tdb1:'Cuồng Chiến · Hy sinh 400 HP người chơi để cả đội tăng 20% sát thương trong 2 hiệp.',
    tdb2:'Phá Bỏ Giới Hạn · Mất 100 HP người chơi, tăng giới hạn Syx lên 250.',
    tdb3:'Thủ Lĩnh · Cần ít nhất 2 nhân vật trên sân. Kéo lên nhân vật muốn chỉ huy để tăng chỉ số theo số nhân vật đang có.',
    tp1:'Quả Cầu Lửa · Tốn 10 Syx. Bấm dùng ngay rồi chọn một kẻ địch: gây sát thương Iriso bằng 5% HP tối đa và gây Cháy trong 2 hiệp.',
    tp2:'Mộ · Tốn 10 Syx. Đặt úp vào ô Phép; khi lá đầu tiên của đối thủ bị kết liễu, đưa lá đó vào chồng bài đã bốc.',
    tp3:'Ẩn Thân · Tốn 10 Syx. Đặt úp vào ô Phép; bảo vệ đồng minh đang nguy cấp khỏi đòn đánh kế tiếp rồi hồi 2% HP tối đa.',
    tp4:'Trị Liệu · Tốn 10 Syx. Bấm dùng ngay để hồi 250 HP cho người chơi.',
    tp5:'Syx · Tốn 10 Syx. Bấm dùng ngay để hồi đầy Syx.'
  };
  if (elementMenu && elementGuide) {
    elementMenu.addEventListener('click', event => {
      event.stopPropagation();
      const open = elementGuide.hidden;
      elementGuide.hidden = !open;
      elementMenu.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', event => {
      if (!event.target.closest('#elementGuide, #elementMenu')) {
        elementGuide.hidden = true;
        elementMenu.setAttribute('aria-expanded', 'false');
      }
    });
  }
  function applyElementBadge(card) {
    const artwork = CARD_ARTWORK[card?.dataset.cardId];
    if (artwork && !card.querySelector('.full-card-art')) {
      card.classList.add('full-art-card');
      const image = document.createElement('img');
      image.className = 'full-card-art';
      image.src = artwork;
      image.alt = card.dataset.cardName || 'Ảnh thẻ';
      image.draggable = false;
      image.addEventListener('error', () => card.classList.add('artwork-missing'), { once:true });
      card.prepend(image);
      let typeLabel = card.querySelector('.card-hover-role');
      if (!typeLabel) {
        typeLabel = document.createElement('span');
        typeLabel.className = 'card-hover-role';
        typeLabel.textContent = card.dataset.type || '';
        card.appendChild(typeLabel);
      }
    }
    const description = CARD_DESCRIPTIONS[card?.dataset.cardId];
    if (description) {
      card.removeAttribute('title');
      let tooltip = card.querySelector('.card-description-tooltip');
      if (!tooltip) {
        tooltip = document.createElement('span');
        tooltip.className = 'card-description-tooltip';
        card.appendChild(tooltip);
      }
      const heading = document.createElement('strong');
      heading.textContent = card.dataset.cardName || card.querySelector('.card-type')?.textContent.trim() || 'Thẻ bài';
      const category = document.createElement('small');
      category.textContent = card.dataset.type || '';
      const body = document.createElement('span');
      body.textContent = description.includes(' · ') ? description.slice(description.indexOf(' · ') + 3) : description;
      tooltip.replaceChildren(heading, category, body);
    }
    const info = ELEMENTS[card?.dataset.element];
    if (!info) return;
    let badge = card.querySelector('.card-element');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'card-element';
      card.appendChild(badge);
    }
    badge.dataset.element = card.dataset.element;
    badge.textContent = info.label;
    badge.title = info.label + ' · ' + info.branch;
    badge.style.setProperty('--element-color', info.color);
  }
  const playerSpellSlots = [...document.querySelectorAll('.player-spell-zone .spell-slot')];
  const playerSlots = [...document.querySelectorAll('.arena .player-front .slot, .arena .player-back .slot')];
  const enemyFrontSlots = [...document.querySelectorAll('.arena .enemy-front .slot')];
  const enemyBackSlots = [...document.querySelectorAll('.arena .enemy-back .slot')];
  const allEnemySlots = [...enemyFrontSlots, ...enemyBackSlots];
  if (!hand || !playerDeck || !toast || !playerSlots.length) return;

  /* ================= Cấu hình Kỹ Năng ================= */
  const FIREFLY_BASE_SKILLS = [
    { kind:'basic', pos:'tl', iconFile:'Tiên Phong/Firefly/firefly4.png', title:'TẤN CÔNG THƯỜNG', name:'Chỉ Lệnh: Lực Đẩy Bùng Phát', cost:0, targetMode:'single_enemy', desc:'Gây ST Iriso cho 1 kẻ địch.' },
    { kind:'combat', pos:'tr', iconFile:'Tiên Phong/Firefly/firefly5.png', title:'CHIẾN KỸ', name:'Chỉ Lệnh: Oanh Tạc Trên Không', cost:45, targetMode:'blast_enemy', desc:'Gây ST Iriso cho tối đa 3 kẻ địch; mục tiêu ở giữa nhận thêm 15% ST.' }
  ];
  const FIREFLY_EMPOWERED_SKILLS = [
    { kind:'empowered-basic', pos:'tl', iconFile:'Tiên Phong/Firefly/firefly1.png', title:'TẤN CÔNG THƯỜNG', name:'Đom Đóm IV - Nhát Chém Kích Nổ', cost:0, targetMode:'single_enemy', desc:'Gây ST Iriso bằng 20% HP tối đa của mục tiêu + 85% ATK của Firefly.' },
    { kind:'empowered-combat', pos:'tr', iconFile:'Tiên Phong/Firefly/firefly2.png', title:'CHIẾN KỸ', name:'Đom Đóm IV - Sao Chết Quá Tải', cost:45, targetMode:'blast_enemy', desc:'Gây ST Iriso cho tối đa 3 kẻ địch bằng 30% HP tối đa của mỗi mục tiêu + 150% ATK Firefly; gắn Giảm giáp.' }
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
      cost: 15,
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
      cost: 0,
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
      cost: 10,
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
  const MAX_PLAYS_PER_TURN = Number.POSITIVE_INFINITY;
  const FIREFLY_VIDEO_SRC = './Tiên Phong/Firefly/Fyrefly_Type-IV_Deathstar_Overload_Preview (online-video-cutter.com).mp4';

  let battleFinished=false;
  const state = {
    player: { hp: 1000, maxHp: 1000, syx: 100, maxSyx: 100, reserve: 0, playsThisTurn: 0, deck: 20, didSomething: false, drewThisTurn: false },
    enemy: { hp: 1000, maxHp: 1000, syx: 100, maxSyx: 100, reserve: 0, playsThisTurn: 0, deck: 20, aiActionsLeft: 5, didSomething: false, drewThisTurn: false }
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
    if (syxVal) syxVal.textContent = `${data.syx} / ${data.maxSyx || MAX_SYX}`;
    if (reserveVal) reserveVal.textContent = `DỰ TRỮ ${data.reserve} / ${MAX_RESERVE}`;
    if (deckCount) deckCount.textContent = data.deck;

    if (pipsWrap) {
      const pipCount = Math.ceil((data.maxSyx || MAX_SYX) / 25);
      while (pipsWrap.children.length < pipCount) pipsWrap.appendChild(document.createElement('i'));
      while (pipsWrap.children.length > pipCount) pipsWrap.lastElementChild.remove();
      pipsWrap.style.setProperty('--pip-count', String(pipCount));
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
    data.didSomething = true;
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
    const before=data.syx+data.reserve;
    const total = data.syx + amount;
    const cap = data.maxSyx || MAX_SYX;
    if (total <= cap) {
      data.syx = total;
    } else {
      const overflow = total - cap;
      data.syx = cap;
      data.reserve = Math.min(MAX_RESERVE, data.reserve + overflow);
    }
    updateResourceUI(who);
    if(amount>0){const resource=document.querySelector(who==='player'?'#playerStatus .syx-resource':'#enemyStatus .syx-resource');if(resource){resource.classList.remove('syx-gain-pulse');void resource.offsetWidth;resource.classList.add('syx-gain-pulse');window.setTimeout(()=>resource.classList.remove('syx-gain-pulse'),900);showEffectWord(resource,`+${Math.min(amount,(data.syx+data.reserve)-before)} SYX`,'gold');}}
  }

  function updateTurnBadgeText() {
    if (badges.player) {
      badges.player.textContent = `LƯỢT CỦA BẠN · ĐÃ DÙNG ${state.player.playsThisTurn} THẺ`;
    }
  }

  updateResourceUI('player');
  updateResourceUI('enemy');

  /* ================= Quản lý bài trên tay & Kéo thả ================= */
  const MAX_HAND = 7;
  let draggedCard = null;
  let toastTimer = 0;
  let drawCursor = 0;
  const recoveredDeckCards = [];
  let drawTurnPending = false;

  const liveHandCards = () => [...hand.querySelectorAll('.hand-card')];
  const cardType = card => card?.dataset.type || card?.querySelector('.card-type')?.textContent.trim() || '';
  const rowOf = slot => slot.closest('.player-front') ? 'front' : 'back';
  const expected = row => row === 'front' ? 'PHÒNG VỆ' : 'TIÊN PHONG';

  const templates = liveHandCards().map(card => card.cloneNode(true));
  const CARD_COLLECTION = [
    {id:'firefly-copy-2',type:'TIÊN PHONG',name:'Firefly',cost:25},
    {id:'firefly-copy-3',type:'TIÊN PHONG',name:'Firefly',cost:25},
    {id:'tsv2',type:'SIÊU VIỆT',name:'Xúc Xắc',cost:25},
    {id:'tsv3',type:'SIÊU VIỆT',name:'Trái Tim Hỏa Long',cost:40},
    {id:'tsv4',type:'SIÊU VIỆT',name:'Giày Tốc Độ',cost:35},
    {id:'tp2',type:'PHÉP',name:'Mộ',cost:10},
    {id:'tp3',type:'PHÉP',name:'Ẩn Thân',cost:10},
    {id:'tp4',type:'PHÉP',name:'Trị Liệu',cost:10},
    {id:'tp5',type:'PHÉP',name:'Syx',cost:10},
    {id:'tdb2',type:'ĐẶC BIỆT',name:'Phá Bỏ Giới Hạn',cost:0},
    {id:'tdb3',type:'ĐẶC BIỆT',name:'Thủ Lĩnh',cost:0}
  ];
  const starterIds = new Set(templates.map(card => card.dataset.cardId));
  CARD_COLLECTION.forEach(def => {
    if (starterIds.has(def.id)) return;
    const prototype = templates.find(card => cardType(card) === def.type);
    if (!prototype) return;
    const card = prototype.cloneNode(true);
    card.dataset.cardId = def.id;
    card.dataset.cardName = def.name;
    card.dataset.cost = String(def.cost);
    card.querySelector('.card-cost').textContent = String(def.cost);
    card.querySelector('.card-type').textContent = def.name.toUpperCase();
    card.title = def.name;
    templates.push(card);
  });
  const repeatableCardTypes = new Set(['PHÉP', 'SIÊU VIỆT']);
  const uniqueCardIdsUsed = new Set(liveHandCards()
    .filter(card => !repeatableCardTypes.has(cardType(card)))
    .map(card => card.dataset.cardId || card.dataset.cardName || cardType(card)));
  const drawnCardIds = new Set(liveHandCards().map(card => card.dataset.cardId || card.dataset.cardName || cardType(card)));
  function nextDrawableTemplate() {
    let repeatableFallback = null;
    for (let checked = 0; checked < templates.length; checked += 1) {
      const template = templates[drawCursor++ % templates.length];
      const type = cardType(template);
      const id = template.dataset.cardId || template.dataset.cardName || type;
      const repeatable = repeatableCardTypes.has(type);
      if (!repeatable && uniqueCardIdsUsed.has(id)) continue;
      if (!drawnCardIds.has(id)) {
        drawnCardIds.add(id);
        if (!repeatable) uniqueCardIdsUsed.add(id);
        return template;
      }
      if (repeatable && !repeatableFallback) repeatableFallback = template;
    }
    if (repeatableFallback) {
      drawnCardIds.add(repeatableFallback.dataset.cardId || repeatableFallback.dataset.cardName || cardType(repeatableFallback));
      return repeatableFallback;
    }
    return null;
  }

  function showToast(message, success = false, info = false) {
    toast.textContent = message;
    toast.classList.toggle('success', success);
    toast.classList.toggle('info', info);
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), success ? 2200 : 2800);
  }

  function showBattleResult(won, reason = '') {
    if(battleFinished) return;
    battleFinished=true;
    clearAiTimers?.();
    const overlay=document.createElement('div');
    overlay.className=`battle-result-overlay ${won?'is-victory':'is-defeat'}`;
    overlay.setAttribute('role','dialog');
    overlay.setAttribute('aria-label',won?'Chiến thắng':'Thất bại');
    if(!won){
      const video=document.createElement('video');
      video.className='battle-defeat-video';
      video.src='./defeat.mp4';
      video.autoplay=true; video.muted=true; video.playsInline=true; video.preload='auto';
      video.addEventListener('ended',()=>overlay.classList.add('video-ended'));
      overlay.appendChild(video);
      const label=document.createElement('strong');
      label.className='battle-result-title'; label.textContent='THẤT BẠI';
      overlay.appendChild(label);
      video.play().catch(()=>overlay.classList.add('video-unavailable'));
    }else{
      const glow=document.createElement('div'); glow.className='victory-sigil'; glow.textContent='✦';
      const label=document.createElement('strong'); label.className='battle-result-title'; label.textContent='CHIẾN THẮNG';
      overlay.append(glow,label);
    }
    if(reason){const note=document.createElement('span');note.className='battle-result-reason';note.textContent=reason;overlay.appendChild(note);}
    document.body.appendChild(overlay);
    requestAnimationFrame(()=>overlay.classList.add('show'));
    if(endTurnBtn) endTurnBtn.disabled=true;
    document.querySelectorAll('.hand-card').forEach(card=>card.draggable=false);
  }

  function showEffectWord(target, text, kind = 'gold') {
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const word = document.createElement('div');
    word.className = `combat-effect-word effect-word-${kind}`;
    word.textContent = text;
    word.style.left = `${rect.left + rect.width / 2}px`;
    word.style.top = `${rect.top + rect.height / 2}px`;
    document.body.appendChild(word);
    window.setTimeout(() => word.remove(), 1450);
  }

  function playTargetAura(target, kind, word, duration = 1550) {
    if (!target) return;
    target.classList.remove(`effect-aura-${kind}`);
    void target.offsetWidth;
    target.classList.add(`effect-aura-${kind}`);
    window.setTimeout(() => target.classList.remove(`effect-aura-${kind}`), duration);
    if (word) window.setTimeout(() => showEffectWord(target, word, kind), Math.min(850, duration * .55));
  }

  function playDragonFlame(target) {
    if (!target) return;
    const from = (document.querySelector('#playerStatus') || document.querySelector('.bottom-row')).getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const sx = from.left + from.width * .56;
    const sy = from.top + from.height * .48;
    const tx = to.left + to.width * .5;
    const ty = to.top + to.height * .52;
    const angle = Math.atan2(ty - sy, tx - sx) * 180 / Math.PI;
    [-12, 0, 12].forEach((spread, index) => {
      const jet = document.createElement('span');
      jet.className = 'dragon-flame-jet';
      document.body.appendChild(jet);
      jet.animate([
        {left:`${sx}px`,top:`${sy}px`,transform:`translate(-50%,-50%) rotate(${angle + spread}deg) scale(.45)`,opacity:0},
        {left:`${sx + (tx-sx)*.54}px`,top:`${sy + (ty-sy)*.54}px`,transform:`translate(-50%,-50%) rotate(${angle + spread}deg) scale(1)`,opacity:1,offset:.58},
        {left:`${tx + Math.cos((angle+spread)*Math.PI/180)*18}px`,top:`${ty + Math.sin((angle+spread)*Math.PI/180)*18}px`,transform:`translate(-50%,-50%) rotate(${angle + spread}deg) scale(.18)`,opacity:0}
      ],{duration:640,easing:'cubic-bezier(.18,.72,.25,1)',delay:index*90,fill:'forwards'});
      window.setTimeout(()=>jet.remove(),850+index*90);
    });
    window.setTimeout(()=>showEffectWord(target,'HỎA LONG','dragon-heart'),440);
  }

  async function launchFireball(targetSlot, sourceOverride = null) {
    const target = targetSlot?.querySelector('.placed-card');
    if (!target) return;
    const source = sourceOverride || document.querySelector('.player-front') || document.querySelector('.playerStatus') || document.querySelector('#playerStatus');
    const from = source?.getBoundingClientRect() || {left:innerWidth*.5,top:innerHeight*.82,width:0,height:0};
    const to = target.getBoundingClientRect();
    const shot = document.createElement('div');
    shot.className = 'fireball-shot';
    shot.textContent = '✹';
    document.body.appendChild(shot);
    const sx=from.left+from.width/2, sy=from.top+from.height*.25;
    const ex=to.left+to.width/2, ey=to.top+to.height/2;
    shot.animate([
      {left:`${sx}px`,top:`${sy}px`,transform:'translate(-50%,-50%) scale(.45) rotate(0deg)',opacity:0},
      {left:`${sx+(ex-sx)*.5}px`,top:`${sy+(ey-sy)*.5-45}px`,transform:'translate(-50%,-50%) scale(1.1) rotate(170deg)',opacity:1,offset:.55},
      {left:`${ex}px`,top:`${ey}px`,transform:'translate(-50%,-50%) scale(.72) rotate(330deg)',opacity:1}
    ],{duration:820,easing:'cubic-bezier(.25,.75,.3,1)',fill:'forwards'});
    await new Promise(resolve=>setTimeout(resolve,820));
    shot.remove();
    showEffectWord(target,'CHÁY','burn');
  }

  function setEmpowerWaveAura(card, active = true) {
    if(!card) return;
    card.querySelector('.tsv1-wave-aura')?.remove();
    if(!active) return;
    const aura=document.createElement('span');
    aura.className='tsv1-wave-aura';
    aura.setAttribute('aria-hidden','true');
    aura.innerHTML='<i></i><i></i><i></i>';
    card.appendChild(aura);
    window.setTimeout(() => aura.remove(), 1900);
  }

  function playHealPulse(target) {
    if (!target) return;
    target.classList.remove('effect-aura-heal');
    void target.offsetWidth;
    target.classList.add('effect-aura-heal');
    window.setTimeout(()=>target.classList.remove('effect-aura-heal'),1500);
    const rect=target.getBoundingClientRect();
    for(let i=0;i<5;i++){
      const plus=document.createElement('span');
      plus.className='heal-plus-particle';
      plus.textContent='+';
      plus.style.left=`${rect.left+rect.width*(.2+i*.15)}px`;
      plus.style.top=`${rect.top+rect.height*.55}px`;
      plus.style.animationDelay=`${i*.12}s`;
      document.body.appendChild(plus);
      window.setTimeout(()=>plus.remove(),1500);
    }
    showEffectWord(target,'TRỊ LIỆU','heal');
  }

  function animateSyxExpansion() {
    const resource=document.querySelector('#playerStatus .syx-resource');
    if(!resource) return;
    resource.classList.remove('syx-limit-burst');
    void resource.offsetWidth;
    resource.classList.add('syx-limit-burst');
    showEffectWord(resource,'GIỚI HẠN SYX +150','gold');
    window.setTimeout(()=>resource.classList.remove('syx-limit-burst'),1700);
  }

  function tearUtilityCard(slot, effectName) {
    const utility=slot?.querySelector('.utility-card');
    if(!slot||!utility) return;
    showEffectWord(slot,effectName,'ghost');
    utility.classList.add('utility-card-tear');
    window.setTimeout(()=>{
      slot.classList.remove('has-card');
      delete slot.dataset.cardId;
      delete slot.dataset.cardName;
      delete slot.dataset.triggered;
      slot.title='';
      slot.setAttribute('aria-label','Ô phép úp');
      slot.innerHTML='＋';
    },720);
  }

  function triggerGraveSpell(deadSlot, deadCard) {
    if(!deadSlot?.classList.contains('enemy-slot')) return;
    const trap=playerSpellSlots.find(item=>item.dataset.cardId==='tp2'&&item.classList.contains('has-card')&&item.dataset.triggered!=='true');
    if(!trap) return;
    trap.dataset.triggered='true';
    const spellCard=trap.querySelector('.utility-card');
    const deck=document.querySelector('.player-deck');
    spellCard?.classList.add('grave-awaken');
    showEffectWord(trap,'MỘ','ghost');
    const deadType=cardType(deadCard)||'TIÊN PHONG';
    const recoveredTemplate=templates.find(template=>cardType(template)===deadType)?.cloneNode(true);
    if(recoveredTemplate){
      recoveredTemplate.dataset.cardId=`mộ-${deadType.toLowerCase().replace(/[^a-z0-9]+/g,'-')}-${Date.now()}`;
      recoveredTemplate.dataset.cardName=deadCard.dataset.cardName||deadType;
      recoveredTemplate.dataset.type=deadType;
      recoveredDeckCards.push(recoveredTemplate);
    }
    const ghost=deadCard.cloneNode(true);
    ghost.classList.add('grave-card-ghost');
    const origin=deadCard.getBoundingClientRect();
    ghost.style.left=`${origin.left}px`; ghost.style.top=`${origin.top}px`;
    ghost.style.width=`${origin.width}px`; ghost.style.height=`${origin.height}px`;
    document.body.appendChild(ghost);
    const dest=deck?.getBoundingClientRect()||{left:innerWidth*.15,top:innerHeight*.85,width:40,height:60};
    ghost.animate([
      {transform:'translate(0,0) scale(1) rotate(0)',opacity:1,filter:'drop-shadow(0 0 5px #b6c6d9)'},
      {transform:`translate(${dest.left+dest.width/2-origin.left-origin.width/2}px,${dest.top+dest.height/2-origin.top-origin.height/2-90}px) scale(1.15) rotate(180deg)`,opacity:1,filter:'drop-shadow(0 0 22px #b8d8ff)' ,offset:.52},
      {transform:`translate(${dest.left+dest.width/2-origin.left-origin.width/2}px,${dest.top+dest.height/2-origin.top-origin.height/2}px) scale(.16) rotate(390deg)`,opacity:.1,filter:'drop-shadow(0 0 16px #c5dcff)'}
    ],{duration:1150,easing:'cubic-bezier(.18,.8,.25,1)',fill:'forwards'});
    state.player.deck+=1;
    updateResourceUI('player');
    window.setTimeout(()=>ghost.remove(),1200);
    window.setTimeout(()=>tearUtilityCard(trap,'MỘ KÍCH HOẠT'),'500');
    showToast('Mộ đào lá bài vừa bị tiêu diệt vào chồng bài của bạn.',true);
  }

  function triggerHiddenSpell(slot, placed) {
    const trap=playerSpellSlots.find(item=>item.dataset.cardId==='tp3'&&item.classList.contains('has-card')&&item.dataset.triggered!=='true');
    if(!trap) return false;
    trap.dataset.triggered='true';
    placed.dataset.hiddenTurns='1';
    placed.dataset.hiddenHeal=String(Math.max(1,Math.round(Number(placed.dataset.maxHp||300)*.02)));
    placed.classList.add('is-hidden-card');
    playTargetAura(placed,'ghost','ẨN THÂN',1050);
    tearUtilityCard(trap,'ẨN THÂN');
    return true;
  }

  async function playBasicBattleStrike(caster,target) {
    const from=caster.getBoundingClientRect(),to=target.getBoundingClientRect();
    const shot=document.createElement('div'); shot.className='battle-projectile'; document.body.appendChild(shot);
    const sx=from.left+from.width/2,sy=from.top+from.height/2,tx=to.left+to.width/2,ty=to.top+to.height/2;
    shot.animate([{left:`${sx}px`,top:`${sy}px`,opacity:0,transform:'translate(-50%,-50%) scale(.35) rotate(-25deg)'},{left:`${sx+(tx-sx)*.5}px`,top:`${sy+(ty-sy)*.5-25}px`,opacity:1,transform:'translate(-50%,-50%) scale(1.15) rotate(30deg)',offset:.56},{left:`${tx}px`,top:`${ty}px`,opacity:.9,transform:'translate(-50%,-50%) scale(.4) rotate(120deg)'}],{duration:510,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'});
    await new Promise(resolve=>setTimeout(resolve,510)); shot.remove();
  }

  function showLeaderFlag(target, allies) {
    if(!target) return;
    target.classList.add('has-leader-flag');
    const flag=document.createElement('div');
    flag.className='leader-flag-3d';
    flag.innerHTML='<span class="leader-flag-cloth">★</span><b>THỦ LĨNH</b>';
    target.appendChild(flag);
    const destination=target.getBoundingClientRect();
    allies.filter(slot=>slot.querySelector('.placed-card')!==target).forEach((slot,index)=>{
      const card=slot.querySelector('.placed-card'); if(!card) return;
      const r=card.getBoundingClientRect();
      const mote=document.createElement('i'); mote.className='leader-energy-mote';
      mote.style.left=`${r.left+r.width/2}px`; mote.style.top=`${r.top+r.height/2}px`;
      document.body.appendChild(mote);
      mote.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${destination.left+destination.width/2-r.left-r.width/2}px,${destination.top+destination.height/2-r.top-r.height/2}px) scale(.15)`,opacity:0}],{duration:780+index*100,easing:'ease-in',fill:'forwards'});
      window.setTimeout(()=>mote.remove(),1000+index*100);
    });
    playTargetAura(target,'leader','CHỈ HUY',1500);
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
    playerSpellSlots.forEach(slot => slot.classList.remove('valid-target', 'drop-hover', 'invalid-drop'));
    liveHandCards().forEach(card => card.classList.remove('is-dragging'));
  }

  function consumeHandCard(card) {
    card.classList.add('card-consume');
    window.setTimeout(() => { card.remove(); updateHandCounts(); }, 300);
  }

  function activateInstantSpell(card) {
    if (!canAct()) { showToast('Chưa đến lượt của bạn.', false, true); return; }
    const id = card.dataset.cardId;
    const cost = Number(card.dataset.cost || 10);
    if (id === 'tp1') {
      const targets = allEnemySlots.filter(slot => slot.classList.contains('occupied'));
      if (!targets.length) { showToast('Chưa có kẻ địch trên sân để dùng Quả Cầu Lửa.', false, true); return; }
      clearTargetingMode();
      const backdrop = document.createElement('div');
      backdrop.className = 'target-backdrop';
      document.body.appendChild(backdrop);
      targets.forEach(slot => { slot.classList.add('enemy-targetable'); slot.appendChild(makeOverlay('attack')); });
      document.querySelector('.scene')?.classList.add('targeting');
      targetingState = { mode:'instant-spell', casterCard:card, skill:{name:card.dataset.cardName || 'Quả Cầu Lửa',cost}, need:1 };
      showToast('Chọn kẻ địch để dùng Quả Cầu Lửa.', false, true);
      return;
    }
    if (!spendSyx('player', cost)) { showToast(`Không đủ Syx! Thẻ ${card.dataset.cardName} cần ${cost} Syx.`); return; }
    if (id === 'tp4') {
      const healed = Math.min(250, state.player.maxHp - state.player.hp);
      state.player.hp += healed;
      updateResourceUI('player');
      playHealPulse(document.querySelector('#playerStatus .hp-resource') || document.querySelector('.profile-player'));
      floatDamage(document.querySelector('.profile-player') || document.querySelector('.bottom-row'), `+${healed} HP`, 'heal');
      showToast(`Trị Liệu hồi ${healed} HP cho người chơi.`, true);
    } else if (id === 'tp5') {
      const restored = state.player.maxSyx - state.player.syx;
      state.player.syx = state.player.maxSyx;
      updateResourceUI('player');
      const syxResource=document.querySelector('#playerStatus .syx-resource');
      syxResource?.classList.add('syx-gain-pulse');
      showEffectWord(syxResource,`+${restored} SYX`,'gold');
      window.setTimeout(()=>syxResource?.classList.remove('syx-gain-pulse'),900);
      showToast(`Syx hồi đầy: +${restored} Syx.`, true);
    } else return;
    state.player.playsThisTurn += 1;
    updateTurnBadgeText();
    consumeHandCard(card);
  }

  function createDiceVisual() {
    const pipLayouts={1:[5],2:[1,9],3:[1,5,9],4:[1,3,7,9],5:[1,3,5,7,9],6:[1,3,4,6,7,9]};
    const dice=document.createElement('div');
    dice.className='dice-roll-fx is-rolling';
    const cubeFaces=Array.from({length:6},(_,i)=>`<span class="dice-cube-face dice-cube-face-${i+1}">${Array.from({length:9},(_,dot)=>`<i class="${pipLayouts[i+1].includes(dot+1)?'pip-on':''}"></i>`).join('')}</span>`).join('');
    dice.innerHTML=`<div class="dice-cube-scene"><div class="dice-cube">${cubeFaces}</div></div><b class="dice-roll-number">1</b><small>XÚC XẮC</small>`;
    return dice;
  }

  async function rollDiceVisual(dice, ticks = 28) {
    let roll=1, count=0;
    await new Promise(resolve=>{
      const timer=window.setInterval(()=>{
        roll=1+Math.floor(Math.random()*6);
        dice.querySelector('.dice-roll-number').textContent=String(roll);
        count+=1;
        if(count>=ticks){window.clearInterval(timer);resolve();}
      },105);
    });
    dice.classList.remove('is-rolling');
    dice.dataset.result=String(roll);
    dice.classList.add('is-settled');
    return roll;
  }

  async function activateDiceCard(card) {
    if (!canAct()) { showToast('Chưa đến lượt của bạn.', false, true); return; }
    if (card.dataset.rolling === 'true') return;
    const cost = Number(card.dataset.cost || 25);
    if (!spendSyx('player', cost)) { showToast(`Không đủ Syx! Cần ${cost} Syx.`); return; }
    card.dataset.rolling='true';
    state.player.playsThisTurn += 1;
    updateTurnBadgeText();
    consumeHandCard(card);
    const arena=document.querySelector('.arena');
    const dice=createDiceVisual();
    arena?.appendChild(dice);
    const roll=await rollDiceVisual(dice);
    const allies=playerSlots.filter(slot=>slot.classList.contains('occupied'));
    allies.forEach(slot=>{
      const target=slot.querySelector('.placed-card'); if(!target) return;
      if(roll<=3||roll===6){target.dataset.diceDefBonus='.15';addEffectMarker(slot,'dice-def',`Xúc Xắc · +15% DEF${roll===6?' suốt trận':' trong 3 hiệp'}`,'def.png');}
      if(roll>=4||roll===6){target.dataset.diceDmgBonus='.15';addEffectMarker(slot,'dice-atk',`Xúc Xắc · +15% ATK${roll===6?' suốt trận':' trong 3 hiệp'}`,'atk.png');}
      target.dataset.diceBuffTurns=roll===6?'999':'3';
      target.classList.add('command-aura');
      showEffectWord(target,roll===6?'ATK + DEF':roll<=3?'DEF +15%':'ATK +15%',roll<=3?'def':'gold');
    });
    showEffectWord(dice,`KẾT QUẢ ${roll}`,'gold');
    showToast(roll===6?'Xúc Xắc ra 6: cả đội tăng 15% ATK và DEF suốt trận.':roll<=3?`Xúc Xắc ra ${roll}: cả đội tăng 15% DEF trong 3 hiệp.`:`Xúc Xắc ra ${roll}: cả đội tăng 15% ATK trong 3 hiệp.`,true);
    window.setTimeout(()=>dice.remove(),2200);
  }

  function activateSpecialCard(card) {
    if (!canAct()) { showToast('Chưa đến lượt của bạn.', false, true); return; }
    if (state.player.playsThisTurn >= MAX_PLAYS_PER_TURN) {
      showToast('Không thể kích hoạt thẻ lúc này.', false, true); return;
    }
    const id = card.dataset.cardId || '';
    const name = card.dataset.cardName || 'Đặc Biệt';
    if (id === 'tdb1' || name === 'Cuồng Chiến') {
      if (state.player.hp <= 400) { showToast('Cần còn hơn 400 HP để kích hoạt Cuồng Chiến.', false, true); return; }
      state.player.hp -= 400;
      const hpResource=document.querySelector('#playerStatus .hp-resource');
      hpResource?.classList.add('blood-sacrifice');
      showEffectWord(hpResource,'CUỒNG CHIẾN','crimson');
      window.setTimeout(()=>hpResource?.classList.remove('blood-sacrifice'),1500);
      state.player.teamDamageBonus = 0.20;
      state.player.teamDamageTurns = 2;
      playerSlots.filter(slot => slot.classList.contains('occupied')).forEach(slot => addEffectMarker(slot, 'team-damage', 'Cuồng Chiến · Cả đội +20% sát thương · Còn 2 hiệp', 'buff.png'));
      updateResourceUI('player');
      state.player.playsThisTurn += 1;
      state.player.didSomething = true;
      updateTurnBadgeText();
      consumeHandCard(card);
      showToast('Cuồng Chiến kích hoạt: hy sinh 400 HP, cả đội tăng 20% sát thương trong 2 hiệp.', true);
      return;
    }
    if (id === 'tdb2' || name === 'Phá Bỏ Giới Hạn') {
      if (state.player.hp <= 100) { showToast('Cần còn hơn 100 HP để kích hoạt thẻ này.', false, true); return; }
      state.player.hp -= 100;
      state.player.maxSyx = 250;
      updateResourceUI('player');
      animateSyxExpansion();
      state.player.playsThisTurn += 1;
      state.player.didSomething = true;
      updateTurnBadgeText();
      consumeHandCard(card);
      showToast('Phá Bỏ Giới Hạn: Syx tối đa tăng lên 250, mất 100 HP.', true);
      return;
    }
    if (id === 'tdb3' || name === 'Thủ Lĩnh') {
      const allies = playerSlots.filter(slot => slot.classList.contains('occupied'));
      if (allies.length < 2) { showToast('Thủ Lĩnh cần ít nhất 2 nhân vật trên sân.', false, true); return; }
      const leader = allies[0].querySelector('.placed-card');
      if (!leader) return;
      leader.dataset.commandBuff = 'true';
      leader.dataset.atk = String(Math.round(Number(leader.dataset.atk || 100) * (1 + allies.length * .20)));
      leader.classList.add('command-aura');
      state.player.playsThisTurn += 1;
      state.player.didSomething = true;
      updateTurnBadgeText();
      card.remove(); updateHandCounts();
      showToast(`Thủ Lĩnh đã chỉ huy ${leader.dataset.cardName || 'nhân vật'}: +${allies.length * 20}% ATK.`, true);
      return;
    }
    showToast('Thẻ Đặc Biệt này chưa có điều kiện kích hoạt trong bản thử.', false, true);
  }

  function bindHandCard(card) {
    if (card.dataset.interactionBound) return;
    card.dataset.interactionBound = 'true';
    const type = cardType(card);
    const id = card.dataset.cardId || '';
    const isSpecial = type === 'ĐẶC BIỆT';
    const targetedSpecial = id === 'tdb3';
    const instantSpell = type === 'PHÉP' && ['tp1','tp4','tp5'].includes(id);
    const diceSuper = id === 'tsv2';
    card.draggable = (!isSpecial || targetedSpecial) && !instantSpell && !diceSuper;
    applyElementBadge(card);
    if ((isSpecial && !targetedSpecial) || instantSpell || diceSuper) {
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      const activateFromHand = event => {
        event.preventDefault(); event.stopPropagation();
        if (isSpecial) activateSpecialCard(card);
        else if (diceSuper) activateDiceCard(card);
        else activateInstantSpell(card);
      };
      card.addEventListener('click', activateFromHand);
      card.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') activateFromHand(event);
      });
    }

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
      playerSpellSlots.forEach(slot => slot.classList.toggle('valid-target', type === 'PHÉP'));
      if (type === 'ĐẶC BIỆT' && card.dataset.cardId !== 'tdb3') { event.preventDefault(); return; }
      playerSlots.forEach(slot => {
        const equipmentTarget = (type === 'SIÊU VIỆT' || (type === 'ĐẶC BIỆT' && card.dataset.cardId === 'tdb3')) && slot.classList.contains('occupied');
        slot.classList.toggle('valid-target', equipmentTarget || (!!expectedRow && rowOf(slot) === expectedRow));
        slot.classList.toggle('unconfigured', !expectedRow && type !== 'SIÊU VIỆT');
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
      showToast('Bạn đã cầm tối đa 7 thẻ (7/7).', false, true);
      return;
    }
    if (state.player.deck <= 0 || !templates.length) {
      showToast('Bộ bài đã hết!', false, true);
      return;
    }
    const drawTemplate = recoveredDeckCards.length ? recoveredDeckCards.shift() : nextDrawableTemplate();
    if (!drawTemplate) {
      showToast('Không còn thẻ đơn bản hợp lệ để rút.', false, true);
      return;
    }
    state.player.deck -= 1;
    state.player.drewThisTurn = true;
    drawTurnPending = true;
    updateResourceUI('player');

    const card = drawTemplate.cloneNode(true);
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
    syncBurningEffectIcon(placed);
    syncSupportEffectIcon(placed);
  }

  function ensureEffectTooltip(icon, description) {
    const row = icon?.parentElement;
    if (!row) return;
    let chip = icon.closest('.effect-chip');
    if (!chip) {
      chip = document.createElement('span');
      chip.className = 'effect-chip';
      row.insertBefore(chip, icon);
      chip.appendChild(icon);
    }
    let tooltip = chip.querySelector('.effect-tooltip');
    if (!tooltip) { tooltip = document.createElement('span'); tooltip.className = 'effect-tooltip'; chip.appendChild(tooltip); }
    const split = description.split(' · ');
    tooltip.replaceChildren();
    const heading = document.createElement('strong'); heading.textContent = split.shift() || 'Hiệu ứng';
    const text = document.createElement('span'); text.textContent = split.join(' · ');
    tooltip.append(heading, text);
    if (!chip.dataset.tooltipBound) {
      chip.dataset.tooltipBound = 'true';
      chip.tabIndex = 0;
      chip.addEventListener('pointerenter', () => chip.classList.add('tooltip-open'));
      chip.addEventListener('pointerleave', () => chip.classList.remove('tooltip-open'));
      chip.addEventListener('focus', () => chip.classList.add('tooltip-open'));
      chip.addEventListener('blur', () => chip.classList.remove('tooltip-open'));
    }
    icon.title = description;
    icon.setAttribute('aria-label', description);
  }

  function addEffectMarker(slot, id, description, iconSource) {
    const host = slot?.classList?.contains('slot') ? slot : slot?.closest('.slot');
    if (!host) return null;
    let row = host.querySelector(':scope > .placed-card-effect-row');
    if (!row) { row = document.createElement('div'); row.className = 'placed-card-effect-row'; host.appendChild(row); }
    let icon = row.querySelector(`[data-effect-id="${id}"]`);
    if (!icon) {
      icon = document.createElement('img');
      icon.className = 'placed-card-effect-icon';
      icon.dataset.effectId = id;
      icon.src = iconSource;
      icon.alt = description.split(' · ')[0];
      icon.onerror = () => {
        const fallback = document.createElement('span');
        fallback.className = 'placed-card-effect-icon effect-icon-fallback';
        fallback.dataset.effectId = id;
        fallback.textContent = id.includes('def') ? '🛡' : (id.includes('atk') ? '⚔' : (id.includes('tsv4') ? '⚡' : '✦'));
        icon.replaceWith(fallback);
      };
      row.appendChild(icon);
    }
    ensureEffectTooltip(icon, description);
    return icon;
  }

  function removeEffectMarker(slot, id) {
    const host = slot?.classList?.contains('slot') ? slot : slot?.closest('.slot');
    const row = host?.querySelector(':scope > .placed-card-effect-row');
    const icon = row?.querySelector(`[data-effect-id="${id}"]`);
    const chip = icon?.closest('.effect-chip');
    if (chip) chip.remove(); else icon?.remove();
    if (row && !row.children.length) row.remove();
  }

  function syncSupportEffectIcon(placed) {
    const turns = Number(placed.dataset.buffTurns || 0);
    const host = placed.closest('.slot') || placed;
    let row = host.querySelector(':scope > .placed-card-effect-row');
    let icon = row?.querySelector('[data-effect-id="firefly-support"]');
    if (turns <= 0) {
      const chip = icon?.closest('.effect-chip');
      if (chip) chip.remove(); else icon?.remove();
      if (row && !row.children.length) row.remove();
      return;
    }
    if (!row) { row = document.createElement('div'); row.className = 'placed-card-effect-row'; host.appendChild(row); }
    if (!icon) {
      icon = document.createElement('img'); icon.className = 'placed-card-effect-icon support-effect-icon';
      icon.dataset.effectId = 'firefly-support'; icon.src = 'buff.png'; icon.alt = 'Thiêu Đốt Giới Hạn';
      row.appendChild(icon);
    }
    ensureEffectTooltip(icon, `Thiêu Đốt Giới Hạn · Tăng 20% sát thương gây ra · Còn ${turns} hiệp`);
  }

  function syncBurningEffectIcon(placed) {
    if (!placed) return;
    const turns = Math.max(0, Number(placed.dataset.burningTurns || 0));
    const host = placed.closest('.slot') || placed;
    let row = host.querySelector(':scope > .placed-card-effect-row');
    let icon = row?.querySelector('[data-effect-id="burning"]');
    if (turns <= 0) {
      const chip = icon?.closest('.effect-chip');
      if (chip) chip.remove(); else icon?.remove();
      if (row && !row.children.length) row.remove();
      return;
    }
    if (!row) {
      row = document.createElement('div');
      row.className = 'placed-card-effect-row';
      host.appendChild(row);
    }
    if (!icon) {
      icon = document.createElement('img');
      icon.className = 'placed-card-effect-icon status-debuff-icon';
      icon.dataset.effectId = 'burning';
      icon.src = 'chay.png';
      icon.alt = 'Cháy';
      icon.onerror = () => {
        const fallback = document.createElement('span');
        fallback.className = 'placed-card-effect-icon status-debuff-icon';
        fallback.dataset.effectId = 'burning';
        fallback.textContent = '🔥';
        icon.replaceWith(fallback);
        icon = fallback;
      };
      row.appendChild(icon);
    }
    const description = '[Cháy] Gây sát thương Iriso bằng 2% HP tối đa khi đến lượt đối thủ.';
    ensureEffectTooltip(icon, description + ' Còn ' + turns + ' hiệp.');
  }

  function setBurningStatus(slot, turns) {
    const placed = slot?.querySelector('.placed-card');
    if (!placed) return;
    placed.dataset.burningTurns = String(Math.max(0, Number(turns) || 0));
    syncBurningEffectIcon(placed);
  }

  function damageCardSlot(slot, dmg) {
    const placed = slot.querySelector('.placed-card');
    if (!placed) return { killed:false, damage:0 };
    const armorBonus = Math.max(0, Number(placed.dataset.armorDown || 0));
    const defenseBonus = Math.max(0, Number(placed.dataset.defBonus || 0) + Number(placed.dataset.diceDefBonus || 0));
    let dealt = Math.round((dmg * (1 + armorBonus)) / (1 + defenseBonus));
    const previousHp = Math.max(0, Number(placed.dataset.hp || 300));
    if (Number(placed.dataset.hiddenTurns||0)>0) {
      showEffectWord(placed,'TRÁNH ĐÒN','ghost');
      return {killed:false,damage:0};
    }
    if (!slot.classList.contains('enemy-slot') && dealt>0 && previousHp/Math.max(1,Number(placed.dataset.maxHp||300))<=.3 && dealt>=previousHp && triggerHiddenSpell(slot,placed)) {
      syncCardMiniHp(slot);
      return {killed:false,damage:0};
    }
    const hp = Math.max(0, previousHp - dealt);
    placed.dataset.hp = String(hp);
    syncCardMiniHp(slot);
    if (hp <= 0 && dealt > previousHp) {
      const owner = slot.classList.contains('enemy-slot') ? 'enemy' : 'player';
      const overflow = dealt - previousHp;
      state[owner].hp = Math.max(0, state[owner].hp - overflow);
      updateResourceUI(owner);
      if(state[owner].hp<=0) showBattleResult(owner==='enemy',owner==='enemy'?'HP đối thủ đã về 0.':'HP của bạn đã về 0.');
      showToast('Sát thương thừa ' + overflow + ' chuyển sang HP ' + (owner === 'enemy' ? 'đối thủ' : 'của bạn') + '!', false, true);
    }

    if (hp <= 0) {
      triggerGraveSpell(slot,placed);
      if (!slot.classList.contains('enemy-slot') && enemyGraveReady) {
        enemyGraveReady=false;
        state.enemy.deck+=1;
        updateResourceUI('enemy');
        showEffectWord(document.querySelector('.enemy-deck'),'MỘ · THU HỒI','ghost');
        showToast('Mộ của đối thủ thu hồi lá bài vừa bị kết liễu.',false,true);
      }
      const arenaBox=document.querySelector('.arena')?.getBoundingClientRect();
      const cardBox=placed.getBoundingClientRect();
      const flyX=cardBox.left+cardBox.width/2 < (arenaBox?.left||innerWidth/2)+(arenaBox?.width||0)/2 ? -1 : 1;
      const flyY=slot.classList.contains('enemy-slot')?-1:1;
      placed.animate([
        {transform:'translate(0,0) rotate(0deg) scale(1)',opacity:1,filter:'brightness(1.8)'},
        {transform:`translate(${flyX*34}px,${flyY*-20}px) rotate(${flyX*18}deg) scale(1.08)`,opacity:1,filter:'brightness(1.5)',offset:.2},
        {transform:`translate(${flyX*230}px,${flyY*300}px) rotate(${flyX*135}deg) scale(.62)`,opacity:.62,filter:'blur(1px) brightness(1.35)',offset:.72},
        {transform:`translate(${flyX*380}px,${flyY*560}px) rotate(${flyX*250}deg) scale(.12)`,opacity:0,filter:'blur(4px)'}
      ],{duration:660,easing:'cubic-bezier(.18,.72,.25,1)',fill:'forwards'});
      setTimeout(() => {
        slot.classList.remove('occupied');
        slot.innerHTML = `<span class="plus">＋</span><span>ĐẶT THẺ</span>`;
        showToast('Một thẻ bài của đối thủ đã bị tiêu diệt!', true);
      }, 670);
    } else {
      placed.animate([
        { transform: 'translateX(0) scale(1)', filter: 'brightness(2)' },
        { transform: 'translateX(-8px) scale(.95)', filter: 'brightness(1.5)' },
        { transform: 'translateX(8px) scale(1.03)' },
        { transform: 'translateX(0) scale(1)', filter: 'brightness(1)' }
      ], { duration: 360 });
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
      removeEffectMarker(slot,'firefly-ultimate');
      return;
    }
    addEffectMarker(slot,'firefly-ultimate',`Đom Đóm IV - Sao Chết Quá Tải · Còn ${turns} hiệp · Tăng 120% sát thương`,'Tiên Phong/Firefly/Ultimate.png');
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
    const baseAtk = Number(casterCard.dataset.atk || 120) * (1 + Number(casterCard.dataset.atkBonus || 0) + Number(casterCard.dataset.tsv1AtkBonus || 0));
    const teamBonus = casterSlot.closest('.player-front, .player-back') ? Number(state.player.teamDamageBonus || 0) : 0;
    const multiplier = (1 + Number(casterCard.dataset.dmgBonus || 0) + Number(casterCard.dataset.diceDmgBonus || 0) + teamBonus) * (empowered ? 2.2 : 1);

    if (skill.targetMode === 'single_enemy') {
      const slot = picked[0];
      const target = slot.querySelector('.placed-card');
      const maxTargetHp = Number(target?.dataset.maxHp || 300);
      const baseDamage = empowered && skill.kind === 'empowered-basic'
        ? maxTargetHp * .20 + baseAtk * .85
        : baseAtk;
      const heartDamage = maxTargetHp * Number(casterCard.dataset.dragonHeartExtra || 0);
      if (isFirefly) await playFireflyStrike(casterCard, slot, 'slash');
      const result = damageCardSlot(slot, Math.round((baseDamage + heartDamage) * multiplier));
      floatDamage(slot, `-${result.damage}`);
      if (result.killed && empowered) healFireflyOnKill(casterSlot, casterCard);
      showToast(`${skill.name} gây ${result.damage} ST Iriso lên mục tiêu!`, true);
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
        const heartDamage = maxTargetHp * Number(casterCard.dataset.dragonHeartExtra || 0);
        const result = damageCardSlot(targetSlot, Math.round((baseDamage + heartDamage) * multiplier));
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

  async function executeTargetedSkill(clickedSlot) {
    if (!targetingState) return false;
    if (targetingState.locked) return true;
    const { mode, casterSlot, casterCard, skill } = targetingState;

    if (mode === 'instant-spell') {
      if (!clickedSlot.classList.contains('enemy-targetable')) { clearTargetingMode(); return false; }
      if (!spendSyx('player', skill.cost)) { showToast(`Không đủ Syx! Cần ${skill.cost} Syx.`); clearTargetingMode(); return true; }
      const target = clickedSlot.querySelector('.placed-card');
      const maxHp = Number(target?.dataset.maxHp || 300);
      await launchFireball(clickedSlot);
      const result = damageCardSlot(clickedSlot, Math.max(1, Math.round(maxHp * .05)));
      floatDamage(clickedSlot, `-${result.damage}`, 'fire-damage');
      if (!result.killed) setBurningStatus(clickedSlot, 2);
      state.player.playsThisTurn += 1; updateTurnBadgeText();
      clearTargetingMode();
      consumeHandCard(casterCard);
      showToast(`${skill.name}: gây ${result.damage} ST Iriso và Cháy trong 2 hiệp.`, true);
      return true;
    }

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
    oldSlot.querySelector('.active-effects-panel')?.remove();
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

    function showActiveEffectsPanel(slot) {
    const sourceRow = slot.querySelector(':scope > .placed-card-effect-row');
    const sourceChips = [...(sourceRow?.querySelectorAll(':scope > .effect-chip') || [])];
    if (!sourceChips.length) return;

    const panel = document.createElement('aside');
    panel.className = 'active-effects-panel';
    panel.setAttribute('aria-label', 'Các hiệu ứng đang có');
    const heading = document.createElement('span');
    heading.className = 'active-effects-heading';
    heading.textContent = 'HIỆU ỨNG';
    const list = document.createElement('div');
    list.className = 'active-effects-list';

    sourceChips.forEach(sourceChip => {
      const sourceIcon = sourceChip.querySelector('.placed-card-effect-icon');
      if (!sourceIcon) return;
      const copy = sourceIcon.cloneNode(true);
      const description = sourceIcon.title || sourceIcon.getAttribute('aria-label') || 'Hiệu ứng đang có';
      const chip = document.createElement('span');
      chip.className = 'effect-chip active-effect-chip';
      chip.dataset.effectId = sourceIcon.dataset.effectId || '';
      list.appendChild(chip);
      chip.appendChild(copy);
      ensureEffectTooltip(copy, description);
    });
    if (!list.children.length) return;
    panel.append(heading, list);
    if (slot.getBoundingClientRect().right + 230 > window.innerWidth) panel.classList.add('opens-left');
    slot.appendChild(panel);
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
    showActiveEffectsPanel(slot);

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
      if (type === 'ĐẶC BIỆT' && draggedCard.dataset.cardId === 'tdb3') {
        const target = slot.querySelector('.placed-card');
        const allies = playerSlots.filter(item => item.classList.contains('occupied'));
        if (!target || allies.length < 2) {
          showToast('Thủ Lĩnh cần ít nhất 2 nhân vật trên sân và phải được kéo lên nhân vật muốn chỉ huy.', false, true);
          clearDragState(); draggedCard = null; return;
        }
        if (target.dataset.commandBuff === 'true') {
          showToast('Nhân vật này đã có hiệu ứng Chỉ Huy.', false, true);
          clearDragState(); draggedCard = null; return;
        }
        if (!spendSyx('player', Number(draggedCard.dataset.cost || 0))) {
          showToast('Không đủ Syx để kích hoạt Thủ Lĩnh.', false, true);
          clearDragState(); draggedCard = null; return;
        }
        const stacks = allies.length;
        const atk = Number(target.dataset.atk || 100);
        target.dataset.baseAtk = String(atk);
        target.dataset.atk = String(Math.round(atk * (1 + stacks * .20)));
        target.dataset.defBonus = String(Number(target.dataset.defBonus || 0) + stacks * .20);
        target.dataset.critRateBonus = String(Number(target.dataset.critRateBonus || 0) + stacks * .20);
        target.dataset.dmgBonus = String(Number(target.dataset.dmgBonus || 0) + stacks * .05);
        target.dataset.commandBuff = 'true';
        target.classList.add('command-aura');
        showLeaderFlag(target,allies);
        const effectHost = target.closest('.slot') || target;
        let effectRow = effectHost.querySelector(':scope > .placed-card-effect-row');
        if (!effectRow) { effectRow = document.createElement('div'); effectRow.className = 'placed-card-effect-row'; effectHost.appendChild(effectRow); }
        addEffectMarker(slot, 'command-atk', `Chỉ Huy · +${stacks * 20}% ATK`, 'atk.png');
        addEffectMarker(slot, 'command-def', `Chỉ Huy · +${stacks * 20}% DEF`, 'def.png');
        addEffectMarker(slot, 'command-damage', `Chỉ Huy · +${stacks * 20}% Tỷ lệ Bạo kích · +${stacks * 5}% sát thương`, 'buff.png');
        state.player.playsThisTurn += 1; updateTurnBadgeText();
        consumeHandCard(draggedCard); updateHandCounts(); clearDragState(); draggedCard = null;
        showToast(`Thủ Lĩnh chỉ huy ${target.dataset.cardName || 'nhân vật'}: tăng chỉ số theo ${stacks} nhân vật trên sân.`, true);
        return;
      }
      if (type === 'SIÊU VIỆT') {
        const target = slot.querySelector('.placed-card');
        const id = draggedCard.dataset.cardId || 'tsv1';
        if (!target) {
          showToast('Kéo thẻ Siêu Việt lên nhân vật muốn cường hóa.', false, true);
          clearDragState(); draggedCard = null; return;
        }
        if (id === 'tsv2') { showToast('Xúc Xắc dùng trực tiếp bằng cách bấm vào thẻ.', false, true); clearDragState(); draggedCard = null; return; }
        if (target.dataset[`${id}Applied`] === 'true') {
          showToast('Nhân vật này đã nhận hiệu ứng từ thẻ này.', false, true);
          clearDragState(); draggedCard = null; return;
        }
        const cost = Number(draggedCard.dataset.cost ?? CARD_CONFIG[type]?.cost ?? 15);
        if (!spendSyx('player', cost)) {
          showToast(`Không đủ Syx để dùng ${draggedCard.dataset.cardName || 'thẻ Siêu Việt'}.`, false, true);
          clearDragState(); draggedCard = null; return;
        }
        const baseAtk = Number(target.dataset.atk || 100);
        const isIriso = target.dataset.element === 'Iriso';
        let effectText = '';
        let iconSrc = 'buff.png';
        if (id === 'tsv1') {
          target.dataset.tsv1AtkBonus = '.2';
          target.dataset.tsv1AtkTurns = '2';
          target.dataset.tsv1AtkSetRound = String(turn.round);
          effectText = 'Cường Hóa · tăng 20% ATK · Còn 2 hiệp'; iconSrc = 'atk.png';
          setEmpowerWaveAura(target,true);
          showEffectWord(target,'CƯỜNG HÓA','empower');
        } else if (id === 'tsv3') {
          target.dataset.atkBonus = isIriso ? '.5' : '.3';
          target.dataset.dragonHeartExtra = isIriso ? '.10' : '.02';
          target.dataset.dragonHeartTurns = '2';
          target.dataset.dragonHeartSetRound = String(turn.round);
          playTargetAura(target,'dragon-heart','TRÁI TIM HỎA LONG',1850);
          playDragonFlame(target);
          effectText = `Trái Tim Hỏa Long · ${isIriso ? '+50% ATK, +10%' : '+30% ATK, +2%'} HP tối đa mục tiêu trong 2 hiệp`; iconSrc = 'atk.png';
        } else if (id === 'tsv4') {
          const speed = Number(target.dataset.speed || 100);
          const specialWind = ['Zephyro','Volta'].includes(target.dataset.element);
          const boostedSpeed = Math.round(speed * (specialWind ? 1.2 : 1.2));
          target.dataset.speed = String(boostedSpeed);
          target.dataset.dmgBonus = String(Number(target.dataset.dmgBonus || 0) + Math.min(specialWind ? .14 : .10, Math.floor(boostedSpeed / (specialWind ? 50 : 100)) * .02));
          target.dataset.defBonus = String(Number(target.dataset.defBonus || 0) - .10);
          effectText = `Giày Tốc Độ · tốc độ ${boostedSpeed}, giảm 10% DEF, tăng sát thương lâu dài`; iconSrc = 'td.png';
          playTargetAura(target,'speed','TỐC ĐỘ',1300);
        }
        target.dataset[`${id}Applied`] = 'true';
        const effectHost = target.closest('.slot') || target;
        let effectRow = effectHost.querySelector(':scope > .placed-card-effect-row');
        if (!effectRow) { effectRow = document.createElement('div'); effectRow.className = 'placed-card-effect-row'; effectHost.appendChild(effectRow); }
        if (id === 'tsv1' || id === 'tsv4') {
          addEffectMarker(slot, `${id}-main`, effectText, iconSrc);
        } else {
          const icon = document.createElement('img');
          icon.className = 'placed-card-effect-icon'; icon.dataset.effectId = `${id}-main`; icon.src = iconSrc; icon.alt = draggedCard.dataset.cardName || 'Siêu Việt'; icon.title = effectText;
          icon.onerror = () => { const fallback = document.createElement('span'); fallback.className = 'placed-card-effect-icon'; fallback.textContent = '✦'; fallback.title = effectText; icon.replaceWith(fallback); };
          effectRow.appendChild(icon);
          ensureEffectTooltip(icon, effectText);
        }
        if (id === 'tsv3') addEffectMarker(slot, 'dragon-heart-damage', `Trái Tim Hỏa Long · Gây thêm ${isIriso ? '10%' : '2%'} HP tối đa của mục tiêu trong 2 hiệp`, 'buff.png');
        state.player.playsThisTurn += 1; updateTurnBadgeText();
        consumeHandCard(draggedCard); clearDragState(); draggedCard = null;
        showToast(`Đã dùng ${effectText} lên ${target.dataset.cardName || 'nhân vật'}.`, true);
        return;
      }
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
        showToast(type === 'PHÉP' ? 'Hãy đặt thẻ Phép vào ô Phép ở góc phải.' : (type === 'ĐẶC BIỆT' ? 'Hãy đặt thẻ Đặc Biệt vào khu vực Đặc Biệt.' : 'Hãy đặt Siêu Việt lên một nhân vật.'), false, true);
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
      placed.querySelector('.card-description-tooltip')?.remove();
      placed.removeAttribute('title');
      placed.classList.remove('hand-card', 'active', 'suggested', 'is-dragging', 'shake');
      placed.classList.add('placed-card', 'slam');
      placed.dataset.type = type;
      placed.dataset.maxHp = isFirefly ? 350 : (CARD_CONFIG[type]?.maxHp || 300);
      placed.dataset.hp = placed.dataset.maxHp;
      placed.dataset.atk = isFirefly ? 130 : (CARD_CONFIG[type]?.atk || 100);
      placed.dataset.baseAtk = placed.dataset.atk;
      placed.draggable = false;

      slot.replaceChildren(placed);
      slot.classList.add('occupied', 'landing');



      syncCardMiniHp(slot);
      if (state.player.teamDamageTurns > 0) addEffectMarker(slot, 'team-damage', `Cuồng Chiến · Cả đội +20% sát thương · Còn ${state.player.teamDamageTurns} hiệp`, 'buff.png');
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

  function bindUtilityZone(slots, type) {
    slots.forEach(slot => {
      slot.addEventListener('dragover', event => {
        event.preventDefault();
        slot.classList.add('drop-hover');
        slot.classList.toggle('invalid-drop', !!draggedCard && cardType(draggedCard) !== type);
      });
      slot.addEventListener('dragleave', () => slot.classList.remove('drop-hover', 'invalid-drop'));
      slot.addEventListener('drop', event => {
        event.preventDefault();
        slot.classList.remove('drop-hover', 'invalid-drop');
        if (!draggedCard) return;
        if (!canAct()) { clearDragState(); draggedCard = null; return; }
        if (cardType(draggedCard) !== type) {
          showToast(type === 'PHÉP' ? 'Chỉ đặt thẻ Phép vào ô này.' : 'Chỉ đặt thẻ Đặc Biệt vào ô này.', false, true);
          clearDragState(); draggedCard = null; return;
        }
        if (slot.classList.contains('has-card')) {
          showToast('Ô này đã có thẻ. Hãy chọn ô còn trống.', false, true);
          clearDragState(); draggedCard = null; return;
        }
        if (state.player.playsThisTurn >= MAX_PLAYS_PER_TURN) {
          showToast('Mỗi lượt chỉ được đặt tối đa ' + MAX_PLAYS_PER_TURN + ' lá bài!');
          clearDragState(); draggedCard = null; return;
        }
        const rawCost = draggedCard.dataset.cost;
        const cost = rawCost !== undefined ? Number(rawCost) : (CARD_CONFIG[type]?.cost || 0);
        if (!spendSyx('player', cost)) {
          showToast('Không đủ Syx để đặt thẻ ' + type + '.', false, true);
          clearDragState(); draggedCard = null; return;
        }
        const cardName = draggedCard.dataset.cardName || draggedCard.dataset.cardId || type;
        const utilityCard = document.createElement('div');
        utilityCard.className = 'utility-card';
        const artwork = CARD_ARTWORK[draggedCard.dataset.cardId];
        if (artwork) {
          utilityCard.classList.add('has-art');
          const image = document.createElement('img');
          image.className = 'utility-card-art'; image.src = artwork; image.alt = cardName; image.draggable = false;
          utilityCard.appendChild(image);
        } else {
          const symbol = document.createElement('b'); symbol.textContent = '⌁'; utilityCard.appendChild(symbol);
        }
        const label = document.createElement('span');
        label.className = 'utility-card-name'; label.textContent = cardName;
        const description = CARD_DESCRIPTIONS[draggedCard.dataset.cardId];
        if (description) { const tip = document.createElement('span'); tip.className = 'utility-card-tooltip'; tip.textContent = description; utilityCard.appendChild(tip); }
        utilityCard.append(label);
        slot.replaceChildren(utilityCard);
        slot.classList.add('has-card');
        slot.dataset.cardId = draggedCard.dataset.cardId || '';
        slot.dataset.cardName = cardName;
        slot.title = CARD_DESCRIPTIONS[draggedCard.dataset.cardId] || (cardName + ' · đã đặt');
        slot.setAttribute('aria-label', slot.title);
        state.player.playsThisTurn += 1;
        updateTurnBadgeText();
        draggedCard.remove();
        updateHandCounts();
        clearDragState(); draggedCard = null;
        showToast('Đã đưa ' + cardName + ' vào khu vực ' + (type === 'PHÉP' ? 'Phép' : 'Đặc Biệt') + '.', true);
      });
    });
  }
  bindUtilityZone(playerSpellSlots, 'PHÉP');

  document.addEventListener('dragend', () => {
    clearDragState();
    draggedCard = null;
  });

  /* ================= AI Đối Thủ Hành Động (5 hành động trong 5 lượt) ================= */
  let aiTimers = [];
  let enemyTacticalCursor = 0;
  let enemyGraveReady = false;
  function clearAiTimers() {
    aiTimers.forEach(id => clearTimeout(id));
    aiTimers = [];
  }

  function enemyDrawCard() {
    if (!enemyHand || !hasRoom(enemyHand) || state.enemy.deck <= 0) return;
    state.enemy.deck -= 1;
    state.enemy.drewThisTurn = true;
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

    const enemyFirefly=type==='TIÊN PHONG';
    const placed = document.createElement('div');
    placed.className = 'placed-card slam';
    placed.dataset.type = type;
    if(enemyFirefly){placed.dataset.cardName='Firefly';placed.dataset.cardId='enemy-firefly';placed.dataset.element='Iriso';placed.dataset.ultProgress='0';placed.dataset.ultUnlocked='false';}
    placed.dataset.maxHp = enemyFirefly?350:(CARD_CONFIG[type].maxHp || 300);
    placed.dataset.hp = placed.dataset.maxHp;
    placed.dataset.atk = enemyFirefly?130:(CARD_CONFIG[type].atk || 90);
    placed.dataset.baseAtk=placed.dataset.atk;
    placed.innerHTML = `
      <span class="card-cost">${cost}</span>
      <span class="card-art${enemyFirefly?' card-art-firefly':''}">${CARD_CONFIG[type].icon}</span>
      <span class="card-type">${enemyFirefly?'FIREFLY':type}</span>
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

  async function enemyUseTacticalCard() {
    if (state.enemy.deck <= 0 && !enemyHand?.querySelector('.enemy-hand-card')) return;
    const allies=allEnemySlots.filter(slot=>slot.classList.contains('occupied'));
    const heroes=allEnemySlots.map(slot=>slot.querySelector('.placed-card')).filter(card=>card?.dataset.cardName==='Firefly');
    const ally=heroes[0]||allies[0]?.querySelector('.placed-card');
    const allySlot=ally?.closest('.slot');
    const targets=playerSlots.filter(slot=>slot.classList.contains('occupied')&&slot.querySelector('.placed-card')?.dataset.cardName!=='Firefly');
    const weakAlly=allies.find(slot=>{const card=slot.querySelector('.placed-card');return card&&Number(card.dataset.hp||0)/Math.max(1,Number(card.dataset.maxHp||1))<.5;});
    const actions=[];
    if(state.enemy.hp<=760&&state.enemy.syx>=10) actions.push({id:'tp4',cost:10});
    if(state.enemy.syx<48&&state.enemy.syx<state.enemy.maxSyx) actions.push({id:'tp5',cost:10});
    if(targets.length&&state.enemy.syx>=10) actions.push({id:'tp1',cost:10});
    if(allies.length&&!ally?.dataset.tsv1AtkTurns&&state.enemy.syx>=15) actions.push({id:'tsv1',cost:15});
    if(allies.length&&state.enemy.syx>=25) actions.push({id:'tsv2',cost:25});
    if(ally&&!ally.dataset.aiDragonTurns&&state.enemy.syx>=40) actions.push({id:'tsv3',cost:40});
    if(ally&&!ally.dataset.aiSpeedUsed&&state.enemy.syx>=35) actions.push({id:'tsv4',cost:35});
    if(state.enemy.hp>500&&!state.enemy.aiTeamTurns) actions.push({id:'tdb1',cost:0});
    if(state.enemy.hp>150&&state.enemy.maxSyx<250) actions.push({id:'tdb2',cost:0});
    if(allies.length>=2&&!allies.some(slot=>slot.querySelector('.placed-card')?.dataset.aiLeader==='true')) actions.push({id:'tdb3',cost:0});
    if(!enemyGraveReady) actions.push({id:'tp2',cost:10});
    if(weakAlly&&state.enemy.syx>=10) actions.push({id:'tp3',cost:10});
    if(!actions.length) return;
    const action=actions[enemyTacticalCursor++%actions.length];
    if(!spendSyx('enemy',action.cost)) return;
    const usedHandCard=enemyHand?.querySelector('.enemy-hand-card');
    if(usedHandCard){usedHandCard.remove();updateHandCounts();}
    else state.enemy.deck-=1;
    state.enemy.didSomething=true;
    updateResourceUI('enemy');
    const deck=document.querySelector('.enemy-deck');
    const cardNames={tp1:'QUẢ CẦU LỬA',tp2:'MỘ',tp3:'ẨN THÂN',tp4:'TRỊ LIỆU',tp5:'HỒI SYX',tsv1:'CƯỜNG HÓA',tsv2:'XÚC XẮC',tsv3:'TRÁI TIM HỎA LONG',tsv4:'GIÀY TỐC ĐỘ',tdb1:'CUỒNG CHIẾN',tdb2:'PHÁ BỎ GIỚI HẠN',tdb3:'THỦ LĨNH'};
    showEffectWord(deck,cardNames[action.id]||'DÙNG THẺ','gold');
    if(action.id==='tp1'){
      const targetSlot=targets[0], target=targetSlot?.querySelector('.placed-card');
      if(target){await launchFireball(targetSlot,enemyBackSlots.find(slot=>slot.classList.contains('occupied'))||deck);const damage=Math.max(1,Math.round(Number(target.dataset.maxHp||300)*.05));const result=damageCardSlot(targetSlot,damage);floatDamage(targetSlot,`-${result.damage}`,'fire-damage');if(!result.killed&&target.dataset.element!=='Aquilo')setBurningStatus(targetSlot,2);}
    }else if(action.id==='tp4'){
      const healed=Math.min(250,state.enemy.maxHp-state.enemy.hp);state.enemy.hp+=healed;updateResourceUI('enemy');playHealPulse(document.querySelector('.profile-enemy'));floatDamage(document.querySelector('.profile-enemy'),`+${healed} HP`,'heal');
    }else if(action.id==='tp5'){
      state.enemy.syx=state.enemy.maxSyx;updateResourceUI('enemy');showEffectWord(document.querySelector('#enemyStatus .syx-resource'),'+SYX','gold');
    }else if(action.id==='tp2'){
      enemyGraveReady=true;showToast('Đối thủ đặt Mộ úp: sẽ thu hồi lá bài kế tiếp bị kết liễu.',false,true);
    }else if(action.id==='tp3'){
      const card=weakAlly.querySelector('.placed-card');card.dataset.hiddenTurns='1';card.dataset.hiddenHeal=String(Math.max(1,Math.round(Number(card.dataset.maxHp||300)*.02)));card.classList.add('is-hidden-card');playTargetAura(card,'ghost','ẨN THÂN',1050);showToast('Đối thủ dùng Ẩn Thân để bảo vệ một nhân vật.',false,true);
    }else if(action.id==='tsv1'&&ally&&allySlot){
      ally.dataset.tsv1AtkBonus='.2';ally.dataset.tsv1AtkTurns='2';ally.dataset.aiEmpower=true;setEmpowerWaveAura(ally,true);addEffectMarker(allySlot,'ai-tsv1','Cường Hóa · +20% ATK · Còn 2 hiệp','atk.png');showEffectWord(ally,'CƯỜNG HÓA','empower');
    }else if(action.id==='tsv2'){
      const dice=createDiceVisual();document.querySelector('.arena')?.appendChild(dice);const roll=await rollDiceVisual(dice,14);
      allies.forEach(slot=>{const card=slot.querySelector('.placed-card');if(!card)return;if(roll<=3||roll===6){card.dataset.diceDefBonus='.15';addEffectMarker(slot,'ai-dice-def',`Xúc Xắc · +15% DEF${roll===6?' suốt trận':' trong 3 hiệp'}`,'def.png');}if(roll>=4||roll===6){card.dataset.diceDmgBonus='.15';addEffectMarker(slot,'ai-dice-atk',`Xúc Xắc · +15% ATK${roll===6?' suốt trận':' trong 3 hiệp'}`,'atk.png');}card.dataset.diceBuffTurns=roll===6?'999':'3';showEffectWord(card,roll===6?'ATK + DEF':roll<=3?'DEF +15%':'ATK +15%',roll<=3?'def':'gold');});
      showEffectWord(dice,`KẾT QUẢ ${roll}`,'gold');showToast(`Đối thủ dùng Xúc Xắc: ra ${roll}, tăng chỉ số cho đội.`,false,true);window.setTimeout(()=>dice.remove(),1700);
    }else if(action.id==='tsv3'&&ally&&allySlot){
      ally.dataset.aiDragonTurns='2';ally.dataset.aiDragonBonus='.3';playTargetAura(ally,'dragon-heart','TRÁI TIM HỎA LONG',1500);addEffectMarker(allySlot,'ai-tsv3','Trái Tim Hỏa Long · +30% ATK · Còn 2 hiệp','atk.png');
    }else if(action.id==='tsv4'&&ally&&allySlot){
      ally.dataset.aiSpeedUsed='true';ally.dataset.dmgBonus=String(Number(ally.dataset.dmgBonus||0)+.1);addEffectMarker(allySlot,'ai-tsv4','Giày Tốc Độ · +10% sát thương','td.png');playTargetAura(ally,'speed','TỐC ĐỘ',1200);
    }else if(action.id==='tdb1'){
      state.enemy.hp-=400;state.enemy.teamDamageBonus=.2;state.enemy.aiTeamTurns=2;updateResourceUI('enemy');allies.forEach(slot=>addEffectMarker(slot,'ai-berserk','Cuồng Chiến · +20% sát thương · Còn 2 lượt','buff.png'));showEffectWord(document.querySelector('.profile-enemy'),'CUỒNG CHIẾN','crimson');
    }else if(action.id==='tdb2'){
      state.enemy.hp-=100;state.enemy.maxSyx=250;updateResourceUI('enemy');showEffectWord(document.querySelector('#enemyStatus .syx-resource'),'GIỚI HẠN +150','gold');
    }else if(action.id==='tdb3'&&allies.length>=2){
      const leader=allies[0].querySelector('.placed-card');if(leader){leader.dataset.aiLeader='true';leader.dataset.atkBonus=String(Number(leader.dataset.atkBonus||0)+allies.length*.2);leader.dataset.defBonus=String(Number(leader.dataset.defBonus||0)+allies.length*.2);leader.dataset.dmgBonus=String(Number(leader.dataset.dmgBonus||0)+allies.length*.05);showLeaderFlag(leader,allies);addEffectMarker(allies[0],'ai-leader','Thủ Lĩnh · Cường hóa đội','buff.png');}
    }
    showToast(`Đối thủ sử dụng ${cardNames[action.id]}.`,false,true);
  }

  async function enemyAttackPlayer() {
    if(battleFinished||turn.side!=='enemy') return;
    const enemyDamageScale = 0.65;
    const attackers=enemyBackSlots.map(slot=>({slot,card:slot.querySelector('.placed-card')})).filter(item=>item.card);
    for(const {slot:attackerSlot,card:attacker} of attackers){
      if(battleFinished||turn.side!=='enemy') return;
      const occupiedTargets=playerSlots.filter(item=>item.classList.contains('occupied'));
      let targets=occupiedTargets.filter(item=>item.querySelector('.placed-card')?.dataset.cardName!=='Firefly');
      if(occupiedTargets.length&&!targets.length){
        showToast('Đối thủ bỏ lượt đánh: chỉ còn Firefly trên sân.',false,true);
        continue;
      }
      const isFirefly=attacker.dataset.cardName==='Firefly';
      const canUseCombat=isFirefly&&(state.enemy.syx+state.enemy.reserve)>=45&&targets.length>1;
      const cost=canUseCombat?45:(isFirefly?0:Math.min(10,state.enemy.syx+state.enemy.reserve));
      if(cost>0&&!spendSyx('enemy',cost)) continue;
      if(!targets.length){
        const damage=Math.round(Number(attacker.dataset.atk||90)*(1+Number(attacker.dataset.atkBonus||0)+Number(attacker.dataset.tsv1AtkBonus||0)+Number(attacker.dataset.aiDragonBonus||0))*(canUseCombat?1.35:1)*(1+Number(attacker.dataset.dmgBonus||0)+Number(state.enemy.teamDamageBonus||0)+Number(attacker.dataset.diceDmgBonus||0))*enemyDamageScale);
        const hpTarget=document.querySelector('#playerStatus .hp-resource');
        if(isFirefly) await playFireflyStrike(attacker,hpTarget||document.querySelector('.bottom-row'),'slash');
        else await playBasicBattleStrike(attacker,hpTarget||document.querySelector('.bottom-row'));
        state.player.hp=Math.max(0,state.player.hp-damage);
        updateResourceUI('player');
        if(hpTarget) floatDamage(hpTarget,`-${damage}`,'fire-damage');
        showEffectWord(hpTarget||document.querySelector('.bottom-row'),isFirefly?'ĐÒN FIRE FLY':'TẤN CÔNG','burn');
        if(state.player.hp<=0){showBattleResult(false,'HP của bạn đã về 0.');return;}
        continue;
      }
      targets.sort((a,b)=>Number(b.closest('.player-front')!==null)-Number(a.closest('.player-front')!==null));
      targets=canUseCombat?targets.slice(0,3):targets.slice(0,1);
      for(let i=0;i<targets.length;i++){
        const targetSlot=targets[i];
        if(isFirefly) await playFireflyStrike(attacker,targetSlot,canUseCombat?'burst':'slash');
        else await playBasicBattleStrike(attacker,targetSlot);
        const baseAtk=Number(attacker.dataset.atk||90)*(1+Number(attacker.dataset.atkBonus||0)+Number(attacker.dataset.tsv1AtkBonus||0)+Number(attacker.dataset.aiDragonBonus||0));
        const damage=Math.round(baseAtk*(canUseCombat?1.35:1)*(1+Number(attacker.dataset.dmgBonus||0)+Number(state.enemy.teamDamageBonus||0)+Number(attacker.dataset.diceDmgBonus||0))*enemyDamageScale);
        const result=damageCardSlot(targetSlot,damage);
        floatDamage(targetSlot,`-${result.damage}`,'fire-damage');
        showEffectWord(targetSlot,canUseCombat?'CHIẾN KỸ':'ĐÒN ĐÁNH',isFirefly?'burn':'gold');
        if(battleFinished) return;
      }
      if(isFirefly&&canUseCombat) showToast('Firefly đối thủ dùng Chiến Kỹ!',false,true);
      else showToast(isFirefly?'Firefly đối thủ dùng Tấn Công Thường!':'Đối thủ tấn công!',false,true);
      await new Promise(resolve=>setTimeout(resolve,240));
    }
  }

  function runEnemyTurnAI() {
    clearAiTimers();

    const cardsOnEnemySide = allEnemySlots.filter(slot => slot.classList.contains('occupied')).length;
    const cardsNeeded = Math.max(0, 3 - cardsOnEnemySide);
    if (cardsNeeded === 0) {
      aiTimers.push(setTimeout(async () => {
        showToast('Đối thủ đã đủ 3 thẻ trên sân.', false, true);
        await enemyUseTacticalCard();
        await enemyAttackPlayer();
        if(!battleFinished&&turn.side==='enemy') endTurn('enemy');
      }, 900));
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

    aiTimers.push(setTimeout(async () => {
      if(turn.side!=='enemy'||battleFinished) return;
      await enemyUseTacticalCard();
      if(turn.side!=='enemy'||battleFinished) return;
      await enemyAttackPlayer();
      if(!battleFinished&&turn.side==='enemy') endTurn('enemy');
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
    if (state.player.teamDamageTurns > 0) {
      state.player.teamDamageTurns -= 1;
      if (state.player.teamDamageTurns === 0) {
        state.player.teamDamageBonus = 0;
        playerSlots.forEach(slot => removeEffectMarker(slot, 'team-damage'));
      } else {
        playerSlots.filter(slot => slot.classList.contains('occupied')).forEach(slot => addEffectMarker(slot, 'team-damage', `Cuồng Chiến · Cả đội +20% sát thương · Còn ${state.player.teamDamageTurns} hiệp`, 'buff.png'));
      }
    }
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
      const tsv1Turns = Number(placed.dataset.tsv1AtkTurns || 0);
      if (tsv1Turns > 0) {
        const nextTsv1Turns = tsv1Turns - 1;
        placed.dataset.tsv1AtkTurns = String(nextTsv1Turns);
        if (nextTsv1Turns <= 0) {
          placed.dataset.tsv1AtkBonus = '0';
          removeEffectMarker(slot, 'tsv1-main');
          removeEffectMarker(slot, 'tsv1-atk');
          setEmpowerWaveAura(placed,false);
          placed.dataset.tsv1Applied='false';
        } else {
          addEffectMarker(slot, 'tsv1-main', `Cường Hóa · +20% ATK · Còn ${nextTsv1Turns} hiệp`, 'atk.png');
        }
      }
      const heartTurns = Number(placed.dataset.dragonHeartTurns || 0);
      if (heartTurns > 0 && Number(placed.dataset.dragonHeartSetRound || -1) !== turn.round) {
        const nextHeart = heartTurns - 1;
        placed.dataset.dragonHeartTurns = String(nextHeart);
        if (nextHeart <= 0) { placed.dataset.atkBonus = '0'; placed.dataset.dragonHeartExtra = '0'; removeEffectMarker(slot, 'tsv3-main'); removeEffectMarker(slot, 'dragon-heart-damage'); }
      }
      const diceTurns = Number(placed.dataset.diceBuffTurns || 0);
      if (diceTurns > 0 && diceTurns < 999) {
        const nextDice = diceTurns - 1;
        placed.dataset.diceBuffTurns = String(nextDice);
        if (nextDice <= 0) { placed.dataset.diceDefBonus = '0'; placed.dataset.diceDmgBonus = '0'; placed.classList.remove('command-aura'); removeEffectMarker(slot, 'dice-def'); removeEffectMarker(slot, 'dice-atk'); }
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

  function tickEnemyBuffDurations() {
    if(state.enemy.aiTeamTurns>0&&--state.enemy.aiTeamTurns<=0){
      state.enemy.teamDamageBonus=0;
      enemyFrontSlots.concat(enemyBackSlots).forEach(slot=>removeEffectMarker(slot,'ai-berserk'));
    }
    enemyFrontSlots.concat(enemyBackSlots).forEach(slot=>{
      const card=slot.querySelector('.placed-card');if(!card)return;
      const empower=Number(card.dataset.tsv1AtkTurns||0);
      if(empower>0){const left=empower-1;card.dataset.tsv1AtkTurns=String(left);if(left<=0){card.dataset.tsv1AtkBonus='0';card.dataset.aiEmpower='false';removeEffectMarker(slot,'ai-tsv1');setEmpowerWaveAura(card,false);}else addEffectMarker(slot,'ai-tsv1',`Cường Hóa · +20% ATK · Còn ${left} hiệp`,'atk.png');}
      const dragon=Number(card.dataset.aiDragonTurns||0);
      if(dragon>0){const left=dragon-1;card.dataset.aiDragonTurns=String(left);if(left<=0){card.dataset.aiDragonBonus='0';removeEffectMarker(slot,'ai-tsv3');}else addEffectMarker(slot,'ai-tsv3',`Trái Tim Hỏa Long · +30% ATK · Còn ${left} hiệp`,'atk.png');}
      const dice=Number(card.dataset.diceBuffTurns||0);
      if(dice>0&&dice<999){const left=dice-1;card.dataset.diceBuffTurns=String(left);if(left<=0){card.dataset.diceDefBonus='0';card.dataset.diceDmgBonus='0';removeEffectMarker(slot,'ai-dice-def');removeEffectMarker(slot,'ai-dice-atk');}}
    });
  }

  function tickHiddenEffects() {
    playerSlots.forEach(slot=>{
      const placed=slot.querySelector('.placed-card'); if(!placed||Number(placed.dataset.hiddenTurns||0)<=0) return;
      placed.dataset.hiddenTurns='0';
      placed.classList.remove('is-hidden-card');
      const maxHp=Number(placed.dataset.maxHp||300);
      const current=Number(placed.dataset.hp||maxHp);
      const heal=Math.min(maxHp-current,Number(placed.dataset.hiddenHeal||0));
      placed.dataset.hiddenHeal='0';
      if(heal>0){placed.dataset.hp=String(current+heal);syncCardMiniHp(slot);playHealPulse(slot);floatDamage(slot,`+${heal} HP`,'heal');}
      showEffectWord(placed,'ẨN THÂN KẾT THÚC','ghost');
    });
  }

  function tickEnemyHiddenEffects() {
    enemyFrontSlots.concat(enemyBackSlots).forEach(slot=>{
      const placed=slot.querySelector('.placed-card');if(!placed||Number(placed.dataset.hiddenTurns||0)<=0)return;
      placed.dataset.hiddenTurns='0';placed.classList.remove('is-hidden-card');
      const maxHp=Number(placed.dataset.maxHp||300),current=Number(placed.dataset.hp||maxHp);
      const heal=Math.min(maxHp-current,Number(placed.dataset.hiddenHeal||0));placed.dataset.hiddenHeal='0';
      if(heal>0){placed.dataset.hp=String(current+heal);syncCardMiniHp(slot);playHealPulse(slot);floatDamage(slot,`+${heal} HP`,'heal');}
      showEffectWord(placed,'ẨN THÂN KẾT THÚC','ghost');
    });
  }

  function tickEnemyBurningEffects() {
    enemyFrontSlots.concat(enemyBackSlots).forEach(slot => {
      const target = slot.querySelector('.placed-card');
      if (!target) return;
      const turns = Number(target.dataset.burningTurns || 0);
      if (turns <= 0) return;
      if (target.dataset.element === 'Aquilo') {
        target.dataset.burningTurns = '0'; syncBurningEffectIcon(target);
        showToast('Aquilo miễn nhiễm Cháy và đã hóa giải hiệu ứng.', true);
        return;
      }
      const damage = Math.max(1, Math.round(Number(target.dataset.maxHp || 300) * .02));
      const result = damageCardSlot(slot, damage);
      floatDamage(slot, `-${result.damage}`, 'fire-damage');
      if (!result.killed) { target.dataset.burningTurns = String(turns - 1); syncBurningEffectIcon(target); }
    });
  }

  function tickPlayerBurningEffects() {
    playerSlots.forEach(slot=>{
      const target=slot.querySelector('.placed-card');if(!target)return;
      const turns=Number(target.dataset.burningTurns||0);if(turns<=0)return;
      if(target.dataset.element==='Aquilo'){target.dataset.burningTurns='0';syncBurningEffectIcon(target);return;}
      const damage=Math.max(1,Math.round(Number(target.dataset.maxHp||300)*.02));
      const result=damageCardSlot(slot,damage);floatDamage(slot,`-${result.damage}`,'fire-damage');
      if(!result.killed){target.dataset.burningTurns=String(turns-1);syncBurningEffectIcon(target);}
    });
  }

  function endTurn(currentSide) {
    if(battleFinished) return;
    closeSkillWheel();
    clearTargetingMode();
    if (currentSide === 'player') {
      tickBuffDurations();
      tickPlayerBurningEffects();
      tickEnemyHiddenEffects();
    } else {
      tickEnemyBuffDurations();
      tickEnemyBurningEffects();
      tickHiddenEffects();
    }

    const data = state[currentSide];
    const bonusRegen = data.drewThisTurn ? 50 : (data.didSomething ? 25 : 65);
    data.drewThisTurn = false;
    data.didSomething = false;
    gainSyx(currentSide, bonusRegen);

    if (currentSide === 'player') {
      const reason = bonusRegen === 50 ? 'rút bài' : (bonusRegen === 65 ? 'không hành động' : 'đã hành động');
      showToast('Kết thúc lượt (' + reason + ')! Bạn được hồi +' + bonusRegen + ' Syx.', true);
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
    if(!first && side==='player' && turn.round>15){showBattleResult(false,'Trận đấu đã kéo dài quá 15 lượt.');return;}
    if(battleFinished) return;
    turn.side = side;
    turn.deadline = Date.now() + TURN_SECONDS * 1000;
    turn.shown = TURN_SECONDS;
    state[side].playsThisTurn = 0;
    state[side].didSomething = false;
    state[side].drewThisTurn = false;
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

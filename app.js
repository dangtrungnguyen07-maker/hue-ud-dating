import { initCampus3D, initPhoto3DInspector, CAMPUS_DATA } from './campus3d.js';
import { localApi } from './static-api.js';

const state = {
  user: null,
  profiles: [],
  swipes: {},
  matches: [],
  messages: {},
  events: [],
  joinedEvents: [],
  uniFilter: 'all',
  searchQuery: '',
  activeChatId: null,
  mapController: null,
  inspectorController: null,
  selectedCampusId: CAMPUS_DATA[0].id,
  pendingEmail: '',
};

const IS_STATIC_HOST =
  location.protocol === 'file:' ||
  location.hostname.endsWith('github.io');

async function api(url, options = {}) {
  if (IS_STATIC_HOST) {
    return localApi(url, options);
  }
  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return localApi(url, options);
    }
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Có lỗi xảy ra');
    }
    return data;
  } catch (err) {
    if (err instanceof TypeError) {
      return localApi(url, options);
    }
    throw err;
  }
}

function showEl(el, visible) {
  if (!el) return;
  el.classList.toggle('hidden', !visible);
}

// ==========================================
// AUTHENTICATION (.edu / .edu.vn OTP)
// ==========================================
function setupAuth() {
  const reqForm = document.getElementById('otp-request-form');
  const verifyForm = document.getElementById('otp-verify-form');
  const emailInput = document.getElementById('auth-email');
  const authError = document.getElementById('auth-error');
  const verifyError = document.getElementById('verify-error');
  const smtpPanel = document.getElementById('smtp-config-panel');
  const smtpMsg = document.getElementById('smtp-save-msg');
  const googleCfgPanel = document.getElementById('google-cfg-panel');
  const googleErr = document.getElementById('google-auth-error');
  const googleCfgMsg = document.getElementById('google-cfg-msg');

  document.getElementById('toggle-google-cfg-btn')?.addEventListener('click', () => {
    googleCfgPanel?.classList.toggle('hidden');
  });

  document.getElementById('google-setup-prompt-btn')?.addEventListener('click', () => {
    googleCfgPanel?.classList.remove('hidden');
    googleErr.textContent = 'Để bật nút Đăng nhập Google thật, hãy dán Google OAuth Client ID ở trên (hoặc dùng Email .edu + OTP / Admin Test bên dưới).';
    showEl(googleErr, true);
  });

  document.getElementById('save-google-cfg-btn')?.addEventListener('click', async () => {
    showEl(googleCfgMsg, false);
    showEl(googleErr, false);
    try {
      const clientId = document.getElementById('google-client-id-input').value.trim();
      const res = await api('/api/auth/google-config', {
        method: 'POST',
        body: JSON.stringify({ clientId }),
      });
      googleCfgMsg.textContent = res.message;
      googleCfgMsg.className = 'text-[11px] rounded-xl p-2 bg-emerald-500/20 text-emerald-200 border border-emerald-500/30';
      showEl(googleCfgMsg, true);
      initGoogleSignIn(res.googleClientId);
    } catch (err) {
      googleCfgMsg.textContent = err.message;
      googleCfgMsg.className = 'text-[11px] rounded-xl p-2 bg-rose-500/20 text-rose-200 border border-rose-500/30';
      showEl(googleCfgMsg, true);
    }
  });

  if (IS_STATIC_HOST) {
    document.getElementById('smtp-local-fields')?.classList.add('hidden');
    document.getElementById('smtp-static-fields')?.classList.remove('hidden');
  }

  document.getElementById('toggle-smtp-panel-btn')?.addEventListener('click', () => {
    smtpPanel?.classList.toggle('hidden');
  });

  document.getElementById('save-smtp-btn')?.addEventListener('click', async () => {
    showEl(smtpMsg, false);
    try {
      let res;
      if (IS_STATIC_HOST) {
        res = await api('/api/auth/emailjs-config', {
          method: 'POST',
          body: JSON.stringify({
            serviceId: document.getElementById('ejs-service-input').value.trim(),
            templateId: document.getElementById('ejs-template-input').value.trim(),
            publicKey: document.getElementById('ejs-key-input').value.trim(),
          }),
        });
      } else {
        res = await api('/api/auth/smtp-config', {
          method: 'POST',
          body: JSON.stringify({
            user: document.getElementById('smtp-user-input').value.trim(),
            password: document.getElementById('smtp-pass-input').value.trim(),
          }),
        });
      }
      smtpMsg.textContent = res.message;
      smtpMsg.className = 'text-[11px] rounded-xl p-2 bg-emerald-500/20 text-emerald-200 border border-emerald-500/30';
      showEl(smtpMsg, true);
      updateSmtpPill(true, res.smtpUser);
    } catch (err) {
      smtpMsg.textContent = err.message;
      smtpMsg.className = 'text-[11px] rounded-xl p-2 bg-rose-500/20 text-rose-200 border border-rose-500/30';
      showEl(smtpMsg, true);
    }
  });

  document.querySelectorAll('.demo-email-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      emailInput.value = btn.dataset.demoEmail;
      showEl(authError, false);
    });
  });

  reqForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showEl(authError, false);
    try {
      const email = emailInput.value.trim();
      const res = await api('/api/auth/send-otp', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      state.pendingEmail = res.email;
      document.getElementById('detected-uni-label').textContent = `${res.university} • ${res.college}`;
      const deliveryLine = document.getElementById('otp-delivery-line');
      const autofillBtn = document.getElementById('autofill-otp-btn');
      if (res.emailSent) {
        deliveryLine.innerHTML = `✉️ Đã gửi mã OTP tự động tới <strong>${res.email}</strong>. Hãy kiểm tra hộp thư (kể cả Spam)!`;
        autofillBtn.classList.add('hidden');
      } else {
        deliveryLine.innerHTML = `Mã OTP Demo của bạn: <strong id="demo-otp-code" class="text-sm tracking-widest text-white">${res.demoOtp}</strong>`;
        autofillBtn.classList.remove('hidden');
      }
      showEl(reqForm, false);
      showEl(verifyForm, true);
    } catch (err) {
      authError.textContent = err.message;
      showEl(authError, true);
    }
  });

  document.getElementById('autofill-otp-btn').addEventListener('click', () => {
    const codeEl = document.getElementById('demo-otp-code');
    if (codeEl) document.getElementById('auth-otp').value = codeEl.textContent;
  });

  document.getElementById('auth-otp')?.addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/\D+/g, '').slice(0, 6);
  });

  document.getElementById('resend-otp-btn')?.addEventListener('click', async () => {
    if (!state.pendingEmail) return;
    showEl(verifyError, false);
    try {
      const res = await api('/api/auth/send-otp', {
        method: 'POST',
        body: JSON.stringify({ email: state.pendingEmail }),
      });
      const deliveryLine = document.getElementById('otp-delivery-line');
      const autofillBtn = document.getElementById('autofill-otp-btn');
      if (res.emailSent) {
        deliveryLine.innerHTML = `✉️ Đã gửi lại mã OTP tự động tới <strong>${res.email}</strong>!`;
        autofillBtn.classList.add('hidden');
      } else {
        deliveryLine.innerHTML = `Mã OTP Demo mới của bạn: <strong id="demo-otp-code" class="text-sm tracking-widest text-white">${res.demoOtp}</strong>`;
        autofillBtn.classList.remove('hidden');
      }
    } catch (err) {
      verifyError.textContent = err.message;
      showEl(verifyError, true);
    }
  });

  document.getElementById('back-to-email-btn').addEventListener('click', () => {
    showEl(verifyForm, false);
    showEl(reqForm, true);
  });

  verifyForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showEl(verifyError, false);
    try {
      const res = await api('/api/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({
          email: state.pendingEmail,
          otp: document.getElementById('auth-otp').value.trim(),
          name: document.getElementById('auth-name').value.trim(),
          major: document.getElementById('auth-major').value.trim(),
          year: document.getElementById('auth-year').value,
        }),
      });
      state.user = res.user;
      await loadStateAndEnterApp();
    } catch (err) {
      verifyError.textContent = err.message;
      showEl(verifyError, true);
    }
  });

  document.getElementById('logout-btn').addEventListener('click', async () => {
    await api('/api/auth/logout', { method: 'POST', body: '{}' });
    state.user = null;
    showEl(document.getElementById('app-screen'), false);
    showEl(document.getElementById('auth-screen'), true);
    showEl(verifyForm, false);
    showEl(reqForm, true);
  });

  document.getElementById('admin-login-btn')?.addEventListener('click', async () => {
    showEl(authError, false);
    try {
      const res = await api('/api/auth/admin-login', {
        method: 'POST',
        body: '{}',
      });
      state.user = res.user;
      await loadStateAndEnterApp();
    } catch (err) {
      authError.textContent = err.message;
      showEl(authError, true);
    }
  });
}

// ==========================================
// NAVIGATION & TABS
// ==========================================
function switchTab(tabName) {
  document.querySelectorAll('.tab-panel').forEach((p) => p.classList.add('hidden'));
  const target = document.getElementById(`tab-${tabName}`);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });

  if (tabName === 'map3d') {
    if (!state.mapController) {
      const container = document.getElementById('campus-3d-canvas');
      state.mapController = initCampus3D(container, {
        onHoverCampus: (campus) => {
          const tooltip = document.getElementById('campus-tooltip');
          if (!campus) {
            tooltip.classList.add('hidden');
            return;
          }
          document.getElementById('tooltip-img').src = campus.image;
          document.getElementById('tooltip-uni').textContent = campus.university;
          document.getElementById('tooltip-name').textContent = campus.name;
          document.getElementById('tooltip-desc').textContent = campus.desc;
          tooltip.classList.remove('hidden');
        },
        onSelectCampus: (campus) => {
          renderCampusSidebar(campus);
        },
      });

      const inspectorEl = document.getElementById('campus-photo-3d-inspector');
      state.inspectorController = initPhoto3DInspector(inspectorEl);
      renderCampusPhotoStrip();
      renderCampusSidebar(CAMPUS_DATA[0]);
    } else {
      setTimeout(() => {
        state.mapController.handleResize();
        state.inspectorController?.resize();
      }, 50);
    }
  }
}

function renderCampusPhotoStrip() {
  const strip = document.getElementById('campus-photo-strip');
  if (!strip) return;
  strip.innerHTML = CAMPUS_DATA.map((c) => {
    const isHue = c.university === 'Đại học Huế';
    const active = c.id === state.selectedCampusId;
    return `
      <button data-strip-cid="${c.id}" class="shrink-0 flex items-center gap-2 p-1.5 pr-3 rounded-2xl border transition ${
        active
          ? 'bg-white/15 border-rose-400 shadow-md'
          : 'bg-white/5 border-white/10 hover:bg-white/10'
      }">
        <img src="${c.image}" alt="${c.short}" class="w-9 h-9 rounded-xl object-cover" />
        <div class="text-left">
          <div class="text-[11px] font-extrabold text-white leading-tight">${c.short}</div>
          <div class="text-[10px] ${isHue ? 'text-violet-300' : 'text-cyan-300'}">${isHue ? 'Huế' : 'Đà Nẵng'}</div>
        </div>
      </button>
    `;
  }).join('');

  strip.querySelectorAll('[data-strip-cid]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const campus = CAMPUS_DATA.find((x) => x.id === btn.dataset.stripCid);
      if (!campus) return;
      state.mapController?.focusCampus(campus.id);
      renderCampusSidebar(campus);
    });
  });
}

function setupNavigation() {
  document.querySelectorAll('[data-tab]').forEach((el) => {
    el.addEventListener('click', () => {
      switchTab(el.dataset.tab);
    });
  });

  document.querySelectorAll('.cam-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cam-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.mapController?.focusPreset(btn.dataset.cam);
    });
  });

  document.querySelectorAll('.map-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.map-mode-btn').forEach((b) => {
        b.classList.remove('active', 'bg-rose-500/30', 'text-white');
        b.classList.add('text-slate-300');
      });
      btn.classList.add('active', 'bg-rose-500/30', 'text-white');
      btn.classList.remove('text-slate-300');
      state.mapController?.setRenderMode(btn.dataset.mapMode);
    });
  });

  document.getElementById('relief-depth-slider')?.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    state.inspectorController?.setDepth(val);
    state.mapController?.setReliefDepth(val * 1.8);
  });

  document.getElementById('custom-campus-upload')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    const cid = state.selectedCampusId;
    state.mapController?.applyCampusImage(cid, objectUrl);
    state.inspectorController?.loadImage(objectUrl);
    const campus = CAMPUS_DATA.find((x) => x.id === cid);
    if (campus) {
      campus.image = objectUrl;
      renderCampusPhotoStrip();
    }
  });
}

// ==========================================
// DISCOVER / SWIPE DECK
// ==========================================
function getFilteredDeck() {
  return state.profiles.filter((p) => {
    if (state.swipes[p.id]) return false;
    if (state.uniFilter !== 'all' && p.university !== state.uniFilter) return false;
    if (state.searchQuery) {
      const q = state.searchQuery.toLowerCase();
      const hay = `${p.name} ${p.major} ${p.college} ${p.interests.join(' ')} ${p.bio}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function uniBadgeClass(university) {
  return university === 'Đại học Huế'
    ? 'bg-violet-500/25 text-violet-200 border-violet-400/40'
    : 'bg-cyan-500/25 text-cyan-200 border-cyan-400/40';
}

function renderDeck() {
  const container = document.getElementById('swipe-deck-container');
  const actions = document.getElementById('swipe-actions');
  const deck = getFilteredDeck();

  if (deck.length === 0) {
    actions.classList.add('opacity-30', 'pointer-events-none');
    container.innerHTML = `
      <div class="glass-card rounded-3xl p-10 text-center border border-white/15 space-y-4">
        <div class="text-5xl">🌊</div>
        <h3 class="text-xl font-extrabold">Bạn đã xem hết hồ sơ phù hợp!</h3>
        <p class="text-xs text-slate-400 leading-relaxed">Hãy thử đổi bộ lọc trường đại học hoặc bấm "Xem lại tất cả" để khám phá lại các sinh viên ĐH Huế & ĐH Đà Nẵng.</p>
        <button id="empty-reset-btn" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-xs font-bold text-white shadow-lg">
          Xem lại tất cả hồ sơ
        </button>
      </div>
    `;
    document.getElementById('empty-reset-btn')?.addEventListener('click', resetSwipes);
    return;
  }

  actions.classList.remove('opacity-30', 'pointer-events-none');
  const p = deck[0];

  container.innerHTML = `
    <div id="active-swipe-card" class="glass-card rounded-3xl overflow-hidden border border-white/15 shadow-2xl animate-pop">
      <!-- Photo Header -->
      <div class="relative h-[370px] overflow-hidden">
        <img src="${p.avatar}" alt="${p.name}" class="w-full h-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/25 to-transparent"></div>

        <!-- Top Badges -->
        <div class="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
          <span class="px-3 py-1 rounded-full text-[11px] font-bold border backdrop-blur-md ${uniBadgeClass(p.university)}">
            ${p.university}
          </span>
          <span class="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 backdrop-blur-md">
            ${p.compatibility}% Hợp gu
          </span>
        </div>

        <!-- Name & Major Overlay -->
        <div class="absolute bottom-4 left-5 right-5">
          <div class="flex items-end justify-between gap-2">
            <div>
              <h2 class="text-2xl font-extrabold text-white flex items-center gap-2">
                ${p.name}, ${p.age}
                <span title="Đã xác thực .edu" class="text-xs px-1.5 py-0.5 rounded-md bg-emerald-500/25 text-emerald-300 border border-emerald-400/40">✓ .edu</span>
              </h2>
              <p class="text-xs text-slate-200 font-semibold mt-0.5">${p.college}</p>
            </div>
            <button id="open-detail-btn" class="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-xs font-semibold text-white border border-white/20 transition">
              Xem chi tiết
            </button>
          </div>
        </div>
      </div>

      <!-- Major & Highlights Body -->
      <div class="p-5 space-y-3.5">
        <div class="flex flex-wrap items-center gap-2">
          <span class="px-3 py-1 rounded-xl bg-rose-500/15 text-rose-200 border border-rose-500/30 text-xs font-bold">
            🎓 Ngành: ${p.major}
          </span>
          <span class="px-3 py-1 rounded-xl bg-white/5 text-slate-300 border border-white/10 text-xs font-semibold">
            ${p.year} • GPA ${p.gpa}
          </span>
        </div>

        <p class="text-xs text-slate-300 leading-relaxed line-clamp-2">${p.bio}</p>

        <!-- Highlight Chips -->
        <div class="space-y-1.5">
          <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Điểm nổi bật</div>
          <div class="space-y-1">
            ${p.highlights.slice(0, 2).map((h) => `
              <div class="text-xs text-slate-200 flex items-center gap-2">
                <span class="text-amber-400">✦</span><span>${h}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Interests -->
        <div class="flex flex-wrap gap-1.5 pt-1">
          ${p.interests.slice(0, 4).map((tag) => `
            <span class="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px] text-slate-300">#${tag}</span>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  document.getElementById('open-detail-btn')?.addEventListener('click', () => openProfileModal(p));
}

async function handleSwipe(action) {
  const deck = getFilteredDeck();
  if (deck.length === 0) return;
  const target = deck[0];

  const card = document.getElementById('active-swipe-card');
  if (card) {
    card.classList.add(action === 'pass' ? 'swipe-left' : 'swipe-right');
  }

  setTimeout(async () => {
    const res = await api('/api/swipe', {
      method: 'POST',
      body: JSON.stringify({ profileId: target.id, action }),
    });
    state.swipes = res.swipes;
    state.matches = res.matches;
    renderAll();
    if (res.matched) {
      showMatchModal(target);
    }
  }, 240);
}

async function resetSwipes() {
  await api('/api/swipe/reset', { method: 'POST', body: '{}' });
  state.swipes = {};
  renderDeck();
}

// ==========================================
// PROFILE DETAIL MODAL & MATCH MODAL
// ==========================================
function openProfileModal(p) {
  const modal = document.getElementById('profile-modal');
  const body = document.getElementById('profile-modal-body');

  body.innerHTML = `
    <div class="relative">
      <img src="${p.avatar}" class="w-full h-72 object-cover" />
      <button id="close-profile-modal" class="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-950/75 text-white border border-white/20 flex items-center justify-center hover:bg-slate-900">✕</button>
      <div class="absolute bottom-3 left-4 right-4 flex items-center justify-between">
        <span class="px-3 py-1 rounded-full text-xs font-bold border backdrop-blur-md ${uniBadgeClass(p.university)}">${p.university}</span>
        <span class="px-3 py-1 rounded-full text-xs font-bold bg-slate-950/70 text-emerald-300 border border-emerald-400/40">${p.verifiedEmail}</span>
      </div>
    </div>
    <div class="p-6 space-y-4">
      <div>
        <h2 class="text-2xl font-extrabold">${p.name}, ${p.age}</h2>
        <p class="text-sm text-cyan-300 font-semibold">${p.college}</p>
      </div>

      <div class="grid grid-cols-2 gap-2.5 text-xs">
        <div class="p-3 rounded-2xl bg-white/5 border border-white/10">
          <div class="text-slate-400">Ngành học</div>
          <div class="font-bold text-white mt-0.5">${p.major}</div>
        </div>
        <div class="p-3 rounded-2xl bg-white/5 border border-white/10">
          <div class="text-slate-400">Khóa & GPA</div>
          <div class="font-bold text-white mt-0.5">${p.year} • ${p.gpa}</div>
        </div>
        <div class="p-3 rounded-2xl bg-white/5 border border-white/10">
          <div class="text-slate-400">Chiều cao & Cung</div>
          <div class="font-bold text-white mt-0.5">${p.height} • ${p.zodiac}</div>
        </div>
        <div class="p-3 rounded-2xl bg-white/5 border border-white/10">
          <div class="text-slate-400">Mục tiêu</div>
          <div class="font-bold text-rose-300 mt-0.5">${p.goal}</div>
        </div>
      </div>

      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Giới thiệu</div>
        <p class="text-sm text-slate-200 leading-relaxed">${p.bio}</p>
      </div>

      <div class="p-4 rounded-2xl bg-gradient-to-br from-violet-500/15 to-rose-500/15 border border-white/10">
        <div class="text-xs font-bold text-rose-300">${p.promptQ}</div>
        <div class="text-sm text-white mt-1 font-medium">"${p.promptA}"</div>
      </div>

      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Thông tin nổi bật</div>
        <ul class="space-y-1.5">
          ${p.highlights.map((h) => `<li class="text-xs text-slate-200 flex items-center gap-2"><span class="text-amber-400">✦</span>${h}</li>`).join('')}
        </ul>
      </div>

      ${(p.photos && p.photos.length > 0) ? `
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Ảnh nổi bật</div>
        <div class="grid grid-cols-3 gap-2">
          ${p.photos.map((src) => `<img src="${src}" class="w-full h-24 rounded-xl object-cover border border-white/10" />`).join('')}
        </div>
      </div>` : ''}

      <div class="flex flex-wrap gap-1.5">
        ${p.interests.map((tag) => `<span class="px-3 py-1 rounded-full bg-white/10 text-xs text-slate-200">#${tag}</span>`).join('')}
      </div>
    </div>
  `;

  modal.classList.remove('hidden');
  document.getElementById('close-profile-modal').addEventListener('click', () => modal.classList.add('hidden'));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });
}

function showMatchModal(other) {
  const modal = document.getElementById('match-modal');
  document.getElementById('match-modal-text').textContent = `Bạn và ${other.name} (${other.college} • ${other.major}) đã thích nhau!`;
  document.getElementById('match-me-img').src = state.user.avatar;
  document.getElementById('match-other-img').src = other.avatar;
  modal.classList.remove('hidden');

  document.getElementById('match-keep-swiping').onclick = () => modal.classList.add('hidden');
  document.getElementById('match-go-chat').onclick = () => {
    modal.classList.add('hidden');
    state.activeChatId = other.id;
    switchTab('chat');
    renderChat();
  };
}

// ==========================================
// 3D CAMPUS SIDEBAR
// ==========================================
function renderCampusSidebar(campus) {
  state.selectedCampusId = campus.id;
  renderCampusPhotoStrip();
  state.inspectorController?.loadImage(campus.image);

  document.getElementById('selected-campus-title').textContent = campus.name;
  document.getElementById('selected-campus-sub').textContent = `${campus.university} • ${campus.desc}`;

  const students = state.profiles.filter(
    (p) => p.collegeId === campus.id || p.university === campus.university
  );
  const list = document.getElementById('campus-student-list');

  list.innerHTML = students
    .map((p) => {
      const isExact = p.collegeId === campus.id;
      return `
        <div class="p-3 rounded-2xl bg-white/5 border ${isExact ? 'border-rose-400/40' : 'border-white/10'} flex items-center gap-3 hover:bg-white/10 transition cursor-pointer campus-student-card" data-pid="${p.id}">
          <img src="${p.avatar}" class="w-12 h-12 rounded-xl object-cover shrink-0" />
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-1">
              <span class="font-bold text-sm truncate">${p.name}, ${p.age}</span>
              ${isExact ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-semibold">Cùng trường</span>' : ''}
            </div>
            <div class="text-xs text-cyan-300 truncate">${p.major}</div>
            <div class="text-[11px] text-slate-400 truncate">${p.college}</div>
          </div>
        </div>
      `;
    })
    .join('');

  list.querySelectorAll('.campus-student-card').forEach((card) => {
    card.addEventListener('click', () => {
      const p = state.profiles.find((x) => x.id === card.dataset.pid);
      if (p) openProfileModal(p);
    });
  });
}

// ==========================================
// LIKES YOU
// ==========================================
function renderLikes() {
  const admirers = state.profiles.filter(
    (p) => p.likesYou && !state.matches.includes(p.id)
  );
  document.getElementById('likes-badge').textContent = admirers.length;

  const grid = document.getElementById('likes-grid');
  if (admirers.length === 0) {
    grid.innerHTML = `<div class="col-span-full glass-card rounded-3xl p-8 text-center text-sm text-slate-400 border border-white/10">Bạn đã phản hồi tất cả lượt thích!</div>`;
    return;
  }

  grid.innerHTML = admirers
    .map(
      (p) => `
      <div class="glass-card rounded-3xl overflow-hidden border border-white/15 flex flex-col">
        <div class="relative h-52">
          <img src="${p.avatar}" class="w-full h-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
          <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold border backdrop-blur-md ${uniBadgeClass(p.university)}">${p.university}</span>
          <div class="absolute bottom-3 left-3 right-3">
            <div class="font-bold text-base">${p.name}, ${p.age}</div>
            <div class="text-xs text-rose-300 font-semibold">${p.major}</div>
          </div>
        </div>
        <div class="p-3.5 flex gap-2 mt-auto">
          <button data-like-back="${p.id}" class="flex-1 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-violet-600 text-xs font-bold text-white hover:opacity-95 transition">
            ♥ Thích lại
          </button>
          <button data-view-pid="${p.id}" class="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold transition">
            Xem
          </button>
        </div>
      </div>
    `
    )
    .join('');

  grid.querySelectorAll('[data-like-back]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const pid = btn.dataset.likeBack;
      const res = await api('/api/swipe', {
        method: 'POST',
        body: JSON.stringify({ profileId: pid, action: 'like' }),
      });
      state.swipes = res.swipes;
      state.matches = res.matches;
      renderAll();
      const target = state.profiles.find((p) => p.id === pid);
      if (target && res.matched) showMatchModal(target);
    });
  });

  grid.querySelectorAll('[data-view-pid]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = state.profiles.find((x) => x.id === btn.dataset.viewPid);
      if (p) openProfileModal(p);
    });
  });
}

// ==========================================
// CHAT & MATCHES
// ==========================================
function renderChat() {
  document.getElementById('matches-badge').textContent = state.matches.length;
  const matchListEl = document.getElementById('match-list');
  const headerEl = document.getElementById('chat-header');
  const msgsEl = document.getElementById('chat-messages');
  const iceEl = document.getElementById('chat-icebreakers');
  const inputEl = document.getElementById('chat-input');
  const sendBtn = document.getElementById('chat-send-btn');

  if (state.matches.length === 0) {
    matchListEl.innerHTML = `<div class="text-xs text-slate-400 p-3">Chưa có Match nào. Hãy qua mục Ghép đôi hoặc Ai thích bạn để thả tim nhé!</div>`;
    headerEl.innerHTML = `<div class="text-sm text-slate-400">Chưa có cuộc trò chuyện nào</div>`;
    msgsEl.innerHTML = '';
    iceEl.classList.add('hidden');
    inputEl.disabled = true;
    sendBtn.disabled = true;
    return;
  }

  if (!state.activeChatId || !state.matches.includes(state.activeChatId)) {
    state.activeChatId = state.matches[0];
  }

  matchListEl.innerHTML = state.matches
    .map((pid) => {
      const p = state.profiles.find((x) => x.id === pid);
      if (!p) return '';
      const active = pid === state.activeChatId;
      const lastMsg = (state.messages[pid] || []).slice(-1)[0];
      return `
        <button data-chat-pid="${pid}" class="w-full p-2.5 rounded-2xl flex items-center gap-3 text-left transition ${active ? 'bg-white/15 border border-white/20' : 'hover:bg-white/5'}">
          <img src="${p.avatar}" class="w-11 h-11 rounded-full object-cover shrink-0" />
          <div class="min-w-0 flex-1">
            <div class="font-bold text-sm truncate">${p.name}</div>
            <div class="text-[11px] text-slate-400 truncate">${lastMsg ? lastMsg.text : p.college}</div>
          </div>
        </button>
      `;
    })
    .join('');

  matchListEl.querySelectorAll('[data-chat-pid]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeChatId = btn.dataset.chatPid;
      renderChat();
    });
  });

  const activeProfile = state.profiles.find((x) => x.id === state.activeChatId);
  headerEl.innerHTML = `
    <div class="flex items-center gap-3">
      <img src="${activeProfile.avatar}" class="w-10 h-10 rounded-full object-cover" />
      <div>
        <div class="font-bold text-sm">${activeProfile.name} <span class="text-xs text-emerald-400 font-normal">• ${activeProfile.major}</span></div>
        <div class="text-[11px] text-slate-400">${activeProfile.college}</div>
      </div>
    </div>
    <button id="chat-view-profile" class="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold">Xem hồ sơ</button>
  `;
  document.getElementById('chat-view-profile')?.addEventListener('click', () => openProfileModal(activeProfile));

  const thread = state.messages[state.activeChatId] || [];
  msgsEl.innerHTML = thread
    .map((m) => {
      const isMe = m.sender === 'me';
      return `
        <div class="flex ${isMe ? 'justify-end' : 'justify-start'}">
          <div class="max-w-[75%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
            isMe
              ? 'bg-gradient-to-r from-violet-600 to-rose-500 text-white rounded-br-sm'
              : 'bg-white/10 text-slate-100 rounded-bl-sm'
          }">
            <div>${m.text}</div>
            <div class="text-[10px] opacity-60 mt-1 text-right">${m.time}</div>
          </div>
        </div>
      `;
    })
    .join('');
  msgsEl.scrollTop = msgsEl.scrollHeight;

  iceEl.classList.remove('hidden');
  inputEl.disabled = false;
  sendBtn.disabled = false;
}

function setupChatForm() {
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');

  async function sendText(text) {
    if (!state.activeChatId || !text.trim()) return;
    const res = await api('/api/message', {
      method: 'POST',
      body: JSON.stringify({ profileId: state.activeChatId, text: text.trim() }),
    });
    state.messages[state.activeChatId] = res.messages;
    input.value = '';
    renderChat();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    sendText(input.value);
  });

  document.querySelectorAll('.icebreaker-chip').forEach((chip) => {
    chip.addEventListener('click', () => sendText(chip.textContent.trim()));
  });
}

// ==========================================
// CAMPUS EVENTS
// ==========================================
function renderEvents() {
  const grid = document.getElementById('events-grid');
  grid.innerHTML = state.events
    .map((ev) => {
      const joined = state.joinedEvents.includes(ev.id);
      return `
        <div class="glass-card rounded-3xl p-5 border border-white/15 flex flex-col justify-between space-y-4">
          <div class="space-y-2">
            <span class="inline-block px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[11px] font-bold">${ev.tag}</span>
            <h3 class="font-extrabold text-base leading-snug">${ev.title}</h3>
            <div class="text-xs text-slate-300 space-y-1 pt-1">
              <div>🕒 ${ev.date}</div>
              <div>📍 ${ev.location}</div>
              <div>🏫 Tổ chức: ${ev.host}</div>
            </div>
          </div>
          <div class="pt-3 border-t border-white/10 flex items-center justify-between">
            <span class="text-xs text-slate-400">${ev.attendees + (joined ? 1 : 0)} sinh viên tham gia</span>
            <button data-toggle-event="${ev.id}" class="px-4 py-2 rounded-xl text-xs font-bold transition ${
              joined
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
            }">
              ${joined ? '✓ Đã đăng ký' : 'Tham gia'}
            </button>
          </div>
        </div>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-toggle-event]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const res = await api('/api/events/toggle', {
        method: 'POST',
        body: JSON.stringify({ eventId: btn.dataset.toggleEvent }),
      });
      state.joinedEvents = res.joinedEvents;
      renderEvents();
    });
  });
}

// ==========================================
// MY PROFILE & EDITOR
// ==========================================
function renderMyProfile() {
  const u = state.user;
  if (!u) return;

  document.getElementById('nav-user-name').textContent = u.name;
  document.getElementById('nav-user-email').textContent = u.verifiedEmail;
  document.getElementById('nav-user-avatar').src = u.avatar;

  document.getElementById('my-profile-preview').innerHTML = `
    <div class="relative h-64">
      <img src="${u.avatar}" class="w-full h-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>
      <div class="absolute top-4 left-4 flex gap-2">
        <span class="px-3 py-1 rounded-full text-[11px] font-bold border backdrop-blur-md ${uniBadgeClass(u.university)}">${u.university}</span>
        <span class="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 backdrop-blur-md">✓ .edu verified</span>
      </div>
      <div class="absolute bottom-4 left-5 right-5">
        <h3 class="text-2xl font-extrabold">${u.name}, ${u.age}</h3>
        <p class="text-xs text-cyan-300 font-semibold">${u.college}</p>
      </div>
    </div>
    <div class="p-5 space-y-4">
      <div class="flex flex-wrap gap-2">
        <span class="px-3 py-1 rounded-xl bg-rose-500/15 text-rose-200 border border-rose-500/30 text-xs font-bold">🎓 ${u.major}</span>
        <span class="px-3 py-1 rounded-xl bg-white/5 text-slate-300 border border-white/10 text-xs font-semibold">${u.year} • GPA ${u.gpa}</span>
      </div>
      <p class="text-xs text-slate-300 leading-relaxed">${u.bio}</p>
      <div>
        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Thông tin nổi bật</div>
        <div class="space-y-1">
          ${(u.highlights || []).map((h) => `<div class="text-xs text-slate-200 flex items-center gap-2"><span class="text-amber-400">✦</span>${h}</div>`).join('')}
        </div>
      </div>
      <div class="flex flex-wrap gap-1.5">
        ${(u.interests || []).map((i) => `<span class="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px] text-slate-300">#${i}</span>`).join('')}
      </div>
      ${(u.photos && u.photos.length > 0) ? `
      <div class="pt-2 border-t border-white/10">
        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Ảnh nổi bật của bản thân (${u.photos.length})</div>
        <div class="grid grid-cols-3 gap-2">
          ${u.photos.map((src) => `
            <div class="relative group rounded-xl overflow-hidden border border-white/10 aspect-square bg-slate-900">
              <img src="${src}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
            </div>
          `).join('')}
        </div>
      </div>` : ''}
    </div>
  `;

  // Populate editor inputs
  document.getElementById('edit-name').value = u.name || '';
  document.getElementById('edit-age').value = u.age || 20;
  document.getElementById('edit-major').value = u.major || '';
  document.getElementById('edit-year').value = u.year || '';
  document.getElementById('edit-gpa').value = u.gpa || '';
  document.getElementById('edit-height').value = u.height || '';
  document.getElementById('edit-goal').value = u.goal || '';
  document.getElementById('edit-bio').value = u.bio || '';
  document.getElementById('edit-highlights').value = (u.highlights || []).join('\n');
  document.getElementById('edit-interests').value = (u.interests || []).join(', ');
  document.getElementById('edit-avatar-url').value = u.avatar || '';
  renderInterestsPicker(u.interests || []);
  renderFeaturedPhotosEditor();
}

const INTEREST_CATEGORIES = [
  {
    label: '☕ Ẩm thực & Cà phê',
    items: ['Cà phê muối', 'Trà sữa', 'Bún bò Huế', 'Mì Quảng', 'Làm bánh', 'Food Review'],
  },
  {
    label: '🎵 Âm nhạc & Nghệ thuật',
    items: ['Guitar', 'Acoustic', 'Indie Music', 'Nhiếp ảnh', 'Chụp ảnh film', '3D Art'],
  },
  {
    label: '🏔️ Khám phá & Thể thao',
    items: ['Đèo Hải Vân', 'Chạy bộ', 'Cầu lông', 'Đạp xe', 'Leo núi Sơn Trà', 'Cắm trại'],
  },
  {
    label: '💻 Học thuật & Công nghệ',
    items: ['Lập trình', 'AI & Robotics', 'UI/UX Design', 'Đọc sách', 'Thiên văn', 'Boardgame'],
  },
];

function parseInterestsInput() {
  const raw = document.getElementById('edit-interests')?.value || '';
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function renderInterestsPicker(selectedList) {
  const container = document.getElementById('interest-categories-picker');
  const countEl = document.getElementById('selected-interests-count');
  if (!container) return;

  const selectedSet = new Set(selectedList.map((s) => s.toLowerCase()));
  if (countEl) countEl.textContent = `${selectedList.length} đã chọn`;

  container.innerHTML = INTEREST_CATEGORIES.map(
    (cat) => `
    <div>
      <div class="text-[11px] font-semibold text-slate-400 mb-1.5">${cat.label}</div>
      <div class="flex flex-wrap gap-1.5">
        ${cat.items
          .map((item) => {
            const active = selectedSet.has(item.toLowerCase());
            return `
            <button type="button" data-interest-chip="${item}" class="px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
              active
                ? 'bg-gradient-to-r from-violet-500/40 to-rose-500/40 text-white border-rose-400/60'
                : 'bg-slate-900/70 text-slate-300 border-white/10 hover:border-white/25'
            }">
              ${active ? '✓ ' : '+ '}${item}
            </button>
          `;
          })
          .join('')}
      </div>
    </div>
  `
  ).join('');

  container.querySelectorAll('[data-interest-chip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.dataset.interestChip;
      const current = parseInterestsInput();
      const idx = current.findIndex((s) => s.toLowerCase() === item.toLowerCase());
      if (idx >= 0) {
        current.splice(idx, 1);
      } else {
        current.push(item);
      }
      document.getElementById('edit-interests').value = current.join(', ');
      renderInterestsPicker(current);
    });
  });
}

function renderFeaturedPhotosEditor() {
  const grid = document.getElementById('edit-featured-photos-grid');
  if (!grid || !state.user) return;
  const photos = state.user.photos || [];
  if (photos.length === 0) {
    grid.innerHTML = `<div class="col-span-3 text-xs text-slate-400 py-2">Chưa có ảnh nổi bật. Hãy tải ảnh lên hoặc thêm từ URL!</div>`;
    return;
  }
  grid.innerHTML = photos
    .map(
      (src, idx) => `
      <div class="relative group rounded-xl overflow-hidden border border-white/15 aspect-square bg-slate-900">
        <img src="${src}" class="w-full h-full object-cover" />
        <div class="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center gap-1.5 p-1.5">
          <button type="button" data-set-avatar-idx="${idx}" class="w-full py-1 rounded-lg bg-violet-500/80 hover:bg-violet-500 text-[10px] font-bold text-white">Đặt Avatar</button>
          <button type="button" data-remove-photo-idx="${idx}" class="w-full py-1 rounded-lg bg-rose-500/80 hover:bg-rose-500 text-[10px] font-bold text-white">Xóa ảnh</button>
        </div>
      </div>
    `
    )
    .join('');

  grid.querySelectorAll('[data-set-avatar-idx]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const idx = parseInt(btn.dataset.setAvatarIdx, 10);
      const chosen = state.user.photos[idx];
      if (!chosen) return;
      await updateUserMedia({ avatar: chosen });
    });
  });

  grid.querySelectorAll('[data-remove-photo-idx]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const idx = parseInt(btn.dataset.removePhotoIdx, 10);
      const nextPhotos = (state.user.photos || []).filter((_, i) => i !== idx);
      await updateUserMedia({ photos: nextPhotos });
    });
  });
}

function compressImageFile(file, maxSize = 640) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function updateUserMedia(patch) {
  const res = await api('/api/profile/me', {
    method: 'POST',
    body: JSON.stringify(patch),
  });
  state.user = res.user;
  renderMyProfile();
  const status = document.getElementById('save-profile-status');
  if (status) {
    status.textContent = '✓ Đã cập nhật ảnh!';
    setTimeout(() => (status.textContent = ''), 2500);
  }
}

function setupProfileEditor() {
  document.getElementById('edit-interests')?.addEventListener('input', () => {
    renderInterestsPicker(parseInterestsInput());
  });

  document.getElementById('edit-avatar-file')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImageFile(file, 512);
    await updateUserMedia({ avatar: dataUrl });
  });

  document.getElementById('apply-avatar-url-btn')?.addEventListener('click', async () => {
    const url = document.getElementById('edit-avatar-url')?.value.trim();
    if (url) await updateUserMedia({ avatar: url });
  });

  document.querySelectorAll('[data-preset-avatar]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await updateUserMedia({ avatar: btn.dataset.presetAvatar });
    });
  });

  document.getElementById('add-featured-photo-file')?.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const current = [...(state.user.photos || [])];
    for (const f of files) {
      if (current.length >= 6) break;
      const dataUrl = await compressImageFile(f, 680);
      current.push(dataUrl);
    }
    await updateUserMedia({ photos: current });
    e.target.value = '';
  });

  document.getElementById('add-featured-photo-url-btn')?.addEventListener('click', async () => {
    const input = document.getElementById('add-featured-photo-url');
    const url = input?.value.trim();
    if (!url) return;
    const current = [...(state.user.photos || [])];
    if (current.length >= 6) current.shift();
    current.push(url);
    input.value = '';
    await updateUserMedia({ photos: current });
  });

  document.getElementById('edit-profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      name: document.getElementById('edit-name').value.trim(),
      age: parseInt(document.getElementById('edit-age').value, 10) || 20,
      major: document.getElementById('edit-major').value.trim(),
      year: document.getElementById('edit-year').value.trim(),
      gpa: document.getElementById('edit-gpa').value.trim(),
      height: document.getElementById('edit-height').value.trim(),
      goal: document.getElementById('edit-goal').value.trim(),
      bio: document.getElementById('edit-bio').value.trim(),
      highlights: document.getElementById('edit-highlights').value
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      interests: document.getElementById('edit-interests').value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    const res = await api('/api/profile/me', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    state.user = res.user;
    renderMyProfile();
    const status = document.getElementById('save-profile-status');
    status.textContent = '✓ Đã lưu hồ sơ!';
    setTimeout(() => (status.textContent = ''), 2500);
  });
}

// ==========================================
// BOOTSTRAP
// ==========================================
function renderAll() {
  renderMyProfile();
  renderDeck();
  renderLikes();
  renderChat();
  renderEvents();
}

function updateSmtpPill(configured, user) {
  const pill = document.getElementById('smtp-status-pill');
  if (!pill) return;
  if (configured) {
    pill.textContent = `✓ Tự động (${user || 'Đã bật'})`;
    pill.className = 'px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px]';
  } else {
    pill.textContent = 'Chưa bật';
    pill.className = 'px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 text-[10px]';
  }
}

function initGoogleSignIn(clientId) {
  if (!clientId) return;
  const input = document.getElementById('google-client-id-input');
  if (input && !input.value) input.value = clientId;

  const tryRender = () => {
    if (!window.google?.accounts?.id) {
      setTimeout(tryRender, 300);
      return;
    }
    const container = document.getElementById('google-signin-container');
    if (!container) return;
    container.innerHTML = '';
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        const googleErr = document.getElementById('google-auth-error');
        showEl(googleErr, false);
        try {
          const res = await api('/api/auth/google-login', {
            method: 'POST',
            body: JSON.stringify({ credential: response.credential }),
          });
          state.user = res.user;
          await loadStateAndEnterApp();
        } catch (err) {
          googleErr.textContent = err.message;
          showEl(googleErr, true);
        }
      },
    });
    window.google.accounts.id.renderButton(container, {
      theme: 'filled_blue',
      size: 'large',
      shape: 'pill',
      text: 'signin_with',
      locale: 'vi',
      width: 340,
    });
  };
  tryRender();
}

async function loadStateAndEnterApp() {
  const data = await api('/api/state');
  updateSmtpPill(data.smtpConfigured, data.smtpUser);
  if (data.googleClientId) initGoogleSignIn(data.googleClientId);
  state.user = data.user;
  state.profiles = data.profiles;
  state.swipes = data.swipes;
  state.matches = data.matches;
  state.messages = data.messages;
  state.events = data.events;
  state.joinedEvents = data.joinedEvents;

  if (state.user) {
    showEl(document.getElementById('auth-screen'), false);
    showEl(document.getElementById('app-screen'), true);
    renderAll();
  } else {
    showEl(document.getElementById('auth-screen'), true);
    showEl(document.getElementById('app-screen'), false);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  setupAuth();
  setupNavigation();
  setupChatForm();
  setupProfileEditor();

  document.getElementById('btn-pass').addEventListener('click', () => handleSwipe('pass'));
  document.getElementById('btn-like').addEventListener('click', () => handleSwipe('like'));
  document.getElementById('btn-super').addEventListener('click', () => handleSwipe('super'));
  document.getElementById('reset-swipes-btn').addEventListener('click', resetSwipes);

  document.querySelectorAll('.uni-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.uni-filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.uniFilter = btn.dataset.uniFilter;
      renderDeck();
    });
  });

  document.getElementById('discover-search').addEventListener('input', (e) => {
    state.searchQuery = e.target.value.trim();
    renderDeck();
  });

  await loadStateAndEnterApp();
});

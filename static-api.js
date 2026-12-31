// Client-side fallback API for static hosting (GitHub Pages / Netlify / Vercel)
// Mirrors server.py behavior using localStorage so the app works with zero backend.

const STORAGE_KEY = 'haivan_match_store_v1';
const EMAILJS_KEY = 'haivan_emailjs_cfg_v1';
const GOOGLE_CFG_KEY = 'haivan_google_cid_v1';
const OTP_STORAGE_KEY = 'haivan_otp_store_v1';
const EDU_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(edu|edu\.vn)$/i;

function isAllowedHueUdEdu(email) {
  if (!EDU_EMAIL_REGEX.test(email)) return false;
  const domain = email.split('@')[1].toLowerCase();
  if (UNIVERSITY_DOMAIN_MAP[domain]) return true;
  const roots = [
    'hueuni.edu.vn', 'husc.edu.vn', 'huemed-univ.edu.vn', 'hce.edu.vn',
    'huflis.edu.vn', 'dhsphue.edu.vn', 'hul.edu.vn', 'huaf.edu.vn',
    'udn.edu.vn', 'vnuk.edu.vn',
  ];
  return roots.some((r) => domain === r || domain.endsWith('.' + r));
}

function decodeJwtPayload(token) {
  const base64Url = token.split('.')[1];
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const jsonPayload = decodeURIComponent(
    atob(base64)
      .split('')
      .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
      .join('')
  );
  return JSON.parse(jsonPayload);
}

const UNIVERSITY_DOMAIN_MAP = {
  'hueuni.edu.vn': ['Đại học Huế', 'ĐH Huế (Cơ sở chính)'],
  'husc.edu.vn': ['Đại học Huế', 'ĐH Khoa học - ĐH Huế'],
  'huemed-univ.edu.vn': ['Đại học Huế', 'ĐH Y Dược - ĐH Huế'],
  'hce.edu.vn': ['Đại học Huế', 'ĐH Kinh tế - ĐH Huế'],
  'huflis.edu.vn': ['Đại học Huế', 'ĐH Ngoại ngữ - ĐH Huế'],
  'dhsphue.edu.vn': ['Đại học Huế', 'ĐH Sư phạm - ĐH Huế'],
  'hul.edu.vn': ['Đại học Huế', 'ĐH Luật - ĐH Huế'],
  'huaf.edu.vn': ['Đại học Huế', 'ĐH Nông Lâm - ĐH Huế'],
  'udn.edu.vn': ['Đại học Đà Nẵng', 'ĐH Đà Nẵng (Cơ sở chính)'],
  'dut.udn.edu.vn': ['Đại học Đà Nẵng', 'ĐH Bách khoa - ĐHĐN'],
  'due.udn.edu.vn': ['Đại học Đà Nẵng', 'ĐH Kinh tế - ĐHĐN'],
  'ued.udn.edu.vn': ['Đại học Đà Nẵng', 'ĐH Sư phạm - ĐHĐN'],
  'ufl.udn.edu.vn': ['Đại học Đà Nẵng', 'ĐH Ngoại ngữ - ĐHĐN'],
  'vku.udn.edu.vn': ['Đại học Đà Nẵng', 'ĐH CNTT & TT Việt-Hàn (VKU)'],
  'ute.udn.edu.vn': ['Đại học Đà Nẵng', 'ĐH Sư phạm Kỹ thuật - ĐHĐN'],
};

const SEED_PROFILES = [
  {
    id: 'p1',
    name: 'Minh Anh',
    age: 20,
    gender: 'Nữ',
    university: 'Đại học Huế',
    college: 'ĐH Ngoại ngữ - ĐH Huế',
    collegeId: 'huflis',
    major: 'Ngôn ngữ Anh',
    year: 'Năm 3 (K20)',
    gpa: '3.78 / 4.0',
    verifiedEmail: 'minhanh.k20@huflis.edu.vn',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=700&q=80',
    bio: 'Thích uống cà phê muối bên bờ sông Hương vào chiều mưa. Cuối tuần hay bắt tàu hỏa qua đèo Hải Vân vào Đà Nẵng săn hoàng hôn Mỹ Khê.',
    highlights: [
      'Chủ nhiệm CLB Tiếng Anh HUFLIS',
      'IELTS 8.0 • Yêu thích du lịch bụi',
      'Tìm bạn đi cà phê & chạy bộ',
    ],
    interests: ['Cà phê muối', 'Nhiếp ảnh', 'Chạy bộ', 'Du lịch đèo Hải Vân', 'Indie Music'],
    zodiac: 'Thiên Bình',
    height: '1m63',
    goal: 'Hẹn hò nghiêm túc',
    promptQ: 'Địa điểm hẹn hò lý tưởng ở Huế/Đà Nẵng?',
    promptA: 'Ngồi ngắm hoàng hôn ở Đồi Thiên An hoặc đi dạo Cầu Rồng tối thứ 7!',
    likesYou: true,
    compatibility: 94,
  },
  {
    id: 'p2',
    name: 'Gia Bảo',
    age: 21,
    gender: 'Nam',
    university: 'Đại học Đà Nẵng',
    college: 'ĐH Bách khoa - ĐHĐN',
    collegeId: 'dut',
    major: 'Công nghệ Thông tin',
    year: 'Năm 4 (K22)',
    gpa: '3.65 / 4.0',
    verifiedEmail: 'giabao.22it@dut.udn.edu.vn',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=700&q=80',
    bio: 'Dân Bách Khoa Đà Nẵng nhưng hay ra Huế ăn bún bò gốc. Đam mê code, thích leo núi Sơn Trà sáng sớm và chơi guitar.',
    highlights: [
      'Giải Nhì Hackathon ĐHĐN 2025',
      'Guitarist CLB Âm nhạc DUT',
      'Có xe máy, sẵn sàng chở đi đèo Hải Vân',
    ],
    interests: ['Lập trình', 'Guitar', 'Leo núi Sơn Trà', 'Bún bò Huế', 'Cầu lông'],
    zodiac: 'Ma Kết',
    height: '1m76',
    goal: 'Tìm người yêu',
    promptQ: 'Điều thú vị nhất ở trường mình?',
    promptA: 'Khu A Bách Khoa mát rượi và trà đá cổng sau ngon nhất Đà Nẵng!',
    likesYou: true,
    compatibility: 91,
  },
  {
    id: 'p3',
    name: 'Thảo Nhi',
    age: 20,
    gender: 'Nữ',
    university: 'Đại học Đà Nẵng',
    college: 'ĐH Kinh tế - ĐHĐN',
    collegeId: 'due',
    major: 'Marketing Số',
    year: 'Năm 3 (48K)',
    gpa: '3.82 / 4.0',
    verifiedEmail: 'thaonhi.48k@due.udn.edu.vn',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=80',
    bio: 'Sinh viên DUE năng động, mê thiết kế & chụp ảnh film. Muốn kết bạn với các bạn bên ĐH Huế để cuối tuần đi khám phá Đại Nội!',
    highlights: [
      'Top 5 Sinh viên Tài năng DUE',
      'Freelance Content Creator',
      'Sưu tầm máy ảnh film',
    ],
    interests: ['Chụp ảnh film', 'Marketing', 'Trà sữa', 'Khám phá Đại Nội', 'Podcast'],
    zodiac: 'Song Tử',
    height: '1m60',
    goal: 'Hẹn hò & Kết bạn',
    promptQ: 'Món ăn không thể cưỡng lại?',
    promptA: 'Bánh ép Huế và mì Quảng ếch Đà Nẵng!',
    likesYou: false,
    compatibility: 88,
  },
  {
    id: 'p4',
    name: 'Hoàng Phúc',
    age: 22,
    gender: 'Nam',
    university: 'Đại học Huế',
    college: 'ĐH Y Dược - ĐH Huế',
    collegeId: 'hump',
    major: 'Y khoa (Bác sĩ Đa khoa)',
    year: 'Năm 5 (Y5)',
    gpa: '3.72 / 4.0',
    verifiedEmail: 'hoangphuc.y5@huemed-univ.edu.vn',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=700&q=80',
    bio: 'Lịch trực bệnh viện hơi bận nhưng luôn dành tối thứ 7 để nghe nhạc Trịnh hoặc chạy xe vào Đà Nẵng đổi gió.',
    highlights: [
      'Đội trưởng Đội Tình nguyện Y Dược Huế',
      'Biết đo huyết áp & pha cà phê pour-over',
      'Thích chạy bộ dọc sông Hương',
    ],
    interests: ['Nhạc Trịnh', 'Pour-over Coffee', 'Chạy bộ', 'Đọc sách', 'Bóng rổ'],
    zodiac: 'Xử Nữ',
    height: '1m78',
    goal: 'Hẹn hò nghiêm túc',
    promptQ: 'Kỹ năng đặc biệt của bạn?',
    promptA: 'Giữ bình tĩnh trong mọi deadline và nấu ăn khá ngon.',
    likesYou: true,
    compatibility: 89,
  },
  {
    id: 'p5',
    name: 'Khánh Linh',
    age: 19,
    gender: 'Nữ',
    university: 'Đại học Đà Nẵng',
    college: 'ĐH CNTT & TT Việt-Hàn (VKU)',
    collegeId: 'vku',
    major: 'Thiết kế Mỹ thuật số',
    year: 'Năm 2 (24AD)',
    gpa: '3.70 / 4.0',
    verifiedEmail: 'khanhlinh.24ad@vku.udn.edu.vn',
    avatar: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=700&q=80',
    bio: 'Học ở khu đô thị ĐH Đà Nẵng, thích vẽ 3D, UI/UX và đi acoustic tối cuối tuần. Tìm bạn cùng tần số thích nghệ thuật.',
    highlights: [
      'Thiết kế UI/UX & 3D Blender',
      'Thành viên CLB Vẽ VKU',
      'Mê trà đào cam sả',
    ],
    interests: ['UI/UX Design', '3D Art', 'Acoustic', 'Mèo', 'Anime'],
    zodiac: 'Bảo Bình',
    height: '1m62',
    goal: 'Tìm bạn đồng hành',
    promptQ: 'Cuối tuần bạn thường làm gì?',
    promptA: 'Ngồi quán cà phê yên tĩnh ở Hải Châu vẽ vời hoặc đi tàu ra Huế chơi.',
    likesYou: true,
    compatibility: 92,
  },
  {
    id: 'p6',
    name: 'Tuấn Kiệt',
    age: 21,
    gender: 'Nam',
    university: 'Đại học Huế',
    college: 'ĐH Khoa học - ĐH Huế',
    collegeId: 'husc',
    major: 'Khoa học Máy tính',
    year: 'Năm 3 (K46)',
    gpa: '3.60 / 4.0',
    verifiedEmail: 'tuankiet.k46@husc.edu.vn',
    avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=700&q=80',
    bio: 'Sinh viên HUSC chính hiệu, thích thiên văn học và đạp xe qua cầu Trường Tiền. Hay sang Đà Nẵng tham gia các buổi tech meetup.',
    highlights: [
      'Thành viên CLB Thiên văn Huế',
      'Thích đạp xe & Boardgame',
      'Luôn sẵn sàng làm hướng dẫn viên Huế',
    ],
    interests: ['Thiên văn', 'Boardgame', 'Đạp xe', 'AI & Robotics', 'Cà phê'],
    zodiac: 'Nhân Mã',
    height: '1m74',
    goal: 'Hẹn hò & Kết bạn',
    promptQ: 'Một điều bạn muốn làm trong năm nay?',
    promptA: 'Cùng ai đó ngắm bình minh trên đỉnh Bạch Mã và tối về ăn chè Huế.',
    likesYou: false,
    compatibility: 86,
  },
  {
    id: 'p7',
    name: 'Ngọc Hân',
    age: 20,
    gender: 'Nữ',
    university: 'Đại học Huế',
    college: 'ĐH Kinh tế - ĐH Huế',
    collegeId: 'hce',
    major: 'Quản trị Kinh doanh',
    year: 'Năm 3 (K56)',
    gpa: '3.75 / 4.0',
    verifiedEmail: 'ngochan.k56@hce.edu.vn',
    avatar: 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=700&q=80',
    bio: 'Yêu sự nhẹ nhàng của Huế nhưng cũng mê sự sôi động của Đà Nẵng. Thích nấu ăn, làm bánh và nghe nhạc US-UK.',
    highlights: [
      'Học bổng Khuyến khích học tập 4 kỳ',
      'Blogger ẩm thực Huế - Đà Nẵng',
      'Thích làm bánh tiramisu',
    ],
    interests: ['Làm bánh', 'Food Review', 'US-UK', 'Yoga', 'Du lịch'],
    zodiac: 'Cự Giải',
    height: '1m61',
    goal: 'Hẹn hò nghiêm túc',
    promptQ: 'Quán ruột của bạn là gì?',
    promptA: 'Tân Cafe ở Huế và Reply 1988 ở Đà Nẵng!',
    likesYou: true,
    compatibility: 90,
  },
  {
    id: 'p8',
    name: 'Đức Mạnh',
    age: 21,
    gender: 'Nam',
    university: 'Đại học Đà Nẵng',
    college: 'ĐH Sư phạm - ĐHĐN',
    collegeId: 'ued',
    major: 'Sư phạm Toán học',
    year: 'Năm 3 (22ST)',
    gpa: '3.85 / 4.0',
    verifiedEmail: 'ducmanh.22st@ued.udn.edu.vn',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=700&q=80',
    bio: 'Thầy giáo tương lai nhưng không hề khô khan! Thích đi phượt đèo Hải Vân, chơi cầu lông và sưu tầm sách cũ.',
    highlights: [
      'Sinh viên 5 tốt cấp ĐH Đà Nẵng',
      'Dạy kèm Toán & thích kể chuyện hài',
      'Fan cứng CLB Cầu lông UED',
    ],
    interests: ['Cầu lông', 'Sách cũ', 'Phượt Hải Vân', 'Cà phê sữa đá', 'Cờ vua'],
    zodiac: 'Sư Tử',
    height: '1m75',
    goal: 'Tìm người yêu',
    promptQ: 'Nếu trúng số hôm nay bạn sẽ làm gì?',
    promptA: 'Bao cả nhóm bạn Huế - Đà Nẵng đi cắm trại ở Lăng Cô!',
    likesYou: false,
    compatibility: 85,
  },
];

const SEED_EVENTS = [
  {
    id: 'e1',
    title: 'Chuyến tàu Kết nối Huế ↔ Đà Nẵng',
    date: 'Thứ 7, 16:00',
    location: 'Ga Huế → Ga Đà Nẵng (Qua đèo Hải Vân)',
    host: 'CLB Sinh viên HUE × UD',
    attendees: 42,
    tag: 'Giao lưu liên trường',
  },
  {
    id: 'e2',
    title: 'Acoustic Night: Sông Hương & Sông Hàn',
    date: 'Chủ nhật, 19:30',
    location: 'Công viên Cầu Rồng, Đà Nẵng',
    host: 'CLB Guitar DUT × HUFLIS',
    attendees: 68,
    tag: 'Âm nhạc & Hẹn hò',
  },
  {
    id: 'e3',
    title: 'Cà phê Muối & Boardgame Cuối tuần',
    date: 'Thứ 7, 09:00',
    location: 'Đường Lê Lợi, TP. Huế',
    host: 'HUSC × DUE Meetup',
    attendees: 29,
    tag: 'Boardgame',
  },
];

function loadOtpStore() {
  try {
    return JSON.parse(localStorage.getItem(OTP_STORAGE_KEY) || '{}');
  } catch (_) {
    return {};
  }
}

function saveOtpStore(map) {
  localStorage.setItem(OTP_STORAGE_KEY, JSON.stringify(map));
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  const initial = { user: null, swipes: {}, matches: [], messages: {}, joined_events: [] };
  saveStore(initial);
  return initial;
}

function saveStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function detectUniversity(email) {
  const domain = email.split('@')[1].toLowerCase();
  if (UNIVERSITY_DOMAIN_MAP[domain]) return UNIVERSITY_DOMAIN_MAP[domain];
  if (/(hue|husc|huflis|hce|hul|huaf)/.test(domain)) {
    return ['Đại học Huế', `Thành viên ĐH Huế (${domain})`];
  }
  if (/(udn|danang|dut|due|vku)/.test(domain)) {
    return ['Đại học Đà Nẵng', `Thành viên ĐH Đà Nẵng (${domain})`];
  }
  return ['Trường Đại học (.edu)', `Xác thực qua ${domain}`];
}

function nowHHMM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export async function localApi(url, options = {}) {
  const body = options.body ? JSON.parse(options.body) : {};
  const store = loadStore();

  if (url === '/api/state') {
    let emailjsCfg = null;
    try {
      emailjsCfg = JSON.parse(localStorage.getItem(EMAILJS_KEY) || 'null');
    } catch (_) {}
    return {
      user: store.user,
      profiles: SEED_PROFILES,
      swipes: store.swipes,
      matches: store.matches,
      messages: store.messages,
      events: SEED_EVENTS,
      joinedEvents: store.joined_events,
      smtpConfigured: Boolean(emailjsCfg?.serviceId && emailjsCfg?.templateId && emailjsCfg?.publicKey),
      smtpUser: emailjsCfg?.senderEmail || null,
      googleClientId: localStorage.getItem(GOOGLE_CFG_KEY) || '',
    };
  }

  if (url === '/api/auth/google-config') {
    const clientId = (body.clientId || '').trim();
    if (!clientId || !clientId.endsWith('.apps.googleusercontent.com')) {
      throw new Error('Google Client ID không hợp lệ (thường có đuôi .apps.googleusercontent.com).');
    }
    localStorage.setItem(GOOGLE_CFG_KEY, clientId);
    return { ok: true, googleClientId: clientId, message: 'Đã lưu Google Client ID!' };
  }

  if (url === '/api/auth/google-login') {
    const credential = (body.credential || '').trim();
    if (!credential) throw new Error('Thiếu Google ID Token.');
    const info = decodeJwtPayload(credential);
    const email = (info.email || '').trim().toLowerCase();
    if (!info.email_verified) throw new Error('Tài khoản Google chưa xác minh email.');
    if (!isAllowedHueUdEdu(email)) {
      throw new Error(`Chỉ chấp nhận tài khoản Google có email đuôi .edu / .edu.vn thuộc Đại học Huế hoặc Đại học Đà Nẵng (vd: @husc.edu.vn, @dut.udn.edu.vn). Email ${email} bị từ chối!`);
    }
    const [university, college] = detectUniversity(email);
    const gPic = info.picture || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=700&q=80';
    const user = {
      id: email,
      name: (info.name || email.split('@')[0]).trim(),
      age: 20,
      university,
      college,
      major: `Sinh viên ${college}`,
      year: 'Năm 3',
      gpa: '3.60 / 4.0',
      verifiedEmail: email,
      authProvider: 'google',
      avatar: gPic,
      photos: [gPic],
      bio: `Sinh viên ${university} đã xác thực qua Google .edu!`,
      highlights: [
        `✓ Đăng nhập Google (${email.split('@')[1]})`,
        `Trường: ${college}`,
        'Sẵn sàng kết nối HUE ↔ UD',
      ],
      interests: ['Cà phê muối', 'Âm nhạc', 'Đèo Hải Vân', 'Lập trình'],
      zodiac: 'Thiên Bình',
      height: '1m70',
      goal: 'Hẹn hò & Kết bạn',
    };
    store.user = user;
    saveStore(store);
    return { ok: true, user };
  }

  if (url === '/api/auth/emailjs-config') {
    const { serviceId, templateId, publicKey, senderEmail } = body;
    if (!serviceId || !templateId || !publicKey) {
      throw new Error('Vui lòng nhập đủ Service ID, Template ID và Public Key của EmailJS.');
    }
    localStorage.setItem(
      EMAILJS_KEY,
      JSON.stringify({ serviceId, templateId, publicKey, senderEmail: senderEmail || 'EmailJS' })
    );
    return { ok: true, smtpUser: senderEmail || 'EmailJS', message: 'Đã lưu cấu hình EmailJS tự động!' };
  }

  if (url === '/api/auth/send-otp') {
    const email = (body.email || '').trim().toLowerCase();
    if (!isAllowedHueUdEdu(email)) {
      throw new Error('Email bắt buộc phải có đuôi trường học thuộc Đại học Huế hoặc Đại học Đà Nẵng (.edu / .edu.vn), ví dụ: sv@dut.udn.edu.vn hoặc sv@husc.edu.vn');
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const otpMap = loadOtpStore();
    otpMap[email] = { code, expiresAt: Date.now() + 900000 };
    saveOtpStore(otpMap);
    const [university, college] = detectUniversity(email);

    let emailjsCfg = null;
    try {
      emailjsCfg = JSON.parse(localStorage.getItem(EMAILJS_KEY) || 'null');
    } catch (_) {}

    if (emailjsCfg?.serviceId && emailjsCfg?.templateId && emailjsCfg?.publicKey) {
      const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: emailjsCfg.serviceId,
          template_id: emailjsCfg.templateId,
          user_id: emailjsCfg.publicKey,
          template_params: {
            to_email: email,
            email: email,
            user_email: email,
            otp_code: code,
            code: code,
            passcode: code,
            university,
            college,
            message: `Mã xác thực OTP Hải Vân Match của bạn là: ${code}`,
          },
        }),
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`EmailJS gửi thất bại: ${errText}`);
      }
      return {
        ok: true,
        email,
        university,
        college,
        emailSent: true,
        senderEmail: emailjsCfg.senderEmail || 'EmailJS',
        message: `Đã gửi mã xác thực OTP tự động đến ${email}`,
      };
    }

    return { ok: true, email, university, college, emailSent: false, demoOtp: code };
  }

  if (url === '/api/auth/verify-otp') {
    const email = (body.email || '').trim().toLowerCase();
    const otp = String(body.otp || '').replace(/\D+/g, '');
    const otpMap = loadOtpStore();
    const rec = otpMap[email];
    if (!rec || Date.now() > rec.expiresAt) throw new Error('Mã OTP đã hết hạn. Vui lòng bấm Gửi lại mã mới.');
    if (rec.code !== otp) throw new Error('Mã OTP không chính xác. Vui lòng kiểm tra lại 6 chữ số trong email.');
    const [university, college] = detectUniversity(email);
    const major = (body.major || '').trim() || 'Công nghệ Thông tin';
    const user = {
      id: 'me',
      name: (body.name || '').trim() || email.split('@')[0],
      age: parseInt(body.age, 10) || 20,
      university,
      college,
      major,
      year: (body.year || 'Năm 3').trim(),
      gpa: '3.60 / 4.0',
      verifiedEmail: email,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=700&q=80',
      photos: [
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=700&q=80',
        'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=700&q=80',
        'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=700&q=80',
      ],
      bio: `Sinh viên ${university} đang tìm kiếm những kết nối thú vị giữa Huế và Đà Nẵng!`,
      highlights: [
        `Đã xác thực email ${email.split('@')[1]}`,
        `Chuyên ngành: ${major}`,
        'Sẵn sàng kết nối HUE ↔ UD',
      ],
      interests: ['Cà phê', 'Âm nhạc', 'Đèo Hải Vân', 'Công nghệ'],
      zodiac: 'Thiên Bình',
      height: '1m70',
      goal: 'Hẹn hò & Kết bạn',
    };
    store.user = user;
    saveStore(store);
    delete otpMap[email];
    saveOtpStore(otpMap);
    return { ok: true, user };
  }

  if (url === '/api/auth/admin-login') {
    store.user = {
      id: 'me',
      isAdmin: true,
      name: 'Admin Test (HUE × UD)',
      age: 22,
      university: 'Đại học Huế',
      college: 'ĐH Khoa học - ĐH Huế (Admin)',
      major: 'Quản trị Hệ thống & CNTT',
      year: 'Admin Test',
      gpa: '4.00 / 4.0',
      verifiedEmail: 'admin@hueuni.edu.vn',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=700&q=80',
      photos: [
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=700&q=80',
        'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=700&q=80',
        'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=700&q=80',
      ],
      bio: 'Tài khoản Admin Test dùng để kiểm thử toàn bộ tính năng ghép đôi, bản đồ 3D Huế - Đà Nẵng, nhắn tin và sự kiện.',
      highlights: [
        '🛡️ Quyền Admin Test • Đã xác thực .edu.vn',
        'Truy cập đầy đủ HUE × UD',
        'Hồ sơ mẫu để kiểm thử nhanh',
      ],
      interests: ['Admin Test', 'Cà phê muối', 'Đèo Hải Vân', 'Công nghệ'],
      zodiac: 'Thiên Bình',
      height: '1m75',
      goal: 'Kiểm thử hệ thống',
    };
    saveStore(store);
    return { ok: true, user: store.user };
  }

  if (url === '/api/auth/logout') {
    store.user = null;
    saveStore(store);
    return { ok: true };
  }

  if (url === '/api/profile/me') {
    if (!store.user) throw new Error('Chưa đăng nhập');
    Object.assign(store.user, body);
    saveStore(store);
    return { ok: true, user: store.user };
  }

  if (url === '/api/swipe') {
    const { profileId, action } = body;
    store.swipes[profileId] = action;
    let matched = false;
    const profile = SEED_PROFILES.find((p) => p.id === profileId);
    if ((action === 'like' || action === 'super') && profile?.likesYou) {
      if (!store.matches.includes(profileId)) store.matches.push(profileId);
      matched = true;
      if (!store.messages[profileId]) {
        store.messages[profileId] = [
          {
            sender: profileId,
            text: `Chào bạn! Mình là ${profile.name} bên ${profile.college} (${profile.major}). Rất vui được match với bạn! ✨`,
            time: nowHHMM(),
          },
        ];
      }
    }
    saveStore(store);
    return { ok: true, matched, matches: store.matches, swipes: store.swipes };
  }

  if (url === '/api/swipe/reset') {
    store.swipes = {};
    saveStore(store);
    return { ok: true };
  }

  if (url === '/api/message') {
    const { profileId, text } = body;
    const msgs = (store.messages[profileId] = store.messages[profileId] || []);
    msgs.push({ sender: 'me', text: text.trim(), time: nowHHMM() });
    const profile = SEED_PROFILES.find((p) => p.id === profileId);
    const myCount = msgs.filter((m) => m.sender === 'me').length;
    if (profile && myCount <= 2) {
      const replies = [
        `Nghe hay quá! Bên ${profile.university} tuần này cũng đang mát trời lắm 🥰`,
        `Hôm nào rảnh tụi mình hẹn cà phê nhé, mình rành mấy quán chill ở ${profile.university.includes('Huế') ? 'Huế' : 'Đà Nẵng'} lắm!`,
      ];
      msgs.push({ sender: profileId, text: replies[myCount - 1], time: nowHHMM() });
    }
    saveStore(store);
    return { ok: true, messages: msgs };
  }

  if (url === '/api/events/toggle') {
    const { eventId } = body;
    const idx = store.joined_events.indexOf(eventId);
    if (idx >= 0) store.joined_events.splice(idx, 1);
    else store.joined_events.push(eventId);
    saveStore(store);
    return { ok: true, joinedEvents: store.joined_events };
  }

  throw new Error('Endpoint not found');
}

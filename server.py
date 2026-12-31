"""
HUE x UD Match — Backend Server
Serves the static web application and provides REST APIs for:
- Strict .edu / .edu.vn university email OTP verification
- Student profiles (Đại học Huế & Đại học Đà Nẵng)
- Swipe / Match / Super-like logic
- Real-time-like messaging & icebreakers
- Campus events & meetups
"""

import json
import os
import random
import re
import secrets
import smtplib
import time
import urllib.parse
import urllib.request
from email.message import EmailMessage
from http.cookies import SimpleCookie
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

PORT = int(os.environ.get("PORT", "8080"))
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, "data_store.json")
SMTP_CONFIG_FILE = os.path.join(BASE_DIR, "smtp_config.json")
GOOGLE_CONFIG_FILE = os.path.join(BASE_DIR, "google_config.json")

# Supported university domains (strictly .edu / .edu.vn or official UDN/HUE subdomains)
EDU_EMAIL_REGEX = re.compile(
    r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(edu|edu\.vn)$", re.IGNORECASE
)

UNIVERSITY_DOMAIN_MAP = {
    "hueuni.edu.vn": ("Đại học Huế", "ĐH Huế (Cơ sở chính)"),
    "husc.edu.vn": ("Đại học Huế", "ĐH Khoa học - ĐH Huế"),
    "huemed-univ.edu.vn": ("Đại học Huế", "ĐH Y Dược - ĐH Huế"),
    "hce.edu.vn": ("Đại học Huế", "ĐH Kinh tế - ĐH Huế"),
    "huflis.edu.vn": ("Đại học Huế", "ĐH Ngoại ngữ - ĐH Huế"),
    "dhsphue.edu.vn": ("Đại học Huế", "ĐH Sư phạm - ĐH Huế"),
    "hul.edu.vn": ("Đại học Huế", "ĐH Luật - ĐH Huế"),
    "huaf.edu.vn": ("Đại học Huế", "ĐH Nông Lâm - ĐH Huế"),
    "udn.edu.vn": ("Đại học Đà Nẵng", "ĐH Đà Nẵng (Cơ sở chính)"),
    "dut.udn.edu.vn": ("Đại học Đà Nẵng", "ĐH Bách khoa - ĐHĐN"),
    "due.udn.edu.vn": ("Đại học Đà Nẵng", "ĐH Kinh tế - ĐHĐN"),
    "ued.udn.edu.vn": ("Đại học Đà Nẵng", "ĐH Sư phạm - ĐHĐN"),
    "ufl.udn.edu.vn": ("Đại học Đà Nẵng", "ĐH Ngoại ngữ - ĐHĐN"),
    "vku.udn.edu.vn": ("Đại học Đà Nẵng", "ĐH CNTT & TT Việt-Hàn (VKU)"),
    "ute.udn.edu.vn": ("Đại học Đà Nẵng", "ĐH Sư phạm Kỹ thuật - ĐHĐN"),
}

SEED_PROFILES = [
    {
        "id": "p1",
        "name": "Minh Anh",
        "age": 20,
        "gender": "Nữ",
        "university": "Đại học Huế",
        "college": "ĐH Ngoại ngữ - ĐH Huế",
        "collegeId": "huflis",
        "major": "Ngôn ngữ Anh",
        "year": "Năm 3 (K20)",
        "gpa": "3.78 / 4.0",
        "verifiedEmail": "minhanh.k20@huflis.edu.vn",
        "avatar": "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=700&q=80",
        "photos": [
            "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=700&q=80",
            "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=700&q=80"
        ],
        "bio": "Thích uống cà phê muối bên bờ sông Hương vào chiều mưa. Cuối tuần hay bắt tàu hỏa qua đèo Hải Vân vào Đà Nẵng săn hoàng hôn Mỹ Khê.",
        "highlights": [
            "Chủ nhiệm CLB Tiếng Anh HUFLIS",
            "IELTS 8.0 • Yêu thích du lịch bụi",
            "Tìm bạn đi cà phê & chạy bộ"
        ],
        "interests": ["Cà phê muối", "Nhiếp ảnh", "Chạy bộ", "Du lịch đèo Hải Vân", "Indie Music"],
        "zodiac": "Thiên Bình",
        "height": "1m63",
        "goal": "Hẹn hò nghiêm túc",
        "promptQ": "Địa điểm hẹn hò lý tưởng ở Huế/Đà Nẵng?",
        "promptA": "Ngồi ngắm hoàng hôn ở Đồi Thiên An hoặc đi dạo Cầu Rồng tối thứ 7!",
        "likesYou": True,
        "online": True,
        "compatibility": 94
    },
    {
        "id": "p2",
        "name": "Gia Bảo",
        "age": 21,
        "gender": "Nam",
        "university": "Đại học Đà Nẵng",
        "college": "ĐH Bách khoa - ĐHĐN",
        "collegeId": "dut",
        "major": "Công nghệ Thông tin",
        "year": "Năm 4 (K22)",
        "gpa": "3.65 / 4.0",
        "verifiedEmail": "giabao.22it@dut.udn.edu.vn",
        "avatar": "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=700&q=80",
        "photos": [
            "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=700&q=80",
            "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=700&q=80"
        ],
        "bio": "Dân Bách Khoa Đà Nẵng nhưng hay ra Huế ăn bún bò gốc. Đam mê code, thích leo núi Sơn Trà sáng sớm và chơi guitar.",
        "highlights": [
            "Giải Nhì Hackathon ĐHĐN 2025",
            "Guitarist CLB Âm nhạc DUT",
            "Có xe máy, sẵn sàng chở đi đèo Hải Vân"
        ],
        "interests": ["Lập trình", "Guitar", "Leo núi Sơn Trà", "Bún bò Huế", "Cầu lông"],
        "zodiac": "Ma Kết",
        "height": "1m76",
        "goal": "Tìm người yêu",
        "promptQ": "Điều thú vị nhất ở trường mình?",
        "promptA": "Khu A Bách Khoa mát rượi và trà đá cổng sau ngon nhất Đà Nẵng!",
        "likesYou": True,
        "online": True,
        "compatibility": 91
    },
    {
        "id": "p3",
        "name": "Thảo Nhi",
        "age": 20,
        "gender": "Nữ",
        "university": "Đại học Đà Nẵng",
        "college": "ĐH Kinh tế - ĐHĐN",
        "collegeId": "due",
        "major": "Marketing Số",
        "year": "Năm 3 (48K)",
        "gpa": "3.82 / 4.0",
        "verifiedEmail": "thaonhi.48k@due.udn.edu.vn",
        "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=80",
        "photos": [
            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=80"
        ],
        "bio": "Sinh viên DUE năng động, mê thiết kế & chụp ảnh film. Muốn kết bạn với các bạn bên ĐH Huế để cuối tuần đi khám phá Đại Nội!",
        "highlights": [
            "Top 5 Sinh viên Tài năng DUE",
            "Freelance Content Creator",
            "Sưu tầm máy ảnh film"
        ],
        "interests": ["Chụp ảnh film", "Marketing", "Trà sữa", "Khám phá Đại Nội", "Podcast"],
        "zodiac": "Song Tử",
        "height": "1m60",
        "goal": "Hẹn hò & Kết bạn",
        "promptQ": "Món ăn không thể cưỡng lại?",
        "promptA": "Bánh ép Huế và mì Quảng ếch Đà Nẵng!",
        "likesYou": False,
        "online": True,
        "compatibility": 88
    },
    {
        "id": "p4",
        "name": "Hoàng Phúc",
        "age": 22,
        "gender": "Nam",
        "university": "Đại học Huế",
        "college": "ĐH Y Dược - ĐH Huế",
        "collegeId": "hump",
        "major": "Y khoa (Bác sĩ Đa khoa)",
        "year": "Năm 5 (Y5)",
        "gpa": "3.72 / 4.0",
        "verifiedEmail": "hoangphuc.y5@huemed-univ.edu.vn",
        "avatar": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=700&q=80",
        "photos": [
            "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=700&q=80"
        ],
        "bio": "Lịch trực bệnh viện hơi bận nhưng luôn dành tối thứ 7 để nghe nhạc Trịnh hoặc chạy xe vào Đà Nẵng đổi gió.",
        "highlights": [
            "Đội trưởng Đội Tình nguyện Y Dược Huế",
            "Biết đo huyết áp & pha cà phê pour-over",
            "Thích chạy bộ dọc sông Hương"
        ],
        "interests": ["Nhạc Trịnh", "Pour-over Coffee", "Chạy bộ", "Đọc sách", "Bóng rổ"],
        "zodiac": "Xử Nữ",
        "height": "1m78",
        "goal": "Hẹn hò nghiêm túc",
        "promptQ": "Kỹ năng đặc biệt của bạn?",
        "promptA": "Giữ bình tĩnh trong mọi deadline và nấu ăn khá ngon.",
        "likesYou": True,
        "online": False,
        "compatibility": 89
    },
    {
        "id": "p5",
        "name": "Khánh Linh",
        "age": 19,
        "gender": "Nữ",
        "university": "Đại học Đà Nẵng",
        "college": "ĐH CNTT & TT Việt-Hàn (VKU)",
        "collegeId": "vku",
        "major": "Thiết kế Mỹ thuật số",
        "year": "Năm 2 (24AD)",
        "gpa": "3.70 / 4.0",
        "verifiedEmail": "khanhlinh.24ad@vku.udn.edu.vn",
        "avatar": "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=700&q=80",
        "photos": [
            "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=700&q=80"
        ],
        "bio": "Học ở khu đô thị ĐH Đà Nẵng, thích vẽ 3D, UI/UX và đi acoustic tối cuối tuần. Tìm bạn cùng tần số thích nghệ thuật.",
        "highlights": [
            "Thiết kế UI/UX & 3D Blender",
            "Thành viên CLB Vẽ VKU",
            "Mê trà đào cam sả"
        ],
        "interests": ["UI/UX Design", "3D Art", "Acoustic", "Mèo", "Anime"],
        "zodiac": "Bảo Bình",
        "height": "1m62",
        "goal": "Tìm bạn đồng hành",
        "promptQ": "Cuối tuần bạn thường làm gì?",
        "promptA": "Ngồi quán cà phê yên tĩnh ở Hải Châu vẽ vời hoặc đi tàu ra Huế chơi.",
        "likesYou": True,
        "online": True,
        "compatibility": 92
    },
    {
        "id": "p6",
        "name": "Tuấn Kiệt",
        "age": 21,
        "gender": "Nam",
        "university": "Đại học Huế",
        "college": "ĐH Khoa học - ĐH Huế",
        "collegeId": "husc",
        "major": "Khoa học Máy tính",
        "year": "Năm 3 (K46)",
        "gpa": "3.60 / 4.0",
        "verifiedEmail": "tuankiet.k46@husc.edu.vn",
        "avatar": "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=700&q=80",
        "photos": [
            "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=700&q=80"
        ],
        "bio": "Sinh viên HUSC chính hiệu, thích thiên văn học và đạp xe qua cầu Trường Tiền. Hay sang Đà Nẵng tham gia các buổi tech meetup.",
        "highlights": [
            "Thành viên CLB Thiên văn Huế",
            "Thích đạp xe & Boardgame",
            "Luôn sẵn sàng làm hướng dẫn viên Huế"
        ],
        "interests": ["Thiên văn", "Boardgame", "Đạp xe", "AI & Robotics", "Cà phê"],
        "zodiac": "Nhân Mã",
        "height": "1m74",
        "goal": "Hẹn hò & Kết bạn",
        "promptQ": "Một điều bạn muốn làm trong năm nay?",
        "promptA": "Cùng ai đó ngắm bình minh trên đỉnh Bạch Mã và tối về ăn chè Huế.",
        "likesYou": False,
        "online": True,
        "compatibility": 86
    },
    {
        "id": "p7",
        "name": "Ngọc Hân",
        "age": 20,
        "gender": "Nữ",
        "university": "Đại học Huế",
        "college": "ĐH Kinh tế - ĐH Huế",
        "collegeId": "hce",
        "major": "Quản trị Kinh doanh",
        "year": "Năm 3 (K56)",
        "gpa": "3.75 / 4.0",
        "verifiedEmail": "ngochan.k56@hce.edu.vn",
        "avatar": "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=700&q=80",
        "photos": [
            "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=700&q=80"
        ],
        "bio": "Yêu sự nhẹ nhàng của Huế nhưng cũng mê sự sôi động của Đà Nẵng. Thích nấu ăn, làm bánh và nghe nhạc US-UK.",
        "highlights": [
            "Học bổng Khuyến khích học tập 4 kỳ",
            "Blogger ẩm thực Huế - Đà Nẵng",
            "Thích làm bánh tiramisu"
        ],
        "interests": ["Làm bánh", "Food Review", "US-UK", "Yoga", "Du lịch"],
        "zodiac": "Cự Giải",
        "height": "1m61",
        "goal": "Hẹn hò nghiêm túc",
        "promptQ": "Quán ruột của bạn là gì?",
        "promptA": "Tân Cafe ở Huế và Reply 1988 ở Đà Nẵng!",
        "likesYou": True,
        "online": True,
        "compatibility": 90
    },
    {
        "id": "p8",
        "name": "Đức Mạnh",
        "age": 21,
        "gender": "Nam",
        "university": "Đại học Đà Nẵng",
        "college": "ĐH Sư phạm - ĐHĐN",
        "collegeId": "ued",
        "major": "Sư phạm Toán học",
        "year": "Năm 3 (22ST)",
        "gpa": "3.85 / 4.0",
        "verifiedEmail": "ducmanh.22st@ued.udn.edu.vn",
        "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=700&q=80",
        "photos": [
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=700&q=80"
        ],
        "bio": "Thầy giáo tương lai nhưng không hề khô khan! Thích đi phượt đèo Hải Vân, chơi cầu lông và sưu tầm sách cũ.",
        "highlights": [
            "Sinh viên 5 tốt cấp ĐH Đà Nẵng",
            "Dạy kèm Toán & thích kể chuyện hài",
            "Fan cứng CLB Cầu lông UED"
        ],
        "interests": ["Cầu lông", "Sách cũ", "Phượt Hải Vân", "Cà phê sữa đá", "Cờ vua"],
        "zodiac": "Sư Tử",
        "height": "1m75",
        "goal": "Tìm người yêu",
        "promptQ": "Nếu trúng số hôm nay bạn sẽ làm gì?",
        "promptA": "Bao cả nhóm bạn Huế - Đà Nẵng đi cắm trại ở Lăng Cô!",
        "likesYou": False,
        "online": False,
        "compatibility": 85
    }
]

SEED_EVENTS = [
    {
        "id": "e1",
        "title": "Chuyến tàu Kết nối Huế ↔ Đà Nẵng",
        "date": "Thứ 7, 16:00",
        "location": "Ga Huế → Ga Đà Nẵng (Qua đèo Hải Vân)",
        "host": "CLB Sinh viên HUE × UD",
        "attendees": 42,
        "tag": "Giao lưu liên trường"
    },
    {
        "id": "e2",
        "title": "Acoustic Night: Sông Hương & Sông Hàn",
        "date": "Chủ nhật, 19:30",
        "location": "Công viên Cầu Rồng, Đà Nẵng",
        "host": "CLB Guitar DUT × HUFLIS",
        "attendees": 68,
        "tag": "Âm nhạc & Hẹn hò"
    },
    {
        "id": "e3",
        "title": "Cà phê Muối & Boardgame Cuối tuần",
        "date": "Thứ 7, 09:00",
        "location": "Đường Lê Lợi, TP. Huế",
        "host": "HUSC × DUE Meetup",
        "attendees": 29,
        "tag": "Boardgame"
    }
]

# In-memory OTP store: { email: { code, expires_at } }
OTP_STORE = {}


def load_smtp_config():
    env_user = os.environ.get("SMTP_USER", "").strip()
    env_pass = os.environ.get("SMTP_PASS", "").strip()
    if env_user and env_pass:
        return {
            "host": os.environ.get("SMTP_HOST", "smtp.gmail.com"),
            "port": int(os.environ.get("SMTP_PORT", "587")),
            "user": env_user,
            "password": env_pass,
        }
    if os.path.exists(SMTP_CONFIG_FILE):
        try:
            with open(SMTP_CONFIG_FILE, "r", encoding="utf-8") as f:
                cfg = json.load(f)
                if cfg.get("user") and cfg.get("password"):
                    return cfg
        except Exception:
            pass
    return None


def save_smtp_config(host, port, user, password):
    with open(SMTP_CONFIG_FILE, "w", encoding="utf-8") as f:
        json.dump(
            {
                "host": host or "smtp.gmail.com",
                "port": int(port or 587),
                "user": user.strip(),
                "password": password.strip(),
            },
            f,
            ensure_ascii=False,
            indent=2,
        )


def send_otp_email(to_email, code, university, college):
    cfg = load_smtp_config()
    if not cfg:
        return False, None

    msg = EmailMessage()
    msg["Subject"] = f"[Hải Vân Match] Mã xác thực sinh viên OTP: {code}"
    msg["From"] = f"Hải Vân Match <{cfg['user']}>"
    msg["To"] = to_email
    msg.set_content(
        f"Xin chào sinh viên {college} ({university}),\n\n"
        f"Mã xác thực OTP đăng nhập Hải Vân Match của bạn là: {code}\n"
        f"Mã có hiệu lực trong 5 phút.\n\n"
        f"Trân trọng,\nHải Vân Match (HUE × UD)"
    )
    msg.add_alternative(
        f"""
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;border-radius:16px;background:#0f172a;color:#f8fafc;">
          <h2 style="margin:0 0 8px;color:#fb7185;">🎓 Hải Vân Match (ĐH Huế × ĐH Đà Nẵng)</h2>
          <p style="color:#cbd5e1;font-size:14px;">Xin chào sinh viên <strong>{college}</strong>,</p>
          <p style="color:#cbd5e1;font-size:14px;">Mã xác thực OTP đăng nhập tài khoản <code>{to_email}</code> của bạn là:</p>
          <div style="margin:20px 0;padding:16px;text-align:center;font-size:32px;font-weight:800;letter-spacing:8px;background:#1e293b;border-radius:12px;color:#38bdf8;">
            {code}
          </div>
          <p style="color:#94a3b8;font-size:12px;">Mã có hiệu lực trong 5 phút. Vui lòng không chia sẻ mã này cho người khác.</p>
        </div>
        """,
        subtype="html",
    )

    port = int(cfg.get("port", 587))
    host = cfg.get("host", "smtp.gmail.com")
    if port == 465:
        with smtplib.SMTP_SSL(host, port, timeout=12) as server:
            server.login(cfg["user"], cfg["password"])
            server.send_message(msg)
    else:
        with smtplib.SMTP(host, port, timeout=12) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(cfg["user"], cfg["password"])
            server.send_message(msg)
    return True, cfg["user"]


def load_store():
    if os.path.exists(DATA_FILE):
        try:
            with open(DATA_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    default_store = {
        "accounts": {},
        "sessions": {},
        "otp_store": {}
    }
    save_store(default_store)
    return default_store


def get_or_create_account(store, email, default_user=None):
    accounts = store.setdefault("accounts", {})
    if email not in accounts:
        accounts[email] = {
            "user": default_user,
            "swipes": {},
            "matches": [],
            "messages": {},
            "joined_events": []
        }
    elif default_user is not None and not accounts[email].get("user"):
        accounts[email]["user"] = default_user
    return accounts[email]


def build_community_profiles(store, my_email):
    profiles = list(SEED_PROFILES)
    for email, acc in store.get("accounts", {}).items():
        if email == my_email or email == "admin@hueuni.edu.vn":
            continue
        u = acc.get("user")
        if not u:
            continue
        my_id = f"u_{abs(hash(email)) % 1000000}"
        # Check if this real user liked me
        liked_me = my_email and acc.get("swipes", {}).get(f"u_{abs(hash(my_email)) % 1000000}") in ("like", "super")
        profiles.insert(0, {
            "id": email,
            "name": u.get("name", "Sinh viên"),
            "age": u.get("age", 20),
            "gender": u.get("gender", "Sinh viên"),
            "university": u.get("university", "Đại học Huế"),
            "college": u.get("college", "Thành viên .edu"),
            "collegeId": "",
            "major": u.get("major", "Sinh viên"),
            "year": u.get("year", "Năm 3"),
            "gpa": u.get("gpa", "3.60 / 4.0"),
            "verifiedEmail": email,
            "avatar": u.get("avatar", SEED_PROFILES[0]["avatar"]),
            "photos": u.get("photos", []),
            "bio": u.get("bio", ""),
            "highlights": u.get("highlights", []),
            "interests": u.get("interests", []),
            "zodiac": u.get("zodiac", "Thiên Bình"),
            "height": u.get("height", "1m70"),
            "goal": u.get("goal", "Hẹn hò & Kết bạn"),
            "promptQ": "Thành viên đã xác thực .edu",
            "promptA": f"Kết nối cùng {u.get('name', 'mình')} qua Hải Vân Match nhé!",
            "likesYou": bool(liked_me),
            "online": True,
            "compatibility": 93,
            "isRealUser": True,
        })
    return profiles


def save_store(store):
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(store, f, ensure_ascii=False, indent=2)


def is_allowed_hue_ud_edu(email: str) -> bool:
    if not EDU_EMAIL_REGEX.match(email):
        return False
    domain = email.split("@", 1)[1].lower()
    if domain in UNIVERSITY_DOMAIN_MAP:
        return True
    hue_roots = ("hueuni.edu.vn", "husc.edu.vn", "huemed-univ.edu.vn", "hce.edu.vn", "huflis.edu.vn", "dhsphue.edu.vn", "hul.edu.vn", "huaf.edu.vn")
    ud_roots = ("udn.edu.vn", "vnuk.edu.vn")
    return any(domain == r or domain.endswith("." + r) for r in (*hue_roots, *ud_roots))


def load_google_client_id():
    env_id = os.environ.get("GOOGLE_CLIENT_ID", "").strip()
    if env_id:
        return env_id
    if os.path.exists(GOOGLE_CONFIG_FILE):
        try:
            with open(GOOGLE_CONFIG_FILE, "r", encoding="utf-8") as f:
                return (json.load(f).get("clientId") or "").strip()
        except Exception:
            pass
    return ""


def save_google_client_id(client_id: str):
    with open(GOOGLE_CONFIG_FILE, "w", encoding="utf-8") as f:
        json.dump({"clientId": client_id.strip()}, f, ensure_ascii=False, indent=2)


def detect_university(email: str):
    domain = email.split("@", 1)[1].lower()
    if domain in UNIVERSITY_DOMAIN_MAP:
        return UNIVERSITY_DOMAIN_MAP[domain]
    if "hue" in domain or "husc" in domain or "huflis" in domain or "hce" in domain or "hul" in domain or "huaf" in domain:
        return ("Đại học Huế", f"Thành viên ĐH Huế ({domain})")
    if "udn" in domain or "danang" in domain or "dut" in domain or "due" in domain or "vku" in domain:
        return ("Đại học Đà Nẵng", f"Thành viên ĐH Đà Nẵng ({domain})")
    return ("Trường Đại học (.edu)", f"Xác thực qua {domain}")


class AppHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def _get_session_email(self, store):
        cookie_header = self.headers.get("Cookie", "")
        if not cookie_header:
            return None
        c = SimpleCookie()
        c.load(cookie_header)
        morsel = c.get("haivan_sid")
        if not morsel:
            return None
        return store.get("sessions", {}).get(morsel.value)

    def _send_json(self, data, status=200, set_cookie=None):
        payload = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "no-store")
        if set_cookie:
            self.send_header("Set-Cookie", set_cookie)
        self.end_headers()
        self.wfile.write(payload)

    def _read_json(self):
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length) if length > 0 else b"{}"
        return json.loads(raw.decode("utf-8"))

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/state":
            store = load_store()
            smtp_cfg = load_smtp_config()
            email = self._get_session_email(store)
            acc = store.get("accounts", {}).get(email) if email else None
            self._send_json({
                "user": acc["user"] if acc else None,
                "profiles": build_community_profiles(store, email),
                "swipes": acc["swipes"] if acc else {},
                "matches": acc["matches"] if acc else [],
                "messages": acc["messages"] if acc else {},
                "events": SEED_EVENTS,
                "joinedEvents": acc["joined_events"] if acc else [],
                "smtpConfigured": bool(smtp_cfg),
                "smtpUser": smtp_cfg["user"] if smtp_cfg else None,
                "googleClientId": load_google_client_id(),
            })
            return

        if path == "/":
            self.path = "/index.html"
        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path

        try:
            body = self._read_json()
        except Exception:
            self._send_json({"error": "Invalid JSON body"}, 400)
            return

        if path == "/api/auth/google-config":
            client_id = (body.get("clientId") or "").strip()
            if not client_id or not client_id.endswith(".apps.googleusercontent.com"):
                self._send_json({"ok": False, "error": "Google Client ID không hợp lệ (thường có đuôi .apps.googleusercontent.com)."}, 400)
                return
            save_google_client_id(client_id)
            self._send_json({"ok": True, "googleClientId": client_id, "message": "Đã lưu Google Client ID!"})
            return

        if path == "/api/auth/google-login":
            credential = (body.get("credential") or "").strip()
            if not credential:
                self._send_json({"ok": False, "error": "Thiếu Google ID Token."}, 400)
                return
            try:
                url = "https://oauth2.googleapis.com/tokeninfo?" + urllib.parse.urlencode({"id_token": credential})
                with urllib.request.urlopen(url, timeout=8) as resp:
                    info = json.loads(resp.read().decode("utf-8"))
            except Exception as e:
                self._send_json({"ok": False, "error": f"Không xác minh được Google Token: {e}"}, 401)
                return

            email = (info.get("email") or "").strip().lower()
            if not info.get("email_verified") in (True, "true"):
                self._send_json({"ok": False, "error": "Tài khoản Google chưa xác minh email."}, 403)
                return

            expected_cid = load_google_client_id()
            if expected_cid and info.get("aud") != expected_cid:
                self._send_json({"ok": False, "error": "Google Token không khớp Client ID của ứng dụng."}, 403)
                return

            if not is_allowed_hue_ud_edu(email):
                self._send_json({
                    "ok": False,
                    "error": f"Chỉ chấp nhận tài khoản Google có email đuôi .edu / .edu.vn thuộc Đại học Huế hoặc Đại học Đà Nẵng (vd: @husc.edu.vn, @dut.udn.edu.vn). Email {email} bị từ chối!"
                }, 403)
                return

            uni, college = detect_university(email)
            store = load_store()
            existing_acc = store.get("accounts", {}).get(email)
            if existing_acc and existing_acc.get("user"):
                user_profile = existing_acc["user"]
            else:
                g_name = (info.get("name") or email.split("@")[0]).strip()
                g_pic = info.get("picture") or "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=700&q=80"
                user_profile = {
                    "id": email,
                    "name": g_name,
                    "age": 20,
                    "university": uni,
                    "college": college,
                    "major": "Sinh viên " + college,
                    "year": "Năm 3",
                    "gpa": "3.60 / 4.0",
                    "verifiedEmail": email,
                    "authProvider": "google",
                    "avatar": g_pic,
                    "photos": [g_pic],
                    "bio": f"Sinh viên {uni} đã xác thực qua Google .edu!",
                    "highlights": [
                        f"✓ Đăng nhập Google ({email.split('@')[1]})",
                        f"Trường: {college}",
                        "Sẵn sàng kết nối HUE ↔ UD"
                    ],
                    "interests": ["Cà phê muối", "Âm nhạc", "Đèo Hải Vân", "Lập trình"],
                    "zodiac": "Thiên Bình",
                    "height": "1m70",
                    "goal": "Hẹn hò & Kết bạn"
                }

            get_or_create_account(store, email, user_profile)
            sid = secrets.token_urlsafe(24)
            store.setdefault("sessions", {})[sid] = email
            save_store(store)
            self._send_json(
                {"ok": True, "user": user_profile},
                set_cookie=f"haivan_sid={sid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000",
            )
            return

        if path == "/api/auth/smtp-config":
            host = (body.get("host") or "smtp.gmail.com").strip()
            port = int(body.get("port") or 587)
            user = (body.get("user") or "").strip()
            password = (body.get("password") or "").strip()
            if not user or not password:
                self._send_json({"ok": False, "error": "Vui lòng nhập đầy đủ Email gửi và Mật khẩu ứng dụng (App Password)."}, 400)
                return
            try:
                if port == 465:
                    with smtplib.SMTP_SSL(host, port, timeout=10) as s:
                        s.login(user, password)
                else:
                    with smtplib.SMTP(host, port, timeout=10) as s:
                        s.ehlo()
                        s.starttls()
                        s.ehlo()
                        s.login(user, password)
                save_smtp_config(host, port, user, password)
                self._send_json({"ok": True, "smtpUser": user, "message": f"Đã kết nối SMTP thành công ({user})!"})
            except Exception as e:
                self._send_json({"ok": False, "error": f"Không đăng nhập được SMTP: {e}"}, 400)
            return

        if path == "/api/auth/send-otp":
            email = (body.get("email") or "").strip().lower()
            if not is_allowed_hue_ud_edu(email):
                self._send_json({
                    "ok": False,
                    "error": "Email bắt buộc phải có đuôi trường học thuộc Đại học Huế hoặc Đại học Đà Nẵng (.edu / .edu.vn), ví dụ: sv@dut.udn.edu.vn hoặc sv@husc.edu.vn"
                }, 400)
                return

            code = f"{random.randint(100000, 999999)}"
            store = load_store()
            otp_map = store.setdefault("otp_store", {})
            otp_map[email] = {
                "code": code,
                "expires_at": time.time() + 900
            }
            save_store(store)
            uni, college = detect_university(email)
            try:
                sent, sender_email = send_otp_email(email, code, uni, college)
            except Exception as e:
                self._send_json({"ok": False, "error": f"Lỗi gửi email tự động: {e}"}, 500)
                return

            resp = {
                "ok": True,
                "email": email,
                "university": uni,
                "college": college,
                "emailSent": sent,
                "senderEmail": sender_email,
                "message": (
                    f"Đã gửi mã xác thực OTP tự động từ {sender_email} đến {email}"
                    if sent
                    else f"Chưa cấu hình SMTP — đang dùng mã OTP Demo cho {email}"
                )
            }
            if not sent:
                resp["demoOtp"] = code
            self._send_json(resp)
            return

        if path == "/api/auth/verify-otp":
            email = (body.get("email") or "").strip().lower()
            otp = re.sub(r"\D+", "", body.get("otp") or "")
            name = (body.get("name") or "").strip()
            major = (body.get("major") or "").strip()
            year = (body.get("year") or "Năm 3").strip()

            if not is_allowed_hue_ud_edu(email):
                self._send_json({"ok": False, "error": "Chỉ chấp nhận email đuôi .edu / .edu.vn của ĐH Huế hoặc ĐH Đà Nẵng."}, 400)
                return

            store = load_store()
            otp_map = store.setdefault("otp_store", {})
            record = otp_map.get(email) or OTP_STORE.get(email)
            if not record or time.time() > record["expires_at"]:
                self._send_json({"ok": False, "error": "Mã OTP đã hết hạn. Vui lòng bấm Gửi lại mã mới."}, 400)
                return
            if record["code"] != otp:
                self._send_json({"ok": False, "error": "Mã OTP không chính xác. Vui lòng kiểm tra lại 6 chữ số trong email."}, 400)
                return

            uni, college = detect_university(email)
            existing_acc = store.get("accounts", {}).get(email)
            if existing_acc and existing_acc.get("user"):
                user_profile = existing_acc["user"]
            else:
                user_profile = {
                    "id": email,
                    "name": name or email.split("@")[0].replace(".", " ").title(),
                    "age": int(body.get("age") or 20),
                    "university": body.get("university") or uni,
                    "college": body.get("college") or college,
                    "major": major or "Công nghệ Thông tin",
                    "year": year,
                    "gpa": body.get("gpa") or "3.60 / 4.0",
                    "verifiedEmail": email,
                    "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=700&q=80",
                    "photos": [
                        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=700&q=80",
                        "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=700&q=80",
                        "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=700&q=80"
                    ],
                    "bio": body.get("bio") or f"Sinh viên {uni} đang tìm kiếm những kết nối thú vị giữa Huế và Đà Nẵng!",
                    "highlights": [
                        f"Đã xác thực email {email.split('@')[1]}",
                        f"Chuyên ngành: {major or 'Công nghệ Thông tin'}",
                        "Sẵn sàng kết nối HUE ↔ UD"
                    ],
                    "interests": ["Cà phê muối", "Âm nhạc", "Đèo Hải Vân", "Lập trình"],
                    "zodiac": "Thiên Bình",
                    "height": "1m70",
                    "goal": "Hẹn hò & Kết bạn"
                }

            get_or_create_account(store, email, user_profile)
            sid = secrets.token_urlsafe(24)
            store.setdefault("sessions", {})[sid] = email
            otp_map.pop(email, None)
            OTP_STORE.pop(email, None)
            save_store(store)
            self._send_json(
                {"ok": True, "user": user_profile},
                set_cookie=f"haivan_sid={sid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000",
            )
            return

        if path == "/api/auth/logout":
            store = load_store()
            cookie_header = self.headers.get("Cookie", "")
            if cookie_header:
                c = SimpleCookie()
                c.load(cookie_header)
                if "haivan_sid" in c:
                    store.get("sessions", {}).pop(c["haivan_sid"].value, None)
                    save_store(store)
            self._send_json({"ok": True}, set_cookie="haivan_sid=; Path=/; Max-Age=0")
            return

        if path == "/api/auth/admin-login":
            store = load_store()
            admin_email = "admin@hueuni.edu.vn"
            admin_user = {
                "id": admin_email,
                "isAdmin": True,
                "name": "Admin Test (HUE × UD)",
                "age": 22,
                "university": "Đại học Huế",
                "college": "ĐH Khoa học - ĐH Huế (Admin)",
                "major": "Quản trị Hệ thống & CNTT",
                "year": "Admin Test",
                "gpa": "4.00 / 4.0",
                "verifiedEmail": admin_email,
                "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=700&q=80",
                "photos": [
                    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=700&q=80",
                    "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=700&q=80",
                    "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=700&q=80"
                ],
                "bio": "Tài khoản Admin Test dùng để kiểm thử toàn bộ tính năng ghép đôi, bản đồ 3D Huế - Đà Nẵng, nhắn tin và sự kiện.",
                "highlights": [
                    "🛡️ Quyền Admin Test • Đã xác thực .edu.vn",
                    "Truy cập đầy đủ HUE × UD",
                    "Hồ sơ mẫu để kiểm thử nhanh"
                ],
                "interests": ["Cà phê muối", "Đèo Hải Vân", "Lập trình", "Guitar"],
                "zodiac": "Thiên Bình",
                "height": "1m75",
                "goal": "Kiểm thử hệ thống"
            }
            acc = get_or_create_account(store, admin_email, admin_user)
            sid = secrets.token_urlsafe(24)
            store.setdefault("sessions", {})[sid] = admin_email
            save_store(store)
            self._send_json(
                {"ok": True, "user": acc["user"]},
                set_cookie=f"haivan_sid={sid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000",
            )
            return

        store = load_store()
        my_email = self._get_session_email(store)
        if not my_email or my_email not in store.get("accounts", {}):
            self._send_json({"ok": False, "error": "Chưa đăng nhập"}, 401)
            return
        acc = store["accounts"][my_email]

        if path == "/api/profile/me":
            for key in ["name", "age", "university", "college", "major", "year", "gpa", "bio", "highlights", "interests", "zodiac", "height", "goal", "avatar", "photos"]:
                if key in body:
                    acc["user"][key] = body[key]
            save_store(store)
            self._send_json({"ok": True, "user": acc["user"]})
            return

        if path == "/api/swipe":
            profile_id = body.get("profileId")
            action = body.get("action")  # like | pass | super
            if not profile_id or action not in ("like", "pass", "super"):
                self._send_json({"ok": False, "error": "Invalid swipe"}, 400)
                return

            acc["swipes"][profile_id] = action
            matched = False
            all_profiles = build_community_profiles(store, my_email)
            profile = next((p for p in all_profiles if p["id"] == profile_id), None)

            if action in ("like", "super") and profile:
                if profile.get("isRealUser"):
                    other_acc = store["accounts"].get(profile_id)
                    other_liked = other_acc and other_acc.get("swipes", {}).get(my_email) in ("like", "super")
                    if other_liked:
                        matched = True
                        if profile_id not in acc["matches"]:
                            acc["matches"].append(profile_id)
                        if my_email not in other_acc["matches"]:
                            other_acc["matches"].append(my_email)
                elif profile.get("likesYou"):
                    matched = True
                    if profile_id not in acc["matches"]:
                        acc["matches"].append(profile_id)
                    if profile_id not in acc["messages"]:
                        acc["messages"][profile_id] = [
                            {
                                "sender": profile_id,
                                "text": f"Chào bạn! Mình là {profile['name']} bên {profile['college']} ({profile['major']}). Rất vui được match với bạn! ✨",
                                "time": time.strftime("%H:%M")
                            }
                        ]

            save_store(store)
            self._send_json({"ok": True, "matched": matched, "matches": acc["matches"], "swipes": acc["swipes"]})
            return

        if path == "/api/swipe/reset":
            acc["swipes"] = {}
            save_store(store)
            self._send_json({"ok": True})
            return

        if path == "/api/message":
            profile_id = body.get("profileId")
            text = (body.get("text") or "").strip()
            if not profile_id or not text:
                self._send_json({"ok": False, "error": "Missing message"}, 400)
                return

            msgs = acc["messages"].setdefault(profile_id, [])
            now_str = time.strftime("%H:%M")
            msgs.append({"sender": "me", "text": text, "time": now_str})

            # If messaging another real user, deliver to their inbox too!
            if profile_id in store.get("accounts", {}):
                other_msgs = store["accounts"][profile_id]["messages"].setdefault(my_email, [])
                other_msgs.append({"sender": my_email, "text": text, "time": now_str})
            else:
                profile = next((p for p in SEED_PROFILES if p["id"] == profile_id), None)
                if profile and len([m for m in msgs if m["sender"] == "me"]) <= 2:
                    replies = [
                        f"Nghe hay quá! Bên {profile['university']} tuần này cũng đang mát trời lắm 🥰",
                        f"Hôm nào rảnh tụi mình hẹn cà phê nhé, mình rành mấy quán chill ở { 'Huế' if 'Huế' in profile['university'] else 'Đà Nẵng' } lắm!"
                    ]
                    msgs.append({
                        "sender": profile_id,
                        "text": replies[len([m for m in msgs if m["sender"] == "me"]) - 1],
                        "time": now_str
                    })

            save_store(store)
            self._send_json({"ok": True, "messages": msgs})
            return

        if path == "/api/events/toggle":
            event_id = body.get("eventId")
            joined = acc["joined_events"]
            if event_id in joined:
                joined.remove(event_id)
            else:
                joined.append(event_id)
            save_store(store)
            self._send_json({"ok": True, "joinedEvents": joined})
            return

        self._send_json({"error": "Not found"}, 404)


if __name__ == "__main__":
    server = ThreadingHTTPServer(("0.0.0.0", PORT), AppHandler)
    print(f"HUE x UD Match server running at http://127.0.0.1:{PORT}")
    server.serve_forever()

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
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

PORT = int(os.environ.get("PORT", "8080"))
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, "data_store.json")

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


def load_store():
    if os.path.exists(DATA_FILE):
        try:
            with open(DATA_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    default_store = {
        "user": None,
        "swipes": {},  # profile_id -> "like" | "pass" | "super"
        "matches": [],  # list of profile_ids
        "messages": {},  # profile_id -> list of { sender, text, time }
        "joined_events": []
    }
    save_store(default_store)
    return default_store


def save_store(store):
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(store, f, ensure_ascii=False, indent=2)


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

    def _send_json(self, data, status=200):
        payload = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "no-store")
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
            self._send_json({
                "user": store["user"],
                "profiles": SEED_PROFILES,
                "swipes": store["swipes"],
                "matches": store["matches"],
                "messages": store["messages"],
                "events": SEED_EVENTS,
                "joinedEvents": store["joined_events"]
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

        if path == "/api/auth/send-otp":
            email = (body.get("email") or "").strip().lower()
            if not EDU_EMAIL_REGEX.match(email):
                self._send_json({
                    "ok": False,
                    "error": "Email bắt buộc phải có đuôi trường học (.edu hoặc .edu.vn), ví dụ: sv@dut.udn.edu.vn hoặc sv@husc.edu.vn"
                }, 400)
                return

            code = f"{random.randint(100000, 999999)}"
            OTP_STORE[email] = {
                "code": code,
                "expires_at": time.time() + 300
            }
            uni, college = detect_university(email)
            self._send_json({
                "ok": True,
                "email": email,
                "university": uni,
                "college": college,
                "demoOtp": code,
                "message": f"Đã gửi mã xác thực OTP đến {email}"
            })
            return

        if path == "/api/auth/verify-otp":
            email = (body.get("email") or "").strip().lower()
            otp = (body.get("otp") or "").strip()
            name = (body.get("name") or "").strip()
            major = (body.get("major") or "").strip()
            year = (body.get("year") or "Năm 3").strip()

            if not EDU_EMAIL_REGEX.match(email):
                self._send_json({"ok": False, "error": "Email không hợp lệ (.edu / .edu.vn)"}, 400)
                return

            record = OTP_STORE.get(email)
            if not record or time.time() > record["expires_at"]:
                self._send_json({"ok": False, "error": "Mã OTP đã hết hạn. Vui lòng gửi lại mã mới."}, 400)
                return
            if record["code"] != otp:
                self._send_json({"ok": False, "error": "Mã OTP không chính xác."}, 400)
                return

            uni, college = detect_university(email)
            store = load_store()
            user_profile = {
                "id": "me",
                "name": name or email.split("@")[0].replace(".", " ").title(),
                "age": int(body.get("age") or 20),
                "university": body.get("university") or uni,
                "college": body.get("college") or college,
                "major": major or "Công nghệ Thông tin",
                "year": year,
                "gpa": body.get("gpa") or "3.60 / 4.0",
                "verifiedEmail": email,
                "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=700&q=80",
                "bio": body.get("bio") or f"Sinh viên {uni} đang tìm kiếm những kết nối thú vị giữa Huế và Đà Nẵng!",
                "highlights": [
                    f"Đã xác thực email {email.split('@')[1]}",
                    f"Chuyên ngành: {major or 'Công nghệ Thông tin'}",
                    "Sẵn sàng kết nối HUE ↔ UD"
                ],
                "interests": ["Cà phê", "Âm nhạc", "Đèo Hải Vân", "Công nghệ"],
                "zodiac": "Thiên Bình",
                "height": "1m70",
                "goal": "Hẹn hò & Kết bạn"
            }
            store["user"] = user_profile
            save_store(store)
            del OTP_STORE[email]
            self._send_json({"ok": True, "user": user_profile})
            return

        if path == "/api/auth/logout":
            store = load_store()
            store["user"] = None
            save_store(store)
            self._send_json({"ok": True})
            return

        if path == "/api/auth/admin-login":
            store = load_store()
            admin_user = {
                "id": "me",
                "isAdmin": True,
                "name": "Admin Test (HUE × UD)",
                "age": 22,
                "university": "Đại học Huế",
                "college": "ĐH Khoa học - ĐH Huế (Admin)",
                "major": "Quản trị Hệ thống & CNTT",
                "year": "Admin Test",
                "gpa": "4.00 / 4.0",
                "verifiedEmail": "admin@hueuni.edu.vn",
                "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=700&q=80",
                "bio": "Tài khoản Admin Test dùng để kiểm thử toàn bộ tính năng ghép đôi, bản đồ 3D Huế - Đà Nẵng, nhắn tin và sự kiện.",
                "highlights": [
                    "🛡️ Quyền Admin Test • Đã xác thực .edu.vn",
                    "Truy cập đầy đủ HUE × UD",
                    "Hồ sơ mẫu để kiểm thử nhanh"
                ],
                "interests": ["Admin Test", "Cà phê muối", "Đèo Hải Vân", "Công nghệ"],
                "zodiac": "Thiên Bình",
                "height": "1m75",
                "goal": "Kiểm thử hệ thống"
            }
            store["user"] = admin_user
            save_store(store)
            self._send_json({"ok": True, "user": admin_user})
            return

        if path == "/api/profile/me":
            store = load_store()
            if not store["user"]:
                self._send_json({"ok": False, "error": "Chưa đăng nhập"}, 401)
                return
            for key in ["name", "age", "university", "college", "major", "year", "gpa", "bio", "highlights", "interests", "zodiac", "height", "goal", "avatar"]:
                if key in body:
                    store["user"][key] = body[key]
            save_store(store)
            self._send_json({"ok": True, "user": store["user"]})
            return

        if path == "/api/swipe":
            profile_id = body.get("profileId")
            action = body.get("action")  # like | pass | super
            if not profile_id or action not in ("like", "pass", "super"):
                self._send_json({"ok": False, "error": "Invalid swipe"}, 400)
                return

            store = load_store()
            store["swipes"][profile_id] = action
            matched = False
            profile = next((p for p in SEED_PROFILES if p["id"] == profile_id), None)

            if action in ("like", "super") and profile and profile.get("likesYou"):
                if profile_id not in store["matches"]:
                    store["matches"].append(profile_id)
                matched = True
                if profile_id not in store["messages"]:
                    store["messages"][profile_id] = [
                        {
                            "sender": profile_id,
                            "text": f"Chào bạn! Mình là {profile['name']} bên {profile['college']} ({profile['major']}). Rất vui được match với bạn! ✨",
                            "time": time.strftime("%H:%M")
                        }
                    ]

            save_store(store)
            self._send_json({"ok": True, "matched": matched, "matches": store["matches"], "swipes": store["swipes"]})
            return

        if path == "/api/swipe/reset":
            store = load_store()
            store["swipes"] = {}
            save_store(store)
            self._send_json({"ok": True})
            return

        if path == "/api/message":
            profile_id = body.get("profileId")
            text = (body.get("text") or "").strip()
            if not profile_id or not text:
                self._send_json({"ok": False, "error": "Missing message"}, 400)
                return

            store = load_store()
            msgs = store["messages"].setdefault(profile_id, [])
            msgs.append({
                "sender": "me",
                "text": text,
                "time": time.strftime("%H:%M")
            })

            # Friendly auto-reply simulation if it's the user's first or second message
            profile = next((p for p in SEED_PROFILES if p["id"] == profile_id), None)
            if profile and len([m for m in msgs if m["sender"] == "me"]) <= 2:
                replies = [
                    f"Nghe hay quá! Bên {profile['university']} tuần này cũng đang mát trời lắm 🥰",
                    f"Hôm nào rảnh tụi mình hẹn cà phê nhé, mình rành mấy quán chill ở { 'Huế' if 'Huế' in profile['university'] else 'Đà Nẵng' } lắm!"
                ]
                msgs.append({
                    "sender": profile_id,
                    "text": replies[len([m for m in msgs if m["sender"] == "me"]) - 1],
                    "time": time.strftime("%H:%M")
                })

            save_store(store)
            self._send_json({"ok": True, "messages": msgs})
            return

        if path == "/api/events/toggle":
            event_id = body.get("eventId")
            store = load_store()
            joined = store["joined_events"]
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

/**
 * Danh sách các mục (site con) hiện trên trang chủ.
 * Thêm một site mới: tạo thư mục /<slug>/index.html rồi thêm một mục vào SITES.
 *   art:    tên hình minh họa trong landing.js (ARTS)
 *   status: 'live' (đang chạy) hoặc 'soon' (sắp ra mắt, không bấm được)
 *   href:   link riêng (mặc định /<slug>/), path: nhãn góc phải (mặc định /<slug>)
 *   big:    thẻ to chiếm cả hàng
 */
const SITES = [
  {
    slug: 'rubik',
    href: 'games/?g=giai-rubik',
    path: '/games/rubik',
    name: 'Giải Rubik',
    kicker: 'Tư duy',
    desc: 'Học giải Rubik 2×2, 3×3, 4×4 từ cơ bản. Nhập màu khối của bạn, xem lời giải từng bước trên mô hình 3D.',
    cta: 'Giải ngay',
    art: 'rubik',
    color: '#ffd60a',
    bg: 'linear-gradient(160deg, #1d3a8a 0%, #0b1226 100%)',
    status: 'live'
  },
  {
    slug: 'nong-trai',
    href: 'games/?g=nong-trai',
    path: '/games/nong-trai',
    name: 'Nông Trại 33 Khu',
    kicker: 'Nông trại',
    desc: 'Bắt đầu với 10 xu: trồng lúa mì, cà chua, dưa hấu, nuôi gà, ngựa, bò sữa, ong, rồi mở dần 33 khu, có trái sức mạnh, quả thú, trái thần thoại và khu bí ẩn.',
    cta: 'Vào trồng',
    art: 'farm',
    color: '#a3e635',
    bg: 'linear-gradient(160deg, #3f6212 0%, #13200a 100%)',
    status: 'live'
  },
  {
    slug: 'games',
    name: 'Game Hub',
    kicker: 'Trò chơi',
    desc: 'Hơn 300 game mini tự làm: phiêu lưu, giải đố, nấu ăn, đua xe và thế giới kiểu Roblox.',
    cta: 'Chơi ngay',
    art: 'games',
    color: '#ffb000',
    bg: 'linear-gradient(160deg, #3b1d8f 0%, #1b0b4d 100%)',
    status: 'live',
    big: true
  },
  {
    slug: 'hoa-hoc',
    name: 'Vui Học Hóa',
    kicker: 'Học tập',
    desc: 'Hóa học vỡ lòng cho lớp 5: ba thể của chất, hỗn hợp, dung dịch, tách chất và kí hiệu nguyên tố.',
    cta: 'Vào học',
    art: 'chem',
    color: '#4ade80',
    bg: 'linear-gradient(160deg, #0f5132 0%, #06241a 100%)',
    status: 'live'
  },
  {
    slug: 'zoom-bit',
    name: 'ZOOM:BIT',
    kicker: 'Robot',
    desc: 'Lập trình xe robot micro:bit từng bước: chạy, rẽ, đèn, còi, dò line và né vật cản.',
    cta: 'Lái xe',
    art: 'robot',
    color: '#38bdf8',
    bg: 'linear-gradient(160deg, #0c4a6e 0%, #071a2e 100%)',
    status: 'live'
  },
  {
    slug: '',
    name: 'Dự án mới',
    kicker: 'Sắp ra mắt',
    desc: 'Đang ấp ủ trong xưởng. Quay lại sau nhé!',
    cta: 'Sắp có',
    art: 'soon',
    color: '#f472b6',
    bg: 'linear-gradient(160deg, #3f1d38 0%, #1a0c18 100%)',
    status: 'soon'
  }
];

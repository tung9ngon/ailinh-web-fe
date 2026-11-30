import type { Article, ArticleCategory } from '@/lib/content';

/** Chuyên mục – CATS trong prototype tin-tuc.html (tên, màu nhãn, 2 màu ảnh bìa vân). */
export const CATS: Record<ArticleCategory, { n: string; c: string; p: [string, string] }> = {
  'tin-ai-linh': { n: 'Tin Ái Linh', c: '#C8161E', p: ['#3A2E26', '#7A5A43'] },
  'su-kien': { n: 'Sự kiện', c: '#A50F17', p: ['#2B211B', '#5B3F31'] },
  'cam-nang': { n: 'Cẩm nang khách hàng', c: '#7A5A43', p: ['#D9C2A3', '#A9825D'] },
  'khuyen-mai': { n: 'Khuyến mại', c: '#E31B23', p: ['#F1D6CF', '#C98B7C'] },
  'noi-bo': { n: 'Tin nội bộ', c: '#4F5B66', p: ['#C9D2D9', '#7D8C98'] },
};

/** Chủ đề tìm nhanh ở "Góc khách hàng": [nhãn, từ khoá] – '#…' là lọc theo chuyên mục. */
export const TOPICS: [string, string][] = [['Tủ bếp', 'tu bep'], ['Sàn gỗ', 'san go'], ['Phụ kiện', 'hettich'], ['Mẫu vật', 'mau'], ['Ưu đãi', '#khuyen-mai']];

/** Số bài mỗi lần "Xem thêm". */
export const PAGE = 6;

/** Nội dung bản tin – value khớp enum BE (su-kien, khuyen-mai, cam-nang, tin-ai-linh); `on` = tick sẵn như prototype. */
export const NL_TOPICS = [
  { v: 'su-kien', n: 'Sự kiện', on: true },
  { v: 'khuyen-mai', n: 'Khuyến mại', on: true },
  { v: 'cam-nang', n: 'Cẩm nang', on: false },
  { v: 'tin-ai-linh', n: 'Tin Ái Linh', on: false },
];

/** Tên miền chính thức – dùng cho link chia sẻ Facebook như prototype. */
export { SITE_URL as SITE } from '@/lib/pages';

export const QUOTE = { text: 'Tấm ván qua tay mình phải nguyên vẹn đến tay khách.', by: 'Tinh thần làm việc ở tổng kho Ái Linh' };

export type { Article };

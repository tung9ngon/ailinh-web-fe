// Đọc nội dung từ BE ở phía máy chủ Next (server component). Lỗi kết nối → null để trang hiện "đang cập nhật"
// (quy tắc prototype: trên bản thật không bao giờ hiện dữ liệu minh hoạ).
// Làm mới: ISR 300 giây – TẠM, sẽ chuyển sang làm mới theo yêu cầu khi có trang quản trị (plan FE mục 5).

const API = process.env.BACKEND_URL ?? 'http://localhost:4000';
export const REVALIDATE = 300;

async function get<T>(path: string): Promise<T | null> {
  try {
    const r = await fetch(API + path, { next: { revalidate: REVALIDATE } });
    if (!r.ok) return null;
    return (await r.json()) as T;
  } catch {
    return null;
  }
}

export type ArticleCategory = 'tin-ai-linh' | 'su-kien' | 'cam-nang' | 'khuyen-mai' | 'noi-bo';

export type Seo = { title?: string; description?: string; og_image?: string };

export type Article = {
  slug: string;
  category: ArticleCategory;
  title: string;
  excerpt: string;
  body?: { type: 'p' | 'h' | 'img' | 'quote' | 'list'; text?: string; src?: string; items?: string[] }[];
  cover: { src: string; alt: string } | null;
  swatch: string | null;
  featured: boolean;
  read_minutes: number | null;
  published_at: string;
  event: { start: string; end: string | null; where: string | null; audience: string | null; capacity: number | null; registration_open: boolean; partner?: boolean } | null;
  link: { page: string; label: string } | null;
  seo?: Seo | null;
};

export type Job = {
  slug: string;
  group: 'ban' | 'mua' | 'vp' | 'xe' | 'kho' | 'sx';
  title: string;
  summary: string;
  image: { src: string; alt: string; focal?: string } | null;
  duties: string[];
  requirements: string[];
};

export type Person = {
  name: string;
  title: string | null;
  quote: string | null;
  photo: { src: string; alt: string } | null;
  job_group: string | null;
  cta_label: string | null;
};

/** Tất cả bài đã đăng (trang lọc/tìm phía trình duyệt như prototype). BE trả tối đa 50/lần nên gọi theo trang. */
export async function getArticles(): Promise<Article[] | null> {
  const all: Article[] = [];
  for (let page = 1; page <= 20; page++) {
    const r = await get<{ items: Article[]; total: number }>(`/api/tin-tuc?limit=50&page=${page}`);
    if (!r) return null;
    all.push(...r.items);
    if (all.length >= r.total || r.items.length === 0) break;
  }
  return all;
}

/** Một bài; `undefined` = không có (404), `null` = lỗi kết nối. */
export async function getArticle(slug: string): Promise<Article | null | undefined> {
  try {
    const r = await fetch(`${API}/api/tin-tuc/${encodeURIComponent(slug)}`, { next: { revalidate: REVALIDATE } });
    if (r.status === 404) return undefined;
    if (!r.ok) return null;
    return (await r.json()) as Article;
  } catch {
    return null;
  }
}

export const getJobs = async () => (await get<{ items: Job[] }>('/api/viec-lam'))?.items ?? null;
export const getPeople = async () => (await get<{ items: Person[] }>('/api/nguoi?kind=story'))?.items ?? null;

// ---------- Quản trị đợt 2 (24/11/2026): nội dung các trang trước đây viết cố định ----------

export type SiteSettings = {
  company_name: string;
  tagline: string;
  hotline: { display: string; tel: string };
  zalo_url: string;
  email: string;
  showroom_line: string;
  distributor_brands: string[];
  erp_base_url: string;
};

export type Location = {
  slug: string;
  name: string;
  type: 'showroom' | 'warehouse' | 'office';
  status: 'open' | 'coming_soon' | 'closed';
  address: string | null;
  phone: string | null;
  email: string | null;
  scale_note: string | null;
  summary: string | null;
  map_url: string | null;
  map_pos: { x: number; y: number; lx: number; ly: number } | null;
  use_for: ('visit' | 'pickup' | 'sample_pickup' | 'recruit')[];
  order: number;
};

export type SitePage = {
  _id: string;
  name: string;
  status: 'built' | 'coming_soon';
  seo?: Seo | null;
};

export type Brand = {
  slug: string;
  name: string;
  logo: { src: string; w: number; h: number } | null;
  caption: string | null;
  description: string | null;
  website: string | null;
  order: number;
};

export type Site = { settings: SiteSettings | null; locations: Location[]; pages: SitePage[]; brands: Brand[] };

export type Banner = {
  image: { src: string; alt: string; focal?: string };
  variant: 'sky' | null;
  title: string | null;
  link_page: string | null;
  order: number;
};

export type Leader = Person & { cutout: { src: string; w: number; h: number } | null };

export type TierCode = 'silver' | 'gold' | 'ruby' | 'platinum' | 'diamond';
export type Tier = {
  code: TierCode;
  name: string;
  order: number;
  threshold_goods_vnd: number;
  threshold_accessory_vnd: number;
  discount_material_pct: number;
  discount_noline_pct: number;
  discount_accessory_pct: number;
};

export type Promotion = {
  slug: string;
  title: string;
  type: 'accessory_tiers' | 'noline_first_order' | 'volume_price';
  status: string;
  valid_from: string | null;
  valid_to: string | null;
  rules: Record<string, unknown>;
  erp_refs?: Record<string, unknown>;
  order: number;
};

export const getSite = () => get<Site>('/api/site');
export const getBanners = async () => (await get<{ items: Banner[] }>('/api/banner?placement=home_hero'))?.items ?? null;
export const getLeaders = async () => (await get<{ items: Leader[] }>('/api/nguoi?kind=leader'))?.items ?? null;
/** null nếu lỗi hoặc thiếu hạng – máy tính hạng không được tính với dữ liệu thiếu */
export const getTiers = async () => {
  const items = (await get<{ items: Tier[] }>('/api/hang-thanh-vien'))?.items;
  return items && items.length ? items : null;
};
export const getPromotions = async () => (await get<{ items: Promotion[] }>('/api/khuyen-mai'))?.items ?? null;

/** Metadata của trang theo `pages[].seo` trong DB; thiếu thì dùng tiêu đề cố định của trang. */
export async function pageMetadata(id: string, fallbackTitle: string): Promise<import('next').Metadata> {
  const seo = (await getSite())?.pages.find((p) => p._id === id)?.seo;
  // tiêu đề SEO do biên tập nhập là tiêu đề đầy đủ (không ghép thêm "Ái Linh – ")
  const m: import('next').Metadata = { title: seo?.title ? { absolute: seo.title } : fallbackTitle };
  if (seo?.description) m.description = seo.description;
  if (seo?.og_image) m.openGraph = { images: [seo.og_image] };
  return m;
}

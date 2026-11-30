import type { MetadataRoute } from 'next';
import { getArticles, getSite } from '@/lib/content';
import { BUILT, href, SITE_URL } from '@/lib/pages';

// sitemap.xml (GĐ F6): các trang đã dựng + mọi bài viết. Trang bài /tin-tuc/[slug] không được link từ trang
// danh sách (thẻ bài mở hộp đọc như prototype) nên máy tìm kiếm chỉ biết bài qua đây.
// Bỏ trang đặt "sắp ra mắt" trong quản trị (đang trỏ về /dang-xay-dung) và Hàng thanh lý (chưa dựng).
export const revalidate = 300; // = REVALIDATE

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [site, articles] = await Promise.all([getSite(), getArticles()]);
  const soon = new Set(site?.pages.filter((p) => p.status === 'coming_soon').map((p) => p._id) ?? []);
  const pages = [...BUILT].filter((id) => id === 'trang-chu' || !soon.has(id)).map((id) => ({ url: SITE_URL + href(id) }));
  const posts = (articles ?? []).map((a) => ({ url: `${SITE_URL}/tin-tuc/${a.slug}`, lastModified: new Date(a.published_at) }));
  return [...pages, ...posts];
}

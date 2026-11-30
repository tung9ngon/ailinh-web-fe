import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/pages';

// robots.txt (GĐ F6): chặn trang quản trị, API, trang tạm "sắp ra mắt".
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/quan-tri', '/api/', '/dang-xay-dung/'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

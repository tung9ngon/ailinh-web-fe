import { getArticles, pageMetadata } from '@/lib/content';
import TinTucView from './TinTucView';
import Updating from './Updating';

export const generateMetadata = () => pageMetadata('tin-tuc', 'Tin tức');
export const revalidate = 300; // = REVALIDATE trong lib/content (Next cần số tĩnh ở đây)

// Trang Tin tức – chuyển từ prototype tin-tuc.html, đọc bài từ BE (GET /api/tin-tuc).
export default async function TinTuc() {
  const items = await getArticles();
  if (!items || items.length === 0) return <Updating />;
  return <TinTucView items={items} renderedAt={Date.now()} />;
}

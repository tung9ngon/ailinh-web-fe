import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getArticle, getArticles } from '@/lib/content';
import SingleView from '../SingleView';
import Updating from '../Updating';
import { relatedOf } from '../util';

// Trang riêng cho từng bài (chốt 22/11/2026, plan FE mục 9 câu 2): Google lập chỉ mục, chia sẻ được link.
export const revalidate = 300; // = REVALIDATE trong lib/content
export const dynamicParams = true; // bài mới đăng sau lần build vẫn mở được

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return ((await getArticles()) ?? []).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  if (!a) return { title: 'Tin tức' };
  // SEO nhập ở quản trị; ô nào trống thì dùng tiêu đề, tóm tắt, ảnh bìa của bài
  const { title, description = a.excerpt, og_image } = a.seo ?? {};
  const images = og_image ? [og_image] : a.cover ? [{ url: a.cover.src, alt: a.cover.alt }] : undefined;
  return {
    title: title ? { absolute: title } : a.title,
    description,
    openGraph: { title: title ?? a.title, description, type: 'article', images },
  };
}

export default async function BaiViet({ params }: Props) {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (a === undefined) notFound();
  if (a === null) return <Updating title="Bài viết đang được cập nhật" />;
  const related = relatedOf(a, (await getArticles()) ?? []);
  return <SingleView a={a} related={related} renderedAt={Date.now()} />;
}

'use client';
import { useParams } from 'next/navigation';
import ArticleEditor from '../ArticleEditor';

export default function SuaBai() {
  const { slug } = useParams<{ slug: string }>();
  return <ArticleEditor slug={slug} />;
}

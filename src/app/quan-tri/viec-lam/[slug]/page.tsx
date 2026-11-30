'use client';
import { useParams } from 'next/navigation';
import JobEditor from '../JobEditor';

export default function SuaViTri() {
  const { slug } = useParams<{ slug: string }>();
  return <JobEditor slug={slug} />;
}

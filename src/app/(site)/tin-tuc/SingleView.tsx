'use client';
// Trang bài viết riêng: nội dung bài + đăng ký sự kiện + toast sao chép liên kết.
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Article } from '@/lib/content';
import ArticleView from './ArticleView';
import { c } from './parts';
import RegisterDialog from './RegisterDialog';
import s from './tin-tuc.module.css';

export default function SingleView({ a, related, renderedAt }: { a: Article; related: Article[]; renderedAt: number }) {
  const [now, setNow] = useState(renderedAt);
  useEffect(() => setNow(Date.now()), []);
  const [reg, setReg] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const toast = useCallback((m: string) => { setToastMsg(m); clearTimeout(t.current); t.current = setTimeout(() => setToastMsg(''), 2200); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setReg(false); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  return (
    <main className={s.page}>
      <div className={s.single}>
        <Link className={s.back} href="/tin-tuc">← Tất cả tin tức</Link>
        <ArticleView a={a} related={related} now={now} onRegister={() => setReg(true)} onToast={toast} />
      </div>
      <RegisterDialog a={reg ? a : null} onClose={() => setReg(false)} />
      <div className={c(`toast${toastMsg ? ' on' : ''}`)} role="status">{toastMsg}</div>
    </main>
  );
}

'use client';
import { useEffect, useState } from 'react';

/** true khi menu trên cùng đang ẩn (cuộn xuống) – prototype đọc style.translate của #alm-head để đẩy thanh mục/máy tính lên. */
export function useHeadUp() {
  const [up, setUp] = useState(false);
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const h = document.getElementById('alm-head');
        setUp(!!h && h.style.translate.includes('-100%'));
        ticking = false;
      });
    };
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);
  return up;
}

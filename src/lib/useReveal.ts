'use client';
import { useEffect, type RefObject } from 'react';

/**
 * Hiện dần khi cuộn tới – thay đoạn IntersectionObserver của prototype:
 * phần tử có `data-rv` trong `root` được thêm lớp `onClass` khi lọt khung nhìn, rồi thôi theo dõi.
 * `onShow(el)` để trang làm thêm việc riêng (đếm số, mở hàng…) như prototype.
 * `threshold`: ngưỡng của từng trang trong prototype (mặc định 0,35).
 */
export function useReveal(root: RefObject<HTMLElement | null>, onClass: string, onShow?: (el: Element) => void, threshold = 0.35) {
  useEffect(() => {
    const els = root.current?.querySelectorAll('[data-rv]');
    if (!els) return;
    const ro = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add(onClass);
        onShow?.(e.target);
        ro.unobserve(e.target);
      }),
      { threshold },
    );
    els.forEach((el) => ro.observe(el));
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClass, threshold]);
}

import s from './khuyen-mai.module.css';

/** Ghép tên lớp của prototype ("cp r", "st d on"…) sang lớp đã băm của CSS Module. */
export const c = (names: string) => names.split(' ').filter(Boolean).map((k) => s[k] ?? k).join(' ');
/** Biến --d (độ trễ hiện dần) như style="--d:.08s" của prototype. */
export const d = (v: string) => ({ '--d': v }) as React.CSSProperties;
export { s };

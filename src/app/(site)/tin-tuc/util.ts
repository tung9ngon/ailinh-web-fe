import type { Article } from '@/lib/content';

/** Bỏ dấu + chữ thường – tìm không dấu như prototype (giữ nguyên độ dài chuỗi để tô sáng đúng vị trí). */
export const fold = (s: string) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

const TZ = 'Asia/Ho_Chi_Minh';
const parts = (iso: string) => {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(iso));
  const g = (t: string) => p.find((x) => x.type === t)!.value;
  return { d: g('day'), m: g('month'), y: g('year'), hh: g('hour'), mm: g('minute') };
};

/** dd/mm/yyyy theo giờ Việt Nam (+07:00). */
export const fmtDate = (iso: string) => { const x = parts(iso); return `${x.d}/${x.m}/${x.y}`; };
/** HH:MM theo giờ Việt Nam. */
export const fmtTime = (iso: string) => { const x = parts(iso); return `${x.hh}:${x.mm}`; };
/** Ngày, tháng (không số 0 đầu), năm theo giờ Việt Nam – cho ô lịch sự kiện. */
export const dayParts = (iso: string) => { const x = parts(iso); return { d: x.d, m: String(Number(x.m)), y: x.y }; };

/** Mốc so sánh để sắp xếp theo ngày đăng. */
export const byNew = (a: Article, b: Article) => b.published_at.localeCompare(a.published_at);
export const byOld = (a: Article, b: Article) => a.published_at.localeCompare(b.published_at);

export type EvState = 'Sắp diễn ra' | 'Đang diễn ra' | 'Đã diễn ra';
export function evState(a: Article, now: number): EvState {
  const s = +new Date(a.event!.start);
  const e = +new Date(a.event!.end ?? a.event!.start);
  return now < s ? 'Sắp diễn ra' : now <= e ? 'Đang diễn ra' : 'Đã diễn ra';
}
/** Còn nhận đăng ký: chưa kết thúc và chưa đóng đăng ký (BE cũng kiểm lại). */
export const canRegister = (a: Article, now: number) => !!a.event && a.event.registration_open !== false && evState(a, now) !== 'Đã diễn ra';

/** 3 bài mới nhất cùng chuyên mục (rel trong prototype). */
export const relatedOf = (a: Article, all: Article[]) =>
  all.filter((x) => x.slug !== a.slug && x.category === a.category).sort(byNew).slice(0, 3);

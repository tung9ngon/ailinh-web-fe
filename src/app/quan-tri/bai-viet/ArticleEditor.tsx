'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { PAGES } from '@/lib/pages';
import { api } from '../api';
import s from '../admin.module.css';
import ImageField, { type Img } from '../ImageField';
import { Counter, Field, inv as invalid, nn } from '../kit';
import { ARTICLE_STATUS, CAT_LABEL, fromLocalInput, lines, savedMessage, slugify, SWATCHES, toLocalInput } from '../ui';

type BlockType = 'p' | 'h' | 'quote' | 'list' | 'img';
type Block = { type: BlockType; text: string; src: string };
const BLOCK_LABEL: Record<BlockType, string> = { p: 'Đoạn văn', h: 'Tiêu đề mục', quote: 'Trích dẫn', list: 'Danh sách (mỗi dòng một ý)', img: 'Ảnh' };

type Ev = { start: string; end: string; where: string; audience: string; capacity: string; erp_campaign: string; registration_open: boolean; partner: boolean };
const EMPTY_EV: Ev = { start: '', end: '', where: '', audience: '', capacity: '', erp_campaign: '', registration_open: true, partner: false };

type Form = {
  slug: string; category: string; title: string; excerpt: string; body: Block[]; cover: Img | null; swatch: string;
  featured: boolean; read_minutes: string; status: string; published_at: string; hasEvent: boolean; ev: Ev; linkPage: string; linkLabel: string;
  seoTitle: string; seoDesc: string; seoImg: string;
};
const EMPTY: Form = {
  slug: '', category: 'tin-ai-linh', title: '', excerpt: '', body: [{ type: 'p', text: '', src: '' }], cover: null, swatch: '',
  featured: false, read_minutes: '', status: 'draft', published_at: '', hasEvent: false, ev: EMPTY_EV, linkPage: '', linkLabel: '',
  seoTitle: '', seoDesc: '', seoImg: '',
};

/* eslint-disable @typescript-eslint/no-explicit-any */
function fromApi(a: any): Form {
  return {
    slug: a.slug, category: a.category, title: a.title, excerpt: a.excerpt ?? '',
    body: (a.body ?? []).map((b: any) => ({ type: b.type, text: b.type === 'list' ? (b.items ?? []).join('\n') : b.text ?? '', src: b.src ?? '' })),
    cover: a.cover ?? null, swatch: a.swatch ?? '', featured: !!a.featured, read_minutes: a.read_minutes ? String(a.read_minutes) : '',
    status: a.status, published_at: toLocalInput(a.published_at), hasEvent: !!a.event,
    ev: a.event ? {
      start: toLocalInput(a.event.start), end: toLocalInput(a.event.end), where: a.event.where ?? '', audience: a.event.audience ?? '',
      capacity: a.event.capacity ? String(a.event.capacity) : '', erp_campaign: a.event.erp_campaign ?? '',
      registration_open: a.event.registration_open !== false, partner: !!a.event.partner,
    } : EMPTY_EV,
    linkPage: a.link?.page ?? '', linkLabel: a.link?.label ?? '',
    seoTitle: a.seo?.title ?? '', seoDesc: a.seo?.description ?? '', seoImg: a.seo?.og_image ?? '',
  };
}

function toApi(f: Form) {
  const t = (v: string) => v.trim() || null;
  return {
    slug: f.slug, category: f.category, title: f.title, excerpt: f.excerpt,
    body: f.body.map((b) =>
      b.type === 'list' ? { type: 'list', items: lines(b.text) }
        : b.type === 'img' ? { type: 'img', src: b.src.trim(), ...(b.text.trim() ? { text: b.text.trim() } : {}) }
          : { type: b.type, text: b.text }),
    cover: f.cover?.src ? { src: f.cover.src, alt: f.cover.alt } : null,
    swatch: f.swatch || null,
    featured: f.featured,
    read_minutes: f.read_minutes ? Number(f.read_minutes) : undefined,
    status: f.status,
    published_at: fromLocalInput(f.published_at),
    event: f.category === 'su-kien' && f.hasEvent ? {
      start: fromLocalInput(f.ev.start) ?? '', end: fromLocalInput(f.ev.end), where: t(f.ev.where), audience: t(f.ev.audience),
      capacity: f.ev.capacity ? Number(f.ev.capacity) : null, erp_campaign: t(f.ev.erp_campaign),
      registration_open: f.ev.registration_open, partner: f.ev.partner,
    } : null,
    link: f.linkPage ? { page: f.linkPage, label: f.linkLabel } : null,
    seo: { title: nn(f.seoTitle), description: nn(f.seoDesc), og_image: nn(f.seoImg) },
  };
}

export default function ArticleEditor({ slug }: { slug?: string }) {
  const router = useRouter();
  const isNew = !slug;
  const [f, setF] = useState<Form | null>(isNew ? EMPTY : null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [publishedNow, setPublishedNow] = useState(false);

  useEffect(() => {
    if (isNew) return;
    api(`/bai-viet/${encodeURIComponent(slug!)}`).then((r) => {
      if (!r.ok) return setErr(r.message ?? 'Không tải được bài viết.');
      setF(fromApi(r.data));
      setPublishedNow(r.data.status === 'published');
    });
    const saved = new URLSearchParams(location.search).get('luu');
    if (saved) setMsg(savedMessage(saved === '1'));
  }, [isNew, slug]);

  if (!f) return err ? <div className={`${s.note} ${s.errNote}`} role="alert">{err}</div> : <p className={s.empty}>Đang tải…</p>;

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x!, [k]: v }));
  const setEv = <K extends keyof Ev>(k: K, v: Ev[K]) => setF((x) => ({ ...x!, ev: { ...x!.ev, [k]: v } }));
  const setBlock = (i: number, b: Partial<Block>) => set('body', f.body.map((x, j) => (j === i ? { ...x, ...b } : x)));
  const move = (i: number, d: number) => {
    const b = [...f.body];
    [b[i], b[i + d]] = [b[i + d], b[i]];
    set('body', b);
  };

  async function save(e: FormEvent) {
    e.preventDefault();
    setMsg(''); setErr(''); setErrs({});
    if (f!.category === 'su-kien' && f!.hasEvent && !f!.ev.start) { setErrs({ event: 'Nhập thời điểm bắt đầu sự kiện' }); return; }
    setBusy(true);
    const r = await api<{ slug: string; revalidated: boolean }>(isNew ? '/bai-viet' : `/bai-viet/${encodeURIComponent(slug!)}`, { method: isNew ? 'POST' : 'PUT', body: toApi(f!) });
    setBusy(false);
    if (!r.ok) {
      setErrs(r.fields ?? {});
      setErr(r.fields ? 'Kiểm tra lại các ô báo đỏ.' : r.message ?? 'Chưa lưu được. Thử lại.');
      return;
    }
    if (isNew) return router.replace(`/quan-tri/bai-viet/${r.data.slug}?luu=${r.data.revalidated ? 1 : 0}`);
    setMsg(savedMessage(r.data.revalidated));
    setPublishedNow(f!.status === 'published');
  }

  const E = ({ k }: { k: string }) => (errs[k] ? <span className={s.err}>{errs[k]}</span> : null);
  const inv = (k: string) => (errs[k] ? s.invalid : '');

  return (
    <form onSubmit={save} noValidate style={{ display: 'grid', gap: 20 }}>
      <Link className={s.back} href="/quan-tri/bai-viet">← Danh sách bài</Link>
      <div className={s.head}>
        <div>
          <h1>{isNew ? 'Bài mới' : f.title || 'Sửa bài'}</h1>
          {!isNew && <p className={`${s.sub} ${s.mono}`}>/tin-tuc/{f.slug}</p>}
        </div>
        <div className={s.row}>
          {!isNew && publishedNow && <a className={s.btn} href={`/tin-tuc/${f.slug}`} target="_blank" rel="noreferrer">Xem trên web ↗</a>}
          <button className={`${s.btn} ${s.primary}`} type="submit" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu'}</button>
        </div>
      </div>

      {msg && <div className={`${s.note} ${s.okNote}`} role="status">{msg}</div>}
      {err && <div className={`${s.note} ${s.errNote}`} role="alert">{err}</div>}

      <div className={s.cols}>
        <div style={{ display: 'grid', gap: 20, minWidth: 0 }}>
          <section className={s.card}>
            <label className={s.field}><span>Tiêu đề</span>
              <input className={`${s.input} ${inv('title')}`} value={f.title} maxLength={200}
                onChange={(e) => { set('title', e.target.value); if (isNew && !slugTouched) set('slug', slugify(e.target.value)); }} />
              <E k="title" />
            </label>
            <label className={s.field}><span>Đường dẫn</span>
              <input className={`${s.input} ${s.mono} ${inv('slug')}`} value={f.slug} readOnly={!isNew}
                onChange={(e) => { setSlugTouched(true); set('slug', e.target.value); }} />
              <span className={s.hint}>{isNew ? 'Tự tạo từ tiêu đề; chữ thường không dấu, số, gạch ngang. Không đổi được sau khi lưu.' : 'Không đổi đường dẫn để giữ link đã chia sẻ.'}</span>
              <E k="slug" />
            </label>
            <label className={s.field}><span>Tóm tắt</span>
              <textarea className={`${s.textarea} ${inv('excerpt')}`} value={f.excerpt} maxLength={500} onChange={(e) => set('excerpt', e.target.value)} />
              <E k="excerpt" />
            </label>
          </section>

          <section className={s.card}>
            <h2>Nội dung</h2>
            <div className={s.blocks}>
              {f.body.map((b, i) => (
                <div className={s.block} key={i}>
                  <div className={s.blockHead}>
                    <select className={s.select} style={{ width: 'auto' }} value={b.type} aria-label="Loại khối" onChange={(e) => setBlock(i, { type: e.target.value as BlockType })}>
                      {Object.entries(BLOCK_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <div className={s.row}>
                      <button type="button" className={`${s.btn} ${s.small}`} disabled={i === 0} onClick={() => move(i, -1)} aria-label="Lên">↑</button>
                      <button type="button" className={`${s.btn} ${s.small}`} disabled={i === f.body.length - 1} onClick={() => move(i, 1)} aria-label="Xuống">↓</button>
                      <button type="button" className={`${s.btn} ${s.small} ${s.danger}`} onClick={() => set('body', f.body.filter((_, j) => j !== i))}>Xoá</button>
                    </div>
                  </div>
                  {b.type === 'img' ? (
                    <ImageField label="Ảnh trong bài" value={b.src ? { src: b.src, alt: b.text } : null}
                      onChange={(v) => setBlock(i, { src: v?.src ?? '', text: v?.alt ?? '' })} />
                  ) : b.type === 'h' ? (
                    <input className={s.input} value={b.text} aria-label={BLOCK_LABEL.h} onChange={(e) => setBlock(i, { text: e.target.value })} />
                  ) : (
                    <textarea className={s.textarea} value={b.text} aria-label={BLOCK_LABEL[b.type]} onChange={(e) => setBlock(i, { text: e.target.value })} />
                  )}
                </div>
              ))}
            </div>
            <div className={s.row}>
              {(Object.keys(BLOCK_LABEL) as BlockType[]).map((t) => (
                <button key={t} type="button" className={`${s.btn} ${s.small}`} onClick={() => set('body', [...f.body, { type: t, text: '', src: '' }])}>+ {BLOCK_LABEL[t].split(' (')[0]}</button>
              ))}
            </div>
            <E k="body" />
          </section>

          <section className={s.card}>
            <h2>SEO – hiển thị trên Google và khi chia sẻ link</h2>
            <Field label="Tiêu đề trên Google (đầy đủ, bỏ trống = tiêu đề bài)" hint={<Counter v={f.seoTitle} max={70} />}>
              <input className={`${s.input} ${invalid(errs.seo)}`} value={f.seoTitle} placeholder={f.title && `Ái Linh – ${f.title}`} onChange={(e) => set('seoTitle', e.target.value)} />
            </Field>
            <Field label="Mô tả trên Google (bỏ trống = tóm tắt)" hint={<Counter v={f.seoDesc} max={170} />}>
              <textarea className={`${s.textarea} ${invalid(errs.seo)}`} value={f.seoDesc} placeholder={f.excerpt} onChange={(e) => set('seoDesc', e.target.value)} />
            </Field>
            <Field label="Ảnh chia sẻ mạng xã hội (bỏ trống = ảnh bìa)" hint="Đường dẫn /img/… hoặc /uploads/…">
              <input className={`${s.input} ${invalid(errs.seo)}`} value={f.seoImg} placeholder={f.cover?.src || '/img/…'} onChange={(e) => set('seoImg', e.target.value)} />
            </Field>
            <E k="seo" />
          </section>

          {f.category === 'su-kien' && (
            <section className={s.card}>
              <h2>Lịch sự kiện</h2>
              <label className={s.check}><input type="checkbox" checked={f.hasEvent} onChange={(e) => set('hasEvent', e.target.checked)} /> Bài này có lịch sự kiện (hiện đếm ngược, nhận đăng ký)</label>
              {f.hasEvent && (
                <div className={s.grid2}>
                  <label className={s.field}><span>Bắt đầu (giờ Việt Nam)</span>
                    <input type="datetime-local" className={`${s.input} ${inv('event')}`} value={f.ev.start} onChange={(e) => setEv('start', e.target.value)} />
                  </label>
                  <label className={s.field}><span>Kết thúc (giờ Việt Nam)</span>
                    <input type="datetime-local" className={s.input} value={f.ev.end} onChange={(e) => setEv('end', e.target.value)} />
                  </label>
                  <label className={s.field}><span>Địa điểm</span><input className={s.input} value={f.ev.where} onChange={(e) => setEv('where', e.target.value)} /></label>
                  <label className={s.field}><span>Dành cho</span><input className={s.input} value={f.ev.audience} onChange={(e) => setEv('audience', e.target.value)} /></label>
                  <label className={s.field}><span>Số chỗ (bỏ trống nếu không giới hạn)</span><input type="number" min={1} className={s.input} value={f.ev.capacity} onChange={(e) => setEv('capacity', e.target.value)} /></label>
                  <label className={s.field}><span>Mã Campaign trên ERP</span><input className={s.input} value={f.ev.erp_campaign} onChange={(e) => setEv('erp_campaign', e.target.value)} /></label>
                  <div className={`${s.checks} ${s.full}`}>
                    <label className={s.check}><input type="checkbox" checked={f.ev.registration_open} onChange={(e) => setEv('registration_open', e.target.checked)} /> Đang mở đăng ký</label>
                    <label className={s.check}><input type="checkbox" checked={f.ev.partner} onChange={(e) => setEv('partner', e.target.checked)} /> Sự kiện dành cho đối tác</label>
                  </div>
                  <div className={s.full}><E k="event" /></div>
                </div>
              )}
            </section>
          )}
        </div>

        <div style={{ display: 'grid', gap: 20, minWidth: 0 }}>
          <section className={s.card}>
            <h2>Đăng bài</h2>
            <label className={s.field}><span>Trạng thái</span>
              <select className={`${s.select} ${inv('status')}`} value={f.status} onChange={(e) => set('status', e.target.value)}>
                {Object.entries(ARTICLE_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className={s.field}><span>Ngày đăng (giờ Việt Nam)</span>
              <input type="datetime-local" className={`${s.input} ${inv('published_at')}`} value={f.published_at} onChange={(e) => set('published_at', e.target.value)} />
              <span className={s.hint}>Bỏ trống: lấy giờ lúc đăng. Đặt giờ tương lai: bài chỉ hiện từ giờ đó.</span>
              <E k="published_at" />
            </label>
            <label className={s.field}><span>Chuyên mục</span>
              <select className={`${s.select} ${inv('category')}`} value={f.category} onChange={(e) => set('category', e.target.value)}>
                {Object.entries(CAT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <E k="category" />
            </label>
            <label className={s.field}><span>Số phút đọc</span>
              <input type="number" min={1} max={120} className={`${s.input} ${inv('read_minutes')}`} value={f.read_minutes} onChange={(e) => set('read_minutes', e.target.value)} />
              <E k="read_minutes" />
            </label>
            <label className={s.check}><input type="checkbox" checked={f.featured} onChange={(e) => set('featured', e.target.checked)} /> Bài nổi bật (lên đầu trang Tin tức)</label>
          </section>

          <section className={s.card}>
            <h2>Ảnh bìa</h2>
            <ImageField label="Ảnh bìa" value={f.cover} onChange={(v) => set('cover', v)} error={errs.cover} />
            <label className={s.field}><span>Hoạ tiết thay ảnh (khi không có ảnh)</span>
              <select className={s.select} value={f.swatch} onChange={(e) => set('swatch', e.target.value)}>
                <option value="">Không dùng</option>
                {SWATCHES.map((w) => <option key={w} value={w}>{w}</option>)}
              </select>
            </label>
          </section>

          <section className={s.card}>
            <h2>Nút dẫn tới trang khác</h2>
            <label className={s.field}><span>Trang</span>
              <select className={`${s.select} ${inv('link')}`} value={f.linkPage} onChange={(e) => set('linkPage', e.target.value)}>
                <option value="">Không có nút</option>
                {PAGES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            {f.linkPage && (
              <label className={s.field}><span>Chữ trên nút</span>
                <input className={s.input} value={f.linkLabel} maxLength={80} onChange={(e) => set('linkLabel', e.target.value)} placeholder="vd Đăng ký mẫu vật" />
              </label>
            )}
            <E k="link" />
          </section>
        </div>
      </div>
    </form>
  );
}

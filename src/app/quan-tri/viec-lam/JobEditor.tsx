'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { ROLES } from '@/app/(site)/tuyen-dung/data';
import { api } from '../api';
import s from '../admin.module.css';
import ImageField, { type Img } from '../ImageField';
import { JOB_STATUS, lines, savedMessage, slugify } from '../ui';

type Form = {
  slug: string; group: string; title: string; summary: string; image: Img | null; duties: string; requirements: string;
  status: string; order: string; location_slugs: string[]; published_at: string | null;
};
const EMPTY: Form = { slug: '', group: 'ban', title: '', summary: '', image: null, duties: '', requirements: '', status: 'draft', order: '0', location_slugs: [], published_at: null };

export default function JobEditor({ slug }: { slug?: string }) {
  const router = useRouter();
  const isNew = !slug;
  const [f, setF] = useState<Form | null>(isNew ? EMPTY : null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [locs, setLocs] = useState<{ slug: string; name: string; status: string }[] | null>(null);

  // nơi làm việc: danh sách điểm đến công khai (/api/site)
  useEffect(() => {
    fetch('/api/site', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setLocs(d?.locations ?? []))
      .catch(() => setLocs([]));
  }, []);

  useEffect(() => {
    if (isNew) return;
    api(`/viec-lam/${encodeURIComponent(slug!)}`).then((r) => {
      if (!r.ok) return setErr(r.message ?? 'Không tải được vị trí.');
      const j = r.data;
      setF({
        slug: j.slug, group: j.group, title: j.title, summary: j.summary ?? '', image: j.image ?? null,
        duties: (j.duties ?? []).join('\n'), requirements: (j.requirements ?? []).join('\n'), status: j.status,
        order: String(j.order ?? 0), location_slugs: j.location_slugs ?? [], published_at: j.published_at ?? null,
      });
    });
    const saved = new URLSearchParams(location.search).get('luu');
    if (saved) setMsg(savedMessage(saved === '1'));
  }, [isNew, slug]);

  if (!f) return err ? <div className={`${s.note} ${s.errNote}`} role="alert">{err}</div> : <p className={s.empty}>Đang tải…</p>;
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x!, [k]: v }));

  async function save(e: FormEvent) {
    e.preventDefault();
    setMsg(''); setErr(''); setErrs({});
    const body = {
      slug: f!.slug, group: f!.group, title: f!.title, summary: f!.summary,
      image: f!.image?.src ? { src: f!.image.src, alt: f!.image.alt, ...(f!.image.focal ? { focal: f!.image.focal } : {}) } : null,
      duties: lines(f!.duties), requirements: lines(f!.requirements), location_slugs: f!.location_slugs,
      status: f!.status, order: Number(f!.order) || 0, published_at: f!.published_at,
    };
    setBusy(true);
    const r = await api<{ slug: string; revalidated: boolean }>(isNew ? '/viec-lam' : `/viec-lam/${encodeURIComponent(slug!)}`, { method: isNew ? 'POST' : 'PUT', body });
    setBusy(false);
    if (!r.ok) {
      setErrs(r.fields ?? {});
      setErr(r.fields ? 'Kiểm tra lại các ô báo đỏ.' : r.message ?? 'Chưa lưu được. Thử lại.');
      return;
    }
    if (isNew) return router.replace(`/quan-tri/viec-lam/${r.data.slug}?luu=${r.data.revalidated ? 1 : 0}`);
    setMsg(savedMessage(r.data.revalidated));
  }

  const E = ({ k }: { k: string }) => (errs[k] ? <span className={s.err}>{errs[k]}</span> : null);
  const inv = (k: string) => (errs[k] ? s.invalid : '');

  return (
    <form onSubmit={save} noValidate style={{ display: 'grid', gap: 20 }}>
      <Link className={s.back} href="/quan-tri/viec-lam">← Danh sách vị trí</Link>
      <div className={s.head}>
        <div><h1>{isNew ? 'Vị trí mới' : f.title || 'Sửa vị trí'}</h1></div>
        <div className={s.row}>
          {!isNew && f.status === 'open' && <a className={s.btn} href="/tuyen-dung" target="_blank" rel="noreferrer">Xem trên web ↗</a>}
          <button className={`${s.btn} ${s.primary}`} type="submit" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu'}</button>
        </div>
      </div>

      {msg && <div className={`${s.note} ${s.okNote}`} role="status">{msg}</div>}
      {err && <div className={`${s.note} ${s.errNote}`} role="alert">{err}</div>}

      <div className={s.cols}>
        <section className={s.card}>
          <label className={s.field}><span>Tên vị trí</span>
            <input className={`${s.input} ${inv('title')}`} value={f.title} maxLength={150}
              onChange={(e) => { set('title', e.target.value); if (isNew && !slugTouched) set('slug', slugify(e.target.value)); }} />
            <E k="title" />
          </label>
          <label className={s.field}><span>Mã đường dẫn</span>
            <input className={`${s.input} ${s.mono} ${inv('slug')}`} value={f.slug} readOnly={!isNew} onChange={(e) => { setSlugTouched(true); set('slug', e.target.value); }} />
            <E k="slug" />
          </label>
          <label className={s.field}><span>Mô tả ngắn</span>
            <textarea className={`${s.textarea} ${inv('summary')}`} value={f.summary} maxLength={500} onChange={(e) => set('summary', e.target.value)} />
            <E k="summary" />
          </label>
          <label className={s.field}><span>Mô tả công việc (mỗi dòng một ý)</span>
            <textarea className={`${s.textarea} ${inv('duties')}`} value={f.duties} onChange={(e) => set('duties', e.target.value)} />
            <E k="duties" />
          </label>
          <label className={s.field}><span>Yêu cầu (mỗi dòng một ý)</span>
            <textarea className={`${s.textarea} ${inv('requirements')}`} value={f.requirements} onChange={(e) => set('requirements', e.target.value)} />
            <E k="requirements" />
          </label>
        </section>

        <div style={{ display: 'grid', gap: 20, minWidth: 0 }}>
          <section className={s.card}>
            <label className={s.field}><span>Trạng thái</span>
              <select className={s.select} value={f.status} onChange={(e) => set('status', e.target.value)}>
                {Object.entries(JOB_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className={s.field}><span>Khối</span>
              <select className={`${s.select} ${inv('group')}`} value={f.group} onChange={(e) => set('group', e.target.value)}>
                {ROLES.map((r) => <option key={r.k} value={r.k}>{r.n}</option>)}
              </select>
            </label>
            <label className={s.field}><span>Thứ tự hiển thị (số nhỏ lên trước)</span>
              <input type="number" min={0} max={999} className={`${s.input} ${inv('order')}`} value={f.order} onChange={(e) => set('order', e.target.value)} />
            </label>
          </section>
          <section className={s.card}>
            <fieldset className={s.field} style={{ border: 0, padding: 0, margin: 0 }}>
              <span>Nơi làm việc</span>
              {locs === null ? <span className={s.hint}>Đang tải…</span> : (
                <div className={s.checks}>
                  {locs.map((l) => (
                    <label key={l.slug} className={s.check}>
                      <input type="checkbox" checked={f.location_slugs.includes(l.slug)}
                        onChange={(e) => set('location_slugs', e.target.checked ? [...f.location_slugs, l.slug] : f.location_slugs.filter((x) => x !== l.slug))} />
                      {l.name}{l.status === 'coming_soon' ? ' (sắp ra mắt)' : ''}
                    </label>
                  ))}
                  {locs.length === 0 && <span className={s.hint}>Chưa tải được danh sách điểm đến.</span>}
                </div>
              )}
              {errs.location_slugs && <span className={s.err}>{errs.location_slugs}</span>}
            </fieldset>
          </section>
          <section className={s.card}>
            <ImageField label="Ảnh vị trí" value={f.image} onChange={(v) => set('image', v)} error={errs.image} withFocal />
          </section>
        </div>
      </div>
    </form>
  );
}

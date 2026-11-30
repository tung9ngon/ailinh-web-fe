import { revalidatePath } from 'next/cache';
import { timingSafeEqual } from 'node:crypto';

/**
 * BE gọi sau khi lưu nội dung ở trang quản trị: làm mới ngay các trang đã dựng sẵn (plan FE mục 5).
 * POST {paths: ['/tin-tuc', …], layout?: true} kèm header x-revalidate-secret = REVALIDATE_SECRET (đặt giống bên backend).
 * Route này nằm trong app nên Next xử lý trước khi chuyển tiếp /api/* sang BE.
 */
export async function POST(req: Request) {
  const key = process.env.REVALIDATE_SECRET ?? '';
  const got = req.headers.get('x-revalidate-secret') ?? '';
  if (!key || got.length !== key.length || !timingSafeEqual(Buffer.from(got), Buffer.from(key))) {
    return Response.json({ error: { code: 'forbidden', message: 'Sai khoá' } }, { status: 403 });
  }
  const body = (await req.json().catch(() => ({}))) as { paths?: unknown; layout?: unknown };
  const paths = Array.isArray(body.paths) ? body.paths.filter((p): p is string => typeof p === 'string' && /^\/[a-z0-9/-]*$/.test(p)).slice(0, 20) : [];
  for (const p of paths) revalidatePath(p);
  // layout: cài đặt site, menu, SEO đổi → làm mới mọi trang
  if (body.layout === true) revalidatePath('/', 'layout');
  return Response.json({ revalidated: paths, layout: body.layout === true });
}

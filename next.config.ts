import type { NextConfig } from 'next';

// FE gọi /api/* cùng tên miền; Next chuyển tiếp sang BE Express (thư mục backend/).
const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:4000';
// Cổng Đối tác gọi thẳng ERPNext từ trình duyệt (cong-doi-tac/erp.ts) – CSP phải cho phép tên miền này.
const ERP_URL = process.env.NEXT_PUBLIC_ERP_URL ?? 'https://erp.ailinh.com.vn';

/*
 * Header bảo mật (GĐ B6, 24/11/2026). CSP chỉ bật ở bản build: bản dev của Next cần eval cho nạp lại nóng.
 * script-src phải có 'unsafe-inline': Next nhúng script khởi tạo trong HTML; dùng nonce thì mọi trang phải
 * dựng theo từng request, mất trang tĩnh + ISR. Trang không có iframe, không nạp tài nguyên từ tên miền ngoài.
 */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self' ${new URL(ERP_URL).origin}`,
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  // trình duyệt chỉ nhận HSTS qua HTTPS; chưa thêm includeSubDomains/preload vì chưa rà các tên miền con (vd erp.)
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
  ...(process.env.NODE_ENV === 'production' ? [{ key: 'Content-Security-Policy', value: csp }] : []),
];

const config: NextConfig = {
  turbopack: { root: process.cwd() }, // chạy lệnh từ thư mục frontend/
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${BACKEND_URL}/api/:path*` },
      { source: '/uploads/:path*', destination: `${BACKEND_URL}/uploads/:path*` }, // ảnh tải lên từ trang quản trị (TẠM lưu đĩa BE)
    ];
  },
};

export default config;

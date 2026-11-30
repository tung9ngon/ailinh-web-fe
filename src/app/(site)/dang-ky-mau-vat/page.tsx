import { pageMetadata } from '@/lib/content';
import MauVatView from './MauVatView';

export const generateMetadata = () => pageMetadata('dang-ky-mau-vat', 'Đăng ký mẫu vật');

// Trang Đăng ký mẫu vật – chuyển từ prototype dang-ky-mau-vat.html; gửi phiếu lên BE (POST /api/mau-vat/dang-ky).
export default function DangKyMauVat() {
  return <MauVatView />;
}

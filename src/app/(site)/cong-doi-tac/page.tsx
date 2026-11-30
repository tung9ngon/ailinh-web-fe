import { pageMetadata } from '@/lib/content';
import PortalView from './PortalView';

export const generateMetadata = () => pageMetadata('cong-doi-tac', 'Cổng Đối tác');

// Cổng Đối tác – chuyển từ prototype cong-doi-tac.html. Đăng nhập đi thẳng tới ERPNext từ trình duyệt;
// đại lý đặt hàng trong giao diện ERPNext, trang này chỉ dẫn link (chốt 21/11/2026).
export default function CongDoiTac() {
  return <PortalView />;
}

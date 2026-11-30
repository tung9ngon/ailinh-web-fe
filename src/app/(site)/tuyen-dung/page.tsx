import { getJobs, getPeople, getSite, pageMetadata } from '@/lib/content';
import TuyenDungView from './TuyenDungView';
import { locationOptions } from './data';

export const generateMetadata = () => pageMetadata('tuyen-dung', 'Tuyển dụng');
export const revalidate = 300; // khớp REVALIDATE trong lib/content (TẠM)

// Trang Tuyển dụng – chuyển từ prototype tuyen-dung.html. Vị trí đang mở và "Người Ái Linh" đọc từ BE;
// lỗi kết nối → null → khối tương ứng báo "đang cập nhật", không bao giờ hiện dữ liệu minh hoạ.
export default async function TuyenDung() {
  const [jobs, people, site] = await Promise.all([getJobs(), getPeople(), getSite()]);
  return <TuyenDungView jobs={jobs} people={people} locations={locationOptions(site?.locations ?? null)} />;
}

// Nội dung tĩnh – chép nguyên từ <script> của prototype dang-ky-mau-vat.html

export const MAX = 20; // số mẫu tối đa / phiếu
export type Kind = 'chip' | 'tam' | 'cat';
export const KINDS: [Kind, string][] = [['chip', 'Mẫu nhỏ'], ['tam', 'Mẫu tấm'], ['cat', 'Catalogue']];
export const QUICK = ['Melamine', 'Laminate', 'Acrylic', 'Veneer']; // dòng vật liệu An Cường; bấm để thêm catalogue tương ứng
export const ROLES = ['Đại lý', 'Xưởng sản xuất', 'Kiến trúc sư', 'Nhà thầu'];
export type Recv = 'sr' | 'kho' | 'ct';
export const RECV: [Recv, string, string][] = [
  ['sr', 'Showroom Bắc Ninh', 'Lạc Long Quân'],
  ['kho', 'Tổng kho', 'Thường Tín, Hà Nội'],
  ['ct', 'Gửi đến công trình', 'Phí giao báo khi xác nhận phiếu'],
];
export const KEY = 'alm-mau-vat-nhap'; // bản nháp trong localStorage
export const HOTLINE = '0943.8888.63';

export const kName = (k: string) => (KINDS.find((x) => x[0] === k) ?? KINDS[0])[1];

/** Màu ô mã mẫu theo mã (như prototype). */
export const tint = (c: string) => {
  let h = 0;
  for (const ch of c) h = (h * 31 + ch.charCodeAt(0)) % 997;
  return `hsl(${20 + (h % 28)} ${22 + (h % 20)}% ${30 + (h % 22)}%)`;
};

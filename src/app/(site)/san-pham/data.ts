// Dữ liệu trang Sản phẩm – chép nguyên từ <script> của prototype san-pham.html (bản 1794827433-e31a).

export type Lnk = { t: string; u: string; ai?: 1 };

const A = 'https://ancuong.com/';
const L = (t: string, u: string): Lnk => ({ t, u: A + u });

/** 1. Năm lớp – thứ tự như prototype; khi hiển thị đảo ngược (từ lõi lên). */
export const LAYERS: { k: 'acc' | 'cnc' | 'edge' | 'surf' | 'core'; t: string; d: string; l: Lnk[] }[] = [
  {
    k: 'acc', t: 'Phụ kiện và hoàn thiện',
    d: 'Bản lề, ray trượt, tay nắm và vật tư hoàn thiện quyết định món đồ dùng có êm, có bền sau hàng nghìn lần đóng mở.',
    l: [{ t: 'Phụ kiện Hettich', u: 'https://www.hettich.com/', ai: 1 }, { t: 'Phụ kiện Imundex', u: 'https://imundex.com.vn/', ai: 1 }, L('Keo', 'keo.html'), L('Decal', 'decal.html')],
  },
  {
    k: 'cnc', t: 'Gia công',
    d: 'Từ tấm phẳng thành cánh tủ có dáng: phào Shaker, vát tay nắm, Noline liền mạch, hoạ tiết 3D.',
    l: [L('Cánh Shaker', 'gia-cong-canh-shaker.html'), L('Cánh Luxform', 'canh-luxform.html'), L('Gia công 3D', 'gia-cong-3d.html'), L('Gia công Noline', 'gia-cong-noline.html'), L('Vát tay nắm', 'gia-cong-vat-tay-nam.html'), L('Profile Wrapping', 'profile-wrapping.html')],
  },
  {
    k: 'edge', t: 'Chỉ dán cạnh',
    d: 'Lớp mỏng nhất nhưng giữ cho mép ván không hút ẩm, không bong tróc, và cho đường cạnh đúng màu với bề mặt.',
    l: [L('Chỉ ABS', 'chi-abs.html'), L('Chỉ PVC', 'chi-dan-canh-pvc.html'), L('Nẹp nhôm U', 'nep-nhom-u.html')],
  },
  {
    k: 'surf', t: 'Bề mặt',
    d: 'Phần Quý khách nhìn thấy và chạm vào mỗi ngày. Từ melamine bền bỉ, acrylic bóng gương đến veneer vân gỗ thật.',
    l: [L('Melamine', 'melamine.html'), L('Laminate', 'laminate.html'), L('Acrylic', 'acrylic.html'), L('Veneer', 'veneer.html'), L('flexlaminate®', 'flex-laminate.html'), L('Luxform®', 'tam-luxform.html'), L('PPET / PVC', 'ppet-pvc.html'), L('Mặt top Compact', 'mat-top-compact.html')],
  },
  {
    k: 'core', t: 'Lõi ván',
    d: 'Phần không ai nhìn thấy, nhưng quyết định món đồ chịu lực, chịu ẩm và bền đến đâu. Chọn đúng lõi là chọn tuổi thọ.',
    l: [L('Lõi ván', 'loi-van.html'), L('Tấm chống cháy', 'tam-chong-chay.html'), L('Tấm chống cháy MGO', 'tam-mgo.html')],
  },
];

/** 2. Theo không gian */
export const ROOMS: { n: string; img: string; q: string; h: string; p: string; g: [string, Lnk[]][] }[] = [
  {
    n: 'Bếp', img: 'ailinh-showroom-an-cuong.jpg', q: 'Nơi chịu nhiệt, chịu ẩm, chịu va chạm nhiều nhất nhà', h: 'Bếp đẹp phải bền với khói, nước và thời gian',
    p: 'Cánh tủ acrylic hoặc laminate dễ lau chùi, mặt top Compact chịu nước, thêm thiết bị bếp và phụ kiện để mỗi ngăn kéo đóng êm.',
    g: [
      ['Vật liệu An Cường', [L('Acrylic', 'acrylic.html'), L('Laminate', 'laminate.html'), L('Mặt top Compact', 'mat-top-compact.html'), L('Cánh Shaker', 'gia-cong-canh-shaker.html'), L('Gia công Noline', 'gia-cong-noline.html')]],
      ['Hoàn thiện', [{ t: 'Thiết bị bếp Malloca', u: 'https://malloca.com/', ai: 1 }, { t: 'Phụ kiện Hettich', u: 'https://www.hettich.com/', ai: 1 }]],
    ],
  },
  {
    n: 'Phòng khách', img: 'ailinh-slide-1.jpg', q: 'Không gian đón khách và thể hiện gu của gia chủ', h: 'Một bức vách đủ làm nên cá tính căn nhà',
    p: 'Tấm ốp vách 3D, lambri, tấm wall – ceiling cho chiều sâu; sàn gỗ và veneer cho cảm giác ấm của gỗ tự nhiên.',
    g: [['Vật liệu An Cường', [L('Tấm ốp vách 3D', 'tam-op-vach-3d.html'), L('Tấm Lambri', 'tam-lambri.html'), L('Tấm Wall – Ceiling', 'tam-wall-ceiling.html'), L('Sàn gỗ Laminate', 'san-go.html'), L('Veneer', 'veneer.html'), L('Tấm ốp PrimeOak®', 'tam-op-primeoak.html')]]],
  },
  {
    n: 'Phòng ngủ', img: 'ailinh-slide-3.jpg', q: 'Riêng tư, yên tĩnh, an toàn cho cả gia đình', h: 'Êm từ bề mặt, yên từ âm thanh',
    p: 'Tủ áo melamine hoặc Luxform® hiệu ứng da và vải, sàn gỗ ấm chân, cửa nội thất và tấm tiêu âm cho giấc ngủ trọn vẹn.',
    g: [['Vật liệu An Cường', [L('Melamine', 'melamine.html'), L('Luxform®', 'tam-luxform.html'), L('Sàn gỗ Laminate', 'san-go.html'), L('Cửa gỗ nội thất', 'cua-noi-that.html'), L('Tấm Acoustic', 'tam-acoustic.html')]]],
  },
  {
    n: 'Văn phòng & thương mại', img: 'ailinh-slide-2.jpg', q: 'Công trình đông người, tiêu chuẩn cao', h: 'Đẹp, đồng bộ và đạt yêu cầu an toàn',
    p: 'Tấm chống cháy, tấm tiêu âm cho phòng họp, mặt Compact cho khu vệ sinh và quầy, cửa khung siêu mỏng cho không gian hiện đại.',
    g: [
      ['Vật liệu An Cường', [L('Tấm chống cháy', 'tam-chong-chay.html'), L('Tấm chống cháy MGO', 'tam-mgo.html'), L('Tấm Acoustic', 'tam-acoustic.html'), L('Mặt top Compact', 'mat-top-compact.html'), L('Cửa khung siêu mỏng', 'cua-khung.html')]],
      ['Hoàn thiện', [{ t: 'Thiết bị điện Schneider', u: 'https://www.se.com/vn/vi/', ai: 1 }]],
    ],
  },
  {
    n: 'Ngoài trời', img: 'ailinh-banner-troi-xanh.jpg', q: 'Mặt tiền, ban công, sân vườn', h: 'Vẻ đẹp của gỗ, sức bền cho nắng mưa',
    p: 'Tấm ván và tấm trang trí ngoài trời, cửa gỗ ngoại thất, tấm 2D WPB chịu nước cho những bề mặt tiếp xúc thời tiết.',
    g: [['Vật liệu An Cường', [L('Tấm ván ngoài trời', 'tam-van-ngoai-troi.html'), L('Tấm trang trí ngoài trời', 'tam-trang-tri-ngoai-troi.html'), L('Cửa gỗ ngoại thất', 'cua-go-ngoai-that.html'), L('Tấm 2D WPB', 'tam-2d-wpb.html')]]],
  },
];

/** 3. Masterpiece */
export const MP: Lnk[] = [
  L('Sàn gỗ kỹ thuật PrimeOak®', 'san-go-ky-thuat-primeoak.html'), L('Tấm ốp PrimeOak®', 'tam-op-primeoak.html'), L('Ván PrimeOak®', 'van-tho-primeoak.html'),
  L('Cánh cabinet PrimeOak®', 'canh-cabinet-primeoak.html'), L('Cửa nội thất PrimeOak®', 'cua-noi-that-primeoak.html'), L('Embossed Veneer', 'embossed-veneer.html'),
];

/** 4. Danh mục */
export const CAT: [string, Lnk[]][] = [
  ['Vật liệu nội thất', [L('Melamine', 'melamine.html'), L('Laminate', 'laminate.html'), L('Acrylic', 'acrylic.html'), L('Veneer', 'veneer.html'), L('flexlaminate®', 'flex-laminate.html'), L('Luxform®', 'tam-luxform.html'), L('PPET / PVC', 'ppet-pvc.html'), L('Mặt top (Compact)', 'mat-top-compact.html'), L('Lõi ván', 'loi-van.html')]],
  ['Tấm trang trí', [L('Tấm 2D MDF', 'tam-2d-mdf.html'), L('Tấm 2D WPB', 'tam-2d-wpb.html'), L('Tấm 3D Embossed thô', '3de-tho.html'), L('Tấm 3D Embossed', '3d-embossed.html'), L('Tấm ốp vách 3D', 'tam-op-vach-3d.html'), L('Tấm Acoustic', 'tam-acoustic.html'), L('Tấm Wall – Ceiling', 'tam-wall-ceiling.html'), L('Tấm Lambri', 'tam-lambri.html')]],
  ['Masterpiece Series', MP],
  ['Sàn gỗ công nghiệp', [L('Sàn gỗ Laminate', 'san-go.html'), L('Phụ kiện sàn gỗ', 'phu-kien-san-go.html')]],
  ['Cửa gỗ công nghiệp', [L('Cửa gỗ nội thất', 'cua-noi-that.html'), L('Cửa gỗ ngoại thất', 'cua-go-ngoai-that.html'), L('Cửa khung siêu mỏng', 'cua-khung.html')]],
  ['Sản phẩm gia công', [L('Cánh Shaker', 'gia-cong-canh-shaker.html'), L('Cánh Luxform', 'canh-luxform.html'), L('Gia công 3D', 'gia-cong-3d.html'), L('Gia công Noline', 'gia-cong-noline.html'), L('Gia công vát tay nắm', 'gia-cong-vat-tay-nam.html'), L('Profile Wrapping', 'profile-wrapping.html')]],
  ['Vật liệu ngoại thất', [L('Tấm ván ngoài trời', 'tam-van-ngoai-troi.html'), L('Tấm trang trí ngoài trời', 'tam-trang-tri-ngoai-troi.html')]],
  ['Vật liệu đặc biệt', [L('Tấm chống cháy', 'tam-chong-chay.html'), L('Tấm chống cháy MGO', 'tam-mgo.html')]],
  ['Chỉ dán cạnh', [L('Chỉ ABS', 'chi-abs.html'), L('Chỉ PVC', 'chi-dan-canh-pvc.html'), L('Nẹp nhôm U', 'nep-nhom-u.html')]],
  ['Sản phẩm hỗ trợ', [L('Decal', 'decal.html'), L('Keo', 'keo.html')]],
];

/**
 * 6. Thương hiệu – dữ liệu từ DB `brands` (quản trị → Thương hiệu: logo, mô tả, website).
 * Ở đây chỉ còn thứ tự và chiều cao logo theo prototype, khoá theo slug; thương hiệu mới xếp sau.
 */
export const BRAND_LOOK: Record<string, { h?: string }> = {
  malloca: { h: '52px' },
  hettich: { h: '58px' },
  imundex: { h: '34px' },
  schneider: { h: '48px' },
  aconcept: {},
};
export const BRAND_H_DEFAULT = '48px';
/** An Cường có các khối riêng trên trang nên không lặp ở lưới thương hiệu (như prototype) */
export const BRAND_SKIP = ['ancuong'];

/** Bỏ dấu tiếng Việt để tìm kiếm (như prototype). */
export const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');

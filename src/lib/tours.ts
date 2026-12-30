export type Duration = "1" | "2" | "3";
export type Scenery = "summit" | "water" | "forest";

export type Tour = {
  slug: string;
  name: string;
  /** Độ cao đỉnh (m). Bỏ trống với các cung không có đỉnh. */
  peak?: number;
  duration: Duration;
  durationLabel: string;
  difficulty: number;
  price: number;
  /** Giá gốc, chỉ điền khi thật sự giảm giá. */
  oldPrice?: number;
  tag?: string;
  area: string;
  /** Số km đi bộ mỗi ngày trek. */
  dailyKm?: number[];
  totalKm?: number;
  scenery: Scenery;
  summary: string;
  about: string;
  advice: string;
  /** Toạ độ gần đúng của đỉnh, dùng để lấy dự báo thời tiết. */
  coords?: [number, number];
};

/**
 * Giá, độ khó và quãng đường đang là số liệu THAM KHẢO theo mặt bằng tour cùng cung.
 * Hãy sửa lại theo giá và lịch của Trekk Shot trước khi mở bán.
 */
export const tours: Tour[] = [
  {
    slug: "lao-than", name: "Lảo Thẩn", peak: 2860, duration: "2", durationLabel: "2N2Đ", difficulty: 5, price: 2700000, tag: "Hợp người mới",
    area: "Y Tý, Lào Cai", dailyKm: [6, 10], scenery: "summit", coords: [22.627, 103.606],
    summary: "Đường thoáng, dốc vừa, nhiều chỗ ngắm mây. Chuyến đầu tiên dễ chịu nhất trên độ cao 2.800m.",
    about: "Lảo Thẩn đứng riêng một góc ở Y Tý nên tầm nhìn mở gần như suốt đường lên. Ngày đầu đi 6km tới lán, sáng hôm sau dậy sớm lên đỉnh đón bình minh rồi xuống núi.",
    advice: "Cung này ít bóng cây, nắng và gió đều mạnh. Mang mũ, kem chống nắng và một áo gió, kể cả khi dưới Hà Nội đang ấm.",
  },
  {
    slug: "ta-chi-nhu", name: "Tà Chì Nhù", peak: 2979, duration: "2", durationLabel: "2N2Đ", difficulty: 7, price: 2700000, tag: "Kinh điển",
    area: "Trạm Tấu, Yên Bái (cũ)", dailyKm: [8, 12], scenery: "summit", coords: [21.563, 104.289],
    summary: "Sống lưng đồi cỏ kéo dài trên mây. Mùa thu có hoa chi pâu tím phủ sườn núi.",
    about: "Phần lớn đường lên Tà Chì Nhù đi trên những triền cỏ trống, nhìn được cả đoạn đã qua lẫn đoạn sắp tới. Ngày hai dài hơn vì vừa lên đỉnh vừa xuống tận chân núi.",
    advice: "Đường không khó nhưng dốc đều và phơi nắng. Tập leo cầu thang vài tuần trước chuyến đi sẽ giúp đầu gối bạn nhiều lúc xuống núi.",
  },
  {
    slug: "fansipan", name: "Fansipan", peak: 3143, duration: "2", durationLabel: "2N2Đ", difficulty: 7, price: 3000000, tag: "Xe giường nằm",
    area: "Sa Pa, Lào Cai", dailyKm: [6, 12], scenery: "summit", coords: [22.303, 103.775],
    summary: "Đi bộ lên nóc nhà Đông Dương qua rừng già và những đoạn sống núi có thang.",
    about: "Có cáp treo, nhưng đi bộ mới thấy Fansipan đổi khác theo từng tầng: rừng ẩm, trúc lùn, rồi đá trơ. Đêm ngủ ở lán giữa đường, sáng hôm sau lên cột mốc 3.143m.",
    advice: "Có nhiều đoạn dốc đá cao. Bạn cần thể lực ổn định và không quá sợ độ cao.",
  },
  {
    slug: "ngu-chi-son", name: "Ngũ Chỉ Sơn", peak: 2858, duration: "2", durationLabel: "2N2Đ", difficulty: 8, price: 3000000, tag: "Xe giường nằm",
    area: "Tam Đường, Lai Châu", dailyKm: [5, 7], scenery: "summit", coords: [22.378, 103.703],
    summary: "Năm ngón đá dựng đứng, quãng đường ngắn nhưng nhiều đoạn thang và dây.",
    about: "Chỉ 12km cho cả chuyến, nhưng gần như mét nào cũng dốc. Đoạn cuối men theo vách đá bằng thang và dây hỗ trợ, đổi lại là tầm nhìn thẳng xuống thung lũng.",
    advice: "Không hợp với người sợ độ cao. Dùng giày có đế bám tốt và găng tay vải nhám để bám dây.",
  },
  {
    slug: "tay-con-linh", name: "Tây Côn Lĩnh", peak: 2427, duration: "1", durationLabel: "Trong ngày", difficulty: 7, price: 2200000, tag: "Cung mới",
    area: "Vị Xuyên, Hà Giang (cũ)", dailyKm: [14], scenery: "summit", coords: [22.805, 104.807],
    summary: "Nóc nhà vùng Đông Bắc, lên và xuống trong một ngày giữa rừng rêu phủ kín.",
    about: "Rừng nguyên sinh che gần hết đường đi, thân cây bọc rêu, sương xuống là đổi hẳn không khí. 14km trong một ngày đòi hỏi nhịp đi đều từ sáng sớm.",
    advice: "Đường ẩm và trơn gần như quanh năm. Mang gậy và một đôi tất dự phòng.",
  },
  {
    slug: "ta-chi-nhu-nam-nghiep", name: "Tà Chì Nhù (Nậm Nghiệp)", peak: 2979, duration: "2", durationLabel: "2N2Đ", difficulty: 5, price: 2700000, tag: "Hợp người mới",
    area: "Nậm Nghiệp, Sơn La", dailyKm: [7, 9], scenery: "summit", coords: [21.563, 104.289],
    summary: "Cùng đỉnh Tà Chì Nhù nhưng lên từ hướng Nậm Nghiệp, thoai thoải và ngắn hơn.",
    about: "Xuất phát từ bản Nậm Nghiệp, nơi có những cây sơn tra cổ nở trắng vào mùa xuân. Hướng này lên cao từ từ, phù hợp nếu bạn muốn chạm mốc gần 3.000m lần đầu.",
    advice: "Đoạn xe vào bản khá xóc. Nếu hay say xe, chuẩn bị thuốc trước.",
  },
  {
    slug: "lung-cung", name: "Lùng Cúng", peak: 2913, duration: "2", durationLabel: "2N2Đ", difficulty: 6, price: 2700000, tag: "Kinh điển",
    area: "Mù Cang Chải, Yên Bái (cũ)", dailyKm: [10, 6], scenery: "forest", coords: [21.86, 104.19],
    summary: "Đi qua bản người Mông, ruộng bậc thang rồi vào rừng táo mèo, đỗ quyên.",
    about: "Lùng Cúng còn khá vắng. Đường đi đổi cảnh liên tục, từ nương ruộng quanh bản tới rừng già, và kết thúc ở một đỉnh cỏ nhìn ra bốn phía.",
    advice: "Ngày đầu dài 10km nên giữ sức ở nửa đầu. Buổi tối trên lán lạnh sâu, nên có áo giữ nhiệt.",
  },
  {
    slug: "phu-sa-phin", name: "Phu Sa Phìn", peak: 2868, duration: "2", durationLabel: "2N2Đ", difficulty: 7, price: 2800000,
    area: "Trạm Tấu, Yên Bái (cũ)", dailyKm: [8, 8], scenery: "forest", coords: [21.56, 104.35],
    summary: "Rừng già rậm, cây cổ thụ lớn và một lán nghỉ nhìn thẳng ra biển mây.",
    about: "Còn gọi là Tà Xùa hướng Trạm Tấu. Phần lớn đường đi nằm dưới tán rừng nên mát, cho tới khi ra sống núi thì tầm nhìn mở bung.",
    advice: "Có nhiều rễ cây và đoạn trơn sau mưa. Giày cổ cao sẽ đỡ mỏi cổ chân.",
  },
  {
    slug: "sa-mu", name: "Sa Mu - U Bò", peak: 2756, duration: "2", durationLabel: "2N2Đ", difficulty: 7.5, price: 2800000,
    area: "Bắc Yên, Sơn La", dailyKm: [8, 10], scenery: "forest", coords: [21.36, 104.4],
    summary: "Rừng đặc dụng với pơ mu, sa mu cổ thụ. Càng lên cao rêu càng dày.",
    about: "Đây là cung dành cho người mê rừng hơn mê đỉnh. Những thân cây vài người ôm phủ rêu và dương xỉ, ánh sáng lọt xuống rất đẹp vào đầu buổi sáng.",
    advice: "Trong rừng ẩm và tối nhanh. Luôn để đèn đội đầu ở ngăn dễ lấy.",
  },
  {
    slug: "nhiu-co-san", name: "Nhìu Cồ San", peak: 2965, duration: "2", durationLabel: "2N2Đ", difficulty: 8, price: 2700000,
    area: "Bát Xát, Lào Cai", dailyKm: [7, 13], scenery: "summit", coords: [22.55, 103.58],
    summary: "Đường đá cổ Pavi, thác nước và đoạn sống núi hun hút gió trước khi lên đỉnh.",
    about: "Cung đi chạm một phần đường đá cổ Pavi có từ đầu thế kỷ trước, qua suối và thác rồi mới lên sống núi. Ngày hai dài 13km nên đoàn xuất phát khi trời còn tối.",
    advice: "Ngày hai rất dài. Hãy chắc rằng bạn đã đi bộ được 10km liên tục trước chuyến đi.",
  },
  {
    slug: "nui-muoi", name: "Núi Muối", peak: 2215, duration: "2", durationLabel: "2N2Đ", difficulty: 6, price: 2700000, tag: "Săn mây",
    area: "Sàng Ma Sáo, Lào Cai", dailyKm: [8, 8], scenery: "summit", coords: [22.52, 103.6],
    summary: "Chặng đầu của Ky Quan San, dừng ở lán 2.215m để ngắm trọn hoàng hôn và bình minh.",
    about: "Bạn đi phần đẹp nhất của cung Ky Quan San mà không cần lên tới chóp. Lán nằm ngay trên sống núi nên chỉ cần bước ra cửa là thấy mây.",
    advice: "Sống núi gió lớn vào ban đêm. Mang bịt tai và áo khoác dày.",
  },
  {
    slug: "putaleng-2n", name: "Putaleng (2 ngày)", peak: 3049, duration: "2", durationLabel: "2N2Đ", difficulty: 8, price: 3000000, tag: "Xe giường nằm",
    area: "Tam Đường, Lai Châu", dailyKm: [8, 8], scenery: "forest", coords: [22.42, 103.6],
    summary: "Bản rút gọn của Putaleng cho người khoẻ, qua rừng đỗ quyên cổ thụ.",
    about: "Putaleng là một trong những đỉnh cao nhất cả nước và là vương quốc đỗ quyên vào tháng ba, tháng tư. Lịch hai ngày đi nhanh và dốc hơn lịch ba ngày.",
    advice: "Chỉ nên chọn lịch hai ngày nếu bạn đã đi ít nhất một đỉnh khác.",
  },
  {
    slug: "ta-lien-son", name: "Tả Liên Sơn & Răng Cưa", peak: 2996, duration: "2", durationLabel: "2N3Đ", difficulty: 8.5, price: 3300000, tag: "Xe giường nằm",
    area: "Tam Đường, Lai Châu", dailyKm: [8, 8], scenery: "forest", coords: [22.44, 103.56],
    summary: "Rừng cổ tích rậm rêu, thêm sống núi Răng Cưa nhọn hoắt cho người thích thử thách.",
    about: "Tả Liên nổi tiếng vì khu rừng gần như nguyên vẹn với phong, đỗ quyên và rêu dày. Lịch này nối thêm Răng Cưa, một dải đá lởm chởm nhìn thẳng xuống Lai Châu.",
    advice: "Răng Cưa có đoạn hẹp. Khi mưa to, leader có thể bỏ phần này để giữ an toàn.",
  },
  {
    slug: "can-chu", name: "Can - Chu", peak: 2751, duration: "2", durationLabel: "2N2Đ", difficulty: 9, price: 3200000,
    area: "Sơn Bình, Lai Châu", dailyKm: [8, 10], scenery: "summit", coords: [22.36, 103.68],
    summary: "Hai đỉnh liền nhau trong một chuyến, dốc gắt và ít người đi.",
    about: "Lên một đỉnh, xuống yên ngựa, rồi lại lên đỉnh thứ hai. Can - Chu dành cho người đã quen balo và muốn một cung còn hoang.",
    advice: "Yêu cầu đã có kinh nghiệm trekking. Leader sẽ hỏi kỹ thể lực của bạn trước khi nhận.",
  },
  {
    slug: "ky-quan-san", name: "Ky Quan San", peak: 3046, duration: "3", durationLabel: "3N3Đ", difficulty: 8.5, price: 3500000, tag: "Kinh điển",
    area: "Bát Xát, Lào Cai", dailyKm: [7, 12, 7], scenery: "summit", coords: [22.506, 103.589],
    summary: "Bạch Mộc Lương Tử: sống núi dài, đêm nhiều sao và bình minh ở Núi Muối.",
    about: "Ba ngày cho phép đi chậm hơn trên một trong những sống núi đẹp nhất phía Bắc. Trời quang, dải Ngân Hà nhìn thấy bằng mắt thường ngay trước cửa lán.",
    advice: "Ngày hai là ngày nặng nhất, khoảng 12km. Gửi bớt đồ cho porter để giữ chân.",
  },
  {
    slug: "putaleng-3n", name: "Putaleng (3 ngày)", peak: 3049, duration: "3", durationLabel: "3N3Đ", difficulty: 9, price: 3800000,
    area: "Tam Đường, Lai Châu", dailyKm: [12, 8, 6], scenery: "forest", coords: [22.42, 103.6],
    summary: "Đủ thời gian để đi hết các tầng rừng, suối đá và đồi đỗ quyên của Putaleng.",
    about: "Lịch ba ngày đi vòng, xuống khác đường lên nên không lặp cảnh. Mùa đỗ quyên nở, cánh hoa phủ kín cả lối đi.",
    advice: "Tổng 26km với balo. Tập đi bộ có tải khoảng 5kg trước khi đi một tháng.",
  },
  {
    slug: "nam-kang-ho-tao", name: "Nam Kang Ho Tao", peak: 2881, duration: "3", durationLabel: "3N3Đ", difficulty: 10, price: 4300000, tag: "Khó nhất",
    area: "Giáp ranh Lào Cai và Lai Châu", dailyKm: [9, 10, 9], scenery: "summit", coords: [22.075, 103.938],
    summary: "Suối, vách đá, dây và thang. Cung khó nhất trong danh sách.",
    about: "Nam Kang Ho Tao không cao nhất nhưng luôn được nhắc tới đầu tiên khi nói về độ khó. Đường băng suối nhiều lần, có đoạn vách phải bám dây và rất dễ lạc nếu không có người dẫn.",
    advice: "Chỉ nhận người đã hoàn thành ít nhất vài đỉnh từ 8/10 trở lên. Không đi khi có dự báo mưa lớn.",
  },
  {
    slug: "can-chu-mieu", name: "Can - Chu - Miêu", peak: 2751, duration: "3", durationLabel: "3N3Đ", difficulty: 10, price: 4300000, tag: "Khó nhất",
    area: "Sơn Bình, Lai Châu", dailyKm: [10, 8, 11], scenery: "summit", coords: [22.36, 103.68],
    summary: "Ba đỉnh liên tiếp, 29km và rất ít đoạn bằng.",
    about: "Bản đầy đủ của Can - Chu với đỉnh thứ ba. Ngày cuối dài nhất, đúng lúc chân đã mỏi, nên đây là bài kiểm tra ý chí nhiều như thể lực.",
    advice: "Dành cho người đã đi nhiều cung khó. Porter riêng là lựa chọn đáng cân nhắc.",
  },
  {
    slug: "ham-lon", name: "Hàm Lợn", peak: 462, duration: "1", durationLabel: "Trong ngày", difficulty: 3, price: 100000, tag: "Gần Hà Nội",
    area: "Sóc Sơn, Hà Nội", dailyKm: [8], scenery: "forest", coords: [21.31, 105.79],
    summary: "Đỉnh cao nhất Hà Nội trước khi mở rộng, cách trung tâm khoảng 40km. Hợp để tập chân.",
    about: "Đi sáng về chiều, rừng thông và hồ dưới chân núi. Kinh điển Hàm Lợn để thử giày và thử sức trước chuyến Tây Bắc đầu tiên.",
    advice: "Mùa hè nắng gắt, mang ít nhất 2 lít nước mỗi người.",
  },
  {
    slug: "ham-lon-suoi", name: "Hàm Lợn - Suối", peak: 462, duration: "1", durationLabel: "Trong ngày", difficulty: 5, price: 150000, tag: "Mùa hè",
    area: "Sóc Sơn, Hà Nội", dailyKm: [8], scenery: "water", coords: [21.31, 105.79],
    summary: "Vẫn là Hàm Lợn nhưng lên theo lòng suối, mát và phải leo trèo nhiều hơn.",
    about: "Đường suối đi qua các bậc đá và vũng nước, vui hơn đường mòn nhưng cũng cần khéo chân hơn.",
    advice: "Mang giày chịu ướt và túi chống nước cho điện thoại. Không đi suối khi trời mưa.",
  },
  {
    slug: "cua-tu", name: "Cửa Tử", duration: "1", durationLabel: "Trong ngày", difficulty: 5, price: 900000, tag: "Mùa hè",
    area: "Đại Từ, Thái Nguyên", dailyKm: [3], scenery: "water",
    summary: "Đi ngược suối dưới chân Tam Đảo, trượt máng đá và tắm thác.",
    about: "Chỉ khoảng 3km nhưng gần như lúc nào cũng ở dưới nước: lội, bơi, trượt máng đá tự nhiên rồi nghỉ ở chân thác.",
    advice: "Mặc áo phao suốt các đoạn sâu. Không đi vào ngày mưa hoặc ngay sau mưa lớn.",
  },
  {
    slug: "da-giang", name: "Đà Giang", duration: "1", durationLabel: "Trong ngày", difficulty: 4, price: 950000, tag: "Mùa hè",
    area: "Hoà Bình (cũ)", scenery: "water",
    summary: "Một ngày đổi gió với hang động và hồ nước xanh giữa núi đá.",
    about: "Lịch nhẹ, kết hợp đi bộ ngắn, thăm hang và bơi hồ. Hợp với nhóm bạn hoặc gia đình muốn ra khỏi thành phố mà không phải leo dốc nhiều.",
    advice: "Mang đồ bơi, khăn và một bộ đồ khô để thay.",
  },
  {
    slug: "na-hang", name: "Na Hang - Thác Nặm Me", duration: "2", durationLabel: "2N1Đ", difficulty: 3, price: 2400000, tag: "Mùa hè",
    area: "Lâm Bình, Tuyên Quang", scenery: "water",
    summary: "Thuyền giữa lòng hồ, núi đá dựng hai bên và thác nhiều tầng trong rừng.",
    about: "Cung nhẹ nhất trong các tour nhiều ngày. Phần lớn thời gian ở trên thuyền và quanh hồ, thêm một đoạn đi bộ vào thác Nặm Me.",
    advice: "Hợp cả người lớn tuổi. Mang mũ rộng vành vì trên thuyền nắng.",
  },
  {
    slug: "hang-e", name: "Hang E - Quảng Bình", duration: "1", durationLabel: "1N2Đ", difficulty: 5, price: 3300000, tag: "Xe giường nằm",
    area: "Phong Nha, Quảng Bình (cũ)", scenery: "water",
    summary: "Bơi theo dòng sông ngầm màu ngọc trong vùng lõi Phong Nha.",
    about: "Đi bộ qua rừng tới cửa hang rồi bơi vào trong với áo phao và đèn đội đầu. Nước mát quanh năm và trong đến mức nhìn thấy đáy.",
    advice: "Cần biết giữ bình tĩnh dưới nước và trong không gian tối. Bơi giỏi không bắt buộc.",
  },
  {
    slug: "ba-vi", name: "Vườn quốc gia Ba Vì", duration: "1", durationLabel: "Trong ngày", difficulty: 3, price: 700000, tag: "Gần Hà Nội",
    area: "Ba Vì, Hà Nội", totalKm: 10, scenery: "forest",
    summary: "Rừng thông, phế tích phủ rêu và không khí mát hơn hẳn dưới phố.",
    about: "Khoảng 10km đi bộ nhẹ trong rừng quốc gia. Đường dễ, nhiều chỗ nghỉ, hợp cho buổi đầu tiên thử đi bộ đường dài.",
    advice: "Trên núi hay có sương và mưa nhỏ. Mang theo áo mưa mỏng.",
  },
];

export const getTour = (slug: string) => tours.find((t) => t.slug === slug);

/** Mỗi đỉnh một mục (bỏ các tour trùng đỉnh), xếp từ cao xuống thấp. */
export const peaks = tours
  .filter((t): t is Tour & { peak: number; coords: [number, number] } => !!t.peak && !!t.coords)
  .filter((t, i, all) => all.findIndex((o) => o.peak === t.peak && o.coords[0] === t.coords[0]) === i)
  .sort((a, b) => b.peak - a.peak);

export const peakLabel = (name: string) => name.replace(/ \(.*\)$/, "");
export const vnd = (n: number) => n.toLocaleString("vi-VN") + "đ";
export const metres = (n: number) => n.toLocaleString("vi-VN") + "m";
export const distance = (t: Tour) => t.totalKm ?? t.dailyKm?.reduce((a, b) => a + b, 0);
export const level = (d: number) => (d <= 5 ? "easy" : d <= 7.5 ? "medium" : "hard");
export const levelLabel = { easy: "Nhẹ nhàng", medium: "Vừa sức", hard: "Thử thách" } as const;

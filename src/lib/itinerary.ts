import type { Tour } from "./tours";

export type Day = { label: string; title: string; km?: number; steps: [string, string][] };

/** Lịch trình khung theo số ngày. Giờ giấc là dự kiến, sửa tại đây khi có lịch chính thức. */
export function itinerary(t: Tour): Day[] {
  const km = t.dailyKm ?? [];
  const place = t.area.replace(" (cũ)", "");
  if (t.scenery === "water" && t.duration === "1" && !t.durationLabel.includes("Đ"))
    return [
      {
        label: "Trong ngày", title: `Hà Nội - ${t.name} - Hà Nội`, km: km[0],
        steps: [
          ["Sáng sớm", `Đón khách tại Hà Nội, đi ${place}.`],
          ["Giữa buổi sáng", "Nhận áo phao, nghe hướng dẫn an toàn rồi bắt đầu đi."],
          ["Trưa", "Nghỉ và ăn trưa bên bờ nước."],
          ["Chiều", "Tắm, thay đồ khô và lên xe về Hà Nội."],
        ],
      },
    ];
  if (t.slug === "hang-e")
    return [
      { label: "Đêm 1", title: "Hà Nội - Phong Nha", steps: [["Tối", "Lên xe giường nằm tại Hà Nội."]] },
      {
        label: "Ngày 1", title: "Khám phá Hang E",
        steps: [
          ["Sáng", "Ăn sáng, nhận đồ bảo hộ, đi bộ qua rừng tới cửa hang."],
          ["Trưa", "Bơi hang, sau đó ăn trưa."],
          ["Chiều tối", "Tắm rửa, ăn tối rồi lên xe về Hà Nội qua đêm."],
        ],
      },
    ];
  if (t.slug === "na-hang")
    return [
      { label: "Ngày 1", title: "Hà Nội - Lâm Bình", steps: [["Sáng", "Khởi hành từ Hà Nội."], ["Chiều", "Nhận homestay, dạo quanh bản và lòng hồ."], ["Tối", "Ăn tối cùng đoàn."]] },
      { label: "Ngày 2", title: "Thác Nặm Me - Hà Nội", steps: [["Sáng", "Đi thuyền và đi bộ vào thác."], ["Trưa", "Ăn trưa, nghỉ ngơi."], ["Chiều", "Lên xe về Hà Nội."]] },
    ];
  if (t.duration === "1")
    return [
      {
        label: "Trong ngày", title: t.peak ? `Lên đỉnh ${t.name}` : t.name, km: km[0] ?? t.totalKm,
        steps: [
          ["Sáng sớm", t.slug === "tay-con-linh" ? "Đoàn đã di chuyển từ Hà Nội đêm trước, ăn sáng rồi vào điểm trek." : `Đón khách tại Hà Nội, đi ${place}.`],
          ["Buổi sáng", "Khởi động, chia nhóm và bắt đầu đi."],
          ["Trưa", t.peak ? "Lên đỉnh, chụp ảnh và ăn trưa." : "Nghỉ và ăn trưa giữa rừng."],
          ["Chiều", "Xuống núi, lên xe về Hà Nội."],
        ],
      },
    ];
  const days: Day[] = [
    { label: "Đêm trước", title: `Hà Nội - ${place}`, steps: [["Buổi tối", "Tập trung tại Hà Nội, lên xe."], ["Đêm", "Nghỉ tại homestay hoặc trên xe giường nằm, tuỳ tour."]] },
    {
      label: "Ngày 1", title: "Vào rừng, lên lán", km: km[0],
      steps: [["Sáng", "Ăn sáng, gửi đồ cho porter, đi tới điểm trek."], ["Trưa", "Ăn trưa trên đường."], ["Chiều", "Tới lán, nghỉ ngơi và ngắm hoàng hôn nếu trời quang."], ["Tối", "Ăn tối quanh bếp lửa, ngủ sớm."]],
    },
  ];
  if (t.duration === "3") {
    days.push({
      label: "Ngày 2", title: `Lên đỉnh ${t.name.replace(/ \(.*\)/, "")}`, km: km[1],
      steps: [["Trước bình minh", "Dậy sớm, ăn nhẹ rồi lên đường."], ["Trong ngày", "Lên đỉnh, chụp ảnh và nghỉ."], ["Chiều", "Về lán nghỉ đêm thứ hai."]],
    });
    days.push({ label: "Ngày 3", title: "Xuống núi, về Hà Nội", km: km[2], steps: [["Sáng", "Ăn sáng, xuống núi."], ["Chiều", "Tắm rửa, thay đồ, lên xe."], ["Đêm", "Về tới Hà Nội."]] });
  } else
    days.push({
      label: "Ngày 2", title: "Đỉnh núi, rồi về Hà Nội", km: km[1],
      steps: [["Trước bình minh", "Dậy sớm, ăn nhẹ và lên đỉnh."], ["Sáng", "Chụp ảnh trên đỉnh rồi xuống núi."], ["Trưa", "Ăn trưa, tắm rửa, thay đồ."], ["Tối", "Ăn tối trên đường, về tới Hà Nội trong đêm."]],
    });
  return days;
}

export const included = (t: Tour) =>
  t.price < 500000
    ? ["Leader dẫn đường", "Nước uống", "Hướng dẫn chuẩn bị trước chuyến đi"]
    : [
        "Xe đưa đón khứ hồi từ Hà Nội",
        ...(t.duration === "1" ? [] : ["Chỗ ngủ tại lán hoặc homestay"]),
        "Các bữa chính theo lịch trình, có suất chay nếu báo trước",
        "Leader đi cùng đoàn và porter mang đồ chung",
        "Bảo hiểm du lịch",
      ];

export const excluded = ["Chi tiêu cá nhân và ăn uống ở trạm dừng", "Thuê porter riêng", "Phòng riêng, nếu có yêu cầu"];

export const packing = (t: Tour) => [
  t.scenery === "water" ? "Giày chịu ướt, đế bám" : "Giày trekking đã đi quen chân",
  t.scenery === "water" ? "Đồ bơi và một bộ đồ khô" : "Áo giữ nhiệt, áo khoác gió",
  "Áo mưa mỏng, túi chống nước",
  ...(t.duration === "1" ? ["Mũ, kem chống nắng"] : ["Đèn đội đầu, sạc dự phòng"]),
  "Thuốc cá nhân",
  "Giấy tờ tuỳ thân",
];

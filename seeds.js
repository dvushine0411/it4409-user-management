const users = [
  // 1. Bản thân ở vị trí đầu tiên
  { name: "Vũ Đình Dũng", age: 21, email: "dung.vd235308@sis.hust.edu.vn", address: "Hai Bà Trưng, Hà Nội" },
  
  // 2-3. Thành viên nhóm BTL (thay bằng tên & email thật của nhóm bạn)
  { name: "Nguyễn Bảo Linh", age: 21, email: "linh.nb235362@sis.hust.edu.vn", address: "Hai Bà Trưng, Hà Nội" },
  { name: "Nguyễn Tiến Huy", age: 20, email: "huy.nt2400048@sis.hust.edu.vn", address: "Đống Đa, Hà Nội" },

  // 4-5. Các bạn ngồi xung quanh (thay bằng tên thật)
  { name: "Trần Thu Hà", age: 21, email: "ha.tt235204@sis.hust.edu.vn", address: "Cầu Giấy, Hà Nội" },
  { name: "Lê Đức Anh", age: 21, email: "anh.ld235089@sis.hust.edu.vn", address: "Thanh Xuân, Hà Nội" },

  // 6-20. Dữ liệu bổ sung để test phân trang và tìm kiếm
  { name: "Phạm Quang Huy", age: 21, email: "huy.pq235145@sis.hust.edu.vn", address: "Hoàng Mai, Hà Nội" },
  { name: "Hoàng Thị Mai Anh", age: 20, email: "anh.htm235018@sis.hust.edu.vn", address: "Ba Đình, Hà Nội" },
  { name: "Đỗ Gia Bảo", age: 22, email: "bao.dg225310@sis.hust.edu.vn", address: "Long Biên, Hà Nội" },
  { name: "Bùi Khánh Linh", age: 21, email: "linh.bk235198@sis.hust.edu.vn", address: "Nam Từ Liêm, Hà Nội" },
  { name: "Ngô Tuấn Kiệt", age: 21, email: "kiet.nt235176@sis.hust.edu.vn", address: "Bắc Từ Liêm, Hà Nội" },
  { name: "Đặng Thùy Trang", age: 21, email: "trang.dt235412@sis.hust.edu.vn", address: "Hà Đông, Hà Nội" },
  { name: "Vũ Hải Nam", age: 22, email: "nam.vh225287@sis.hust.edu.vn", address: "Hải Phòng" },
  { name: "Trịnh Phương Thảo", age: 20, email: "thao.tp235389@sis.hust.edu.vn", address: "Nam Định" },
  { name: "Lý Hoàng Long", age: 21, email: "long.lh235215@sis.hust.edu.vn", address: "Thái Bình" },
  { name: "Phan Thanh Tùng", age: 23, email: "tung.pt215432@sis.hust.edu.vn", address: "Nghệ An" },
  { name: "Đinh Ngọc Ánh", age: 21, email: "anh.dn235044@sis.hust.edu.vn", address: "Thanh Hóa" },
  { name: "Tạ Minh Đức", age: 21, email: "duc.tm235103@sis.hust.edu.vn", address: "Bắc Ninh" },
  { name: "Chu Bảo Ngọc", age: 20, email: "ngoc.cb235267@sis.hust.edu.vn", address: "Hưng Yên" },
  { name: "Mai Xuân Trường", age: 22, email: "truong.mx225450@sis.hust.edu.vn", address: "" },
  { name: "Nguyễn Thị Lan Hương", age: 21, email: "huong.ntl235159@sis.hust.edu.vn", address: "Tây Hồ, Hà Nội" }
];

async function seed() {
  for (const user of users) {
    try {
      const res = await fetch("http://localhost:3001/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
      });
      const data = await res.json();
      console.log(res.status, user.name, "->", data.message || data.error);
    } catch (err) {
      console.error("Lỗi kết nối:", err.message);
    }
  }
}

seed();
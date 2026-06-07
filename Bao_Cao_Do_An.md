# BÁO CÁO ĐỒ ÁN TỐT NGHIỆP
**Đề tài:** Xây dựng nền tảng kết nối Thợ Thi Công Thạch Cao và Khách Hàng (Chợ Thạch Cao)

---

## CHƯƠNG 1: TỔNG QUAN ĐỀ TÀI
### 1.1 Lý do chọn đề tài
Trong thời đại công nghệ số 4.0, sự phát triển của thương mại điện tử và các nền tảng kết nối (như Grab, Uber) đã thay đổi thói quen của người dùng. Trong lĩnh vực xây dựng và nội thất, đặc biệt là thi công thạch cao, việc tìm kiếm thợ uy tín vẫn phụ thuộc nhiều vào các mối quan hệ truyền thống hoặc giới thiệu qua người quen. Điều này dẫn đến sự mất cân xứng thông tin:
- **Đối với khách hàng:** Khó khăn trong việc tìm kiếm thợ chất lượng, không có bảng giá rõ ràng, khó kiểm soát vật tư và không có cơ chế bảo hành minh bạch.
- **Đối với thợ/nhà thầu:** Thiếu kênh tiếp cận khách hàng chuyên nghiệp, khó khăn trong việc quản lý dự án, báo giá và tính toán khối lượng vật tư.

Từ những thực tiễn đó, việc phát triển ứng dụng "Chợ Thạch Cao" là một giải pháp cấp thiết, giúp minh bạch hóa quy trình từ lúc đăng việc, nhận báo giá, quản lý hợp đồng cho đến xuất nhập kho vật tư và thanh toán.

### 1.2 Mục tiêu đề tài
- **Mục tiêu hệ thống:** Xây dựng thành công ứng dụng Web cung cấp không gian tương tác giữa Khách Hàng và Thợ.
- **Mục tiêu kỹ thuật:** Áp dụng kiến trúc Microservices/Monolith kết hợp React (Frontend) và ASP.NET Core (Backend). Sử dụng cơ sở dữ liệu SQL Server.
- **Mục tiêu nghiệp vụ:**
  1. Quản lý xác thực (KYC), đánh giá độ uy tín của thợ.
  2. Quy trình đấu thầu, báo giá minh bạch.
  3. Quản lý kho vật tư chuyên sâu, xuất nhập theo từng công trình.
  4. Quản lý tiến độ dự án, thanh toán và bảo hành.

### 1.3 Phạm vi nghiên cứu
- **Phạm vi chức năng:** Đăng nhập, đăng ký, đăng việc (Customer), nhận báo giá (Contractor), quản lý kho, tính toán khối lượng thạch cao tự động, quản lý hợp đồng, gói dịch vụ VIP cho thợ.
- **Phạm vi kỹ thuật:** Sử dụng ReactJS với CSS thuần (không dùng thư viện UI có sẵn để đảm bảo tính tùy biến) cho Frontend; .NET 8 Web API cho Backend; Entity Framework Core.

---

## CHƯƠNG 2: CƠ SỞ LÝ THUYẾT VÀ CÔNG NGHỆ SỬ DỤNG
### 2.1 Tổng quan về kiến trúc hệ thống
(Phân tích mô hình Client-Server, RESTful API, tại sao lại dùng JWT cho authentication...)

### 2.2 Nền tảng Backend: ASP.NET Core 8
- Các khái niệm: Middleware, Dependency Injection, Controller.
- Entity Framework Core: Code-first migration, Linq.
- Kiến trúc Clean Architecture: Tách biệt Domain, Application, Persistence, Api.

### 2.3 Nền tảng Frontend: ReactJS
- Virtual DOM, Component lifecycle, Hooks (useState, useEffect).
- Lý do sử dụng CSS Thuần thay vì Tailwind/Bootstrap: Kiểm soát hoàn toàn giao diện, tối ưu CSS, phù hợp với các yêu cầu đặc thù của đồ án.

### 2.4 Quản trị cơ sở dữ liệu: SQL Server
- Mô hình quan hệ.
- Các vấn đề về transaction, data integrity.

---

## CHƯƠNG 3: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG
### 3.1 Phân tích yêu cầu (Use Case)
- **Tác nhân Khách hàng (Customer):**
  - Quản lý tài khoản, Đăng dự án (Yêu cầu báo giá).
  - So sánh báo giá, Xem thông tin/Portfolio của thợ.
  - Chấp nhận báo giá (Ký hợp đồng), Đánh giá (Review) sau khi hoàn thành.
- **Tác nhân Thợ/Thầu (Contractor):**
  - Xác minh danh tính (KYC), Nạp tiền ví, Mua gói VIP.
  - Tìm kiếm dự án, Gửi báo giá chi tiết (có vật tư).
  - Quản lý kho vật tư: Tạo danh mục, Nhập kho, Xuất kho cho công trình cụ thể.
  - Công cụ tính toán khối lượng: Tính toán tự động số lượng tấm, xương, vật tư phụ dựa vào m2 và loại trần.
- **Tác nhân Quản trị viên (Admin):**
  - Duyệt KYC, Quản lý danh mục vật tư Master, Loại công trình.
  - Quản lý doanh thu gói VIP, Giải quyết khiếu nại.

### 3.2 Thiết kế cơ sở dữ liệu (Database Schema)
*(Phân tích chi tiết các bảng, ví dụ)*
- **Bảng `Projects` & `Contracts`:** Liên kết giữa yêu cầu của khách (CustomerRequest), Báo giá (Quote) được duyệt, tạo thành Dự án đang thi công.
- **Bảng `Materials` & `InventoryTransactions`:** Thợ tự quản lý kho. Khi có công trình, vật tư được xuất từ kho `Type=2 (Export)`, và gán `ProjectId` vào giao dịch để theo dõi chi phí vật tư thực tế so với dự toán.
- **Bảng `ConstructionTypes`:** Phân loại các mảng thi công (Trần chìm, trần thả, vách ngăn).

### 3.3 Thiết kế giao diện (UI/UX)
- Giao diện Admin quản lý danh mục.
- Giao diện Thợ tính toán vật tư và quản lý kho.
- Giao diện Khách hàng đăng yêu cầu.

---

## CHƯƠNG 4: TRIỂN KHAI VÀ XÂY DỰNG CHỨC NĂNG
### 4.1 Xây dựng Backend API
- Cấu trúc thư mục.
- Xử lý nghiệp vụ xuất nhập kho: Kiểm tra số lượng tồn trước khi xuất, trừ tồn kho tự động. (Trình bày code snippet).
- Xác thực và phân quyền (Authorization) bằng JWT.

### 4.2 Xây dựng Frontend React
- Cách chia component: `ContractorInventoryPage`, `CustomerProjectsPage`, `ContractorCalculatorPage`.
- Giao tiếp API qua `axios`. Quản lý state với `useState`.
- CSS Flexbox/Grid được áp dụng cho bảng và modal.

### 4.3 Trình bày Logic Tối ưu (Core Logic)
- **Thuật toán tính toán vật tư:**
  - *Đầu vào:* Diện tích m2, Loại hình (Trần chìm, thả, vách).
  - *Xử lý:* Dựa vào định mức quy chuẩn (VD: Trần chìm cần 0.35 tấm/m2, 0.8m xương chính/m2).
  - *Đầu ra:* Số lượng tấm thạch cao, thanh U, V, ty treo, vít, bột xử lý chính xác tới 90%.

---

## CHƯƠNG 5: KIỂM THỬ VÀ ĐÁNH GIÁ (TESTING)
- Các kịch bản kiểm thử (Test cases).
- Đánh giá hiệu năng và bảo mật.

---

## KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN
- Những kết quả đạt được: Hoàn thiện quy trình từ A-Z, quản lý kho bãi chính xác.
- Hạn chế: Chưa tích hợp thanh toán Momo/VNPay thực tế (chỉ dùng ví ảo), chưa có tính năng định vị GPS thợ gần nhất trên bản đồ.
- Hướng phát triển tương lai.

*(Sinh viên tự điền nội dung chi tiết dựa trên khung này, bổ sung sơ đồ Use Case, Sequence Diagram, ERD Database, và các ảnh chụp màn hình (Screenshot) để đạt 100+ trang theo yêu cầu giáo viên).*

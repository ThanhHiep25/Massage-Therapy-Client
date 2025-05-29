
# 🍃 Spa Massage Booking Client - (Dành cho cửa hàng spa - admin)

## Người thực hiện :

### Nguyễn Thành Hiệp


### Trần Văn Tú

**Spa Massage** là hệ thống quản lý lịch hẹn trực tuyến dành cho các cơ sở **spa** và **massage**. Ứng dụng giúp tối ưu quy trình đặt lịch, quản lý khách hàng, dịch vụ, nhân viên và thanh toán, mang lại trải nghiệm thuận tiện cho khách hàng và hiệu quả trong vận hành cho spa.

---

## 🚀 Tính năng nổi bật

### 👤 Quản lý người dùng

* Đăng ký và đăng nhập tài khoản.
![Dang_nhap](https://github.com/user-attachments/assets/6b7be1cd-1e48-47a3-9d10-76c4562cce45)
![Dang_ky](https://github.com/user-attachments/assets/4972161a-1349-40cd-af62-e0118dd395cc)

* Cập nhật và quản lý thông tin cá nhân.
* Hỗ trợ khách vãng lai đặt lịch không cần tài khoản.

--![danh_sach_kh](https://github.com/user-attachments/assets/a68a200f-9059-41eb-93eb-3d8252103d92)


### 🛎️ Quản lý dịch vụ

* Xem danh sách các dịch vụ spa/massage.
* Thông tin chi tiết: **giá**, **mô tả**, **thời lượng**.
* Quản lý quy trình, các **bước thực hiện** của từng dịch vụ.
![danh_sach_dv](https://github.com/user-attachments/assets/83d90edf-8d89-40f9-b158-bcdfd9ebfb34)

---

### 📅 Quản lý lịch hẹn
![image](https://github.com/user-attachments/assets/65647eb3-6b17-42c0-9bb1-f01670c6caa9)

#### ✅ Đặt lịch hẹn

* Chọn **dịch vụ**, **thời gian**, **ngày hẹn**.
* Hỗ trợ cả khách **đăng nhập** và **khách vãng lai**.
![dat_lich_hen](https://github.com/user-attachments/assets/03871863-d372-45ff-8224-49249d2df4f4)


#### 🔒 Ràng buộc nghiệp vụ

* ❌ Không cho phép đặt lịch:

  * Vào thời gian đã qua.
  * Quá xa trong tương lai (ví dụ: giới hạn trong **1–2 tuần**).
  * Ngoài **giờ hoạt động** của spa.
* 🕒 Tránh trùng lịch:

  * Một người dùng không thể đặt nhiều lịch trùng giờ.
* ⛔ Giới hạn đặt lịch:

  * Số lượng dịch vụ hoặc tổng thời lượng vượt quá mức cho phép trong ngày.

#### 📂 Quản lý lịch hẹn đã đặt

* Xem lại lịch sử và chi tiết lịch hẹn.
* Hủy lịch (với điều kiện theo trạng thái).
* Cập nhật trạng thái:
  `PENDING → CONFIRMED → COMPLETED / CANCELLED / REFUND`

---

### 💳 Quản lý thanh toán

* Tích hợp (hoặc mô phỏng) **cổng thanh toán** trực tuyến.
* Theo dõi trạng thái thanh toán cho từng lịch hẹn.

![thanh_toan](https://github.com/user-attachments/assets/319b71ec-5ec7-4937-835a-d7632978f705)
![image](https://github.com/user-attachments/assets/9b848182-9c61-4437-8d55-c6ce67fc5a67)



### 👥 Quản lý nhân viên / kỹ thuật viên *(Tính năng mở rộng)*

* Phân công nhân viên cho từng lịch hẹn.
* Quản lý **lịch làm việc** của kỹ thuật viên.
![danhsach_nv (2)](https://github.com/user-attachments/assets/2471e50f-715d-4891-bf1a-ea7d78bd46d0)
![phan_cong_nv](https://github.com/user-attachments/assets/6d4b82ba-333f-498a-9c9b-7e83e8fa7ecf)
![image](https://github.com/user-attachments/assets/5d2fabfe-621b-43cc-bdd5-5c256bc4161f)


## 🛠️ Công nghệ sử dụng

* Backend: `Spring Boot`, `Hibernate`, `MySQL`
* Frontend: `ReactJS` + `Tailwind CSS`
* Thông báo: `Firebase Cloud Messaging (FCM)`
* Thanh toán: Tích hợp `VNPay`

---

## 📌 Mục tiêu của dự án

* ✅ Nâng cao **trải nghiệm khách hàng** khi đặt lịch spa/massage.
* ✅ Tối ưu hóa **quy trình vận hành và quản lý** của cơ sở spa.
* ✅ Mở rộng dễ dàng các tính năng trong tương lai (app di động, báo cáo thống kê, loyalty,...).

---

## 📧 Liên hệ

> 📍 Dành cho mục đích học tập, nghiên cứu hoặc triển khai nội bộ tại spa.
> ✉️ Liên hệ: \[[contact@nghiep.com](hiepnguyen.250402@gmail.com)] để được tư vấn tích hợp hoặc mở rộng.

---



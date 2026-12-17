import { AppointmentResponse } from "../interface/Appointment_interface";
import { AssignmentStaffData } from "../interface/AssignmentStaff_interface";
import { CustomerDataFull } from "../interface/CustomerData_interface";
import { DepartmentResponse } from "../interface/Department_interface";
import { DiscountCodeResponse } from "../interface/DiscountCode_interface";
import { OrderResponse } from "../interface/Order_interface";
import { PaymentResponse } from "../interface/Payment_interface";
import { PaymentOrderResponse } from "../interface/PaymentOrder_interface";
import { PositionFull } from "../interface/Position_interface";
import { ProductResponse } from "../interface/Products_interface";
import { Category, ServiceFull } from "../interface/ServiceSPA_interface";
import { StaffDataFull } from "../interface/StaffData_interface";

export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== "false";

const DEMO_DB_KEY = "spa_royal_demo_db_v1";

export const DEMO_ADMIN_USER = {
  id: 1,
  username: "admin",
  name: "Quản trị viên Demo",
  email: "admin@sparoyal.vn",
  phone: "0901234567",
  address: "123 Nguyễn Huệ, Quận 1, TP.HCM",
  gender: "Nữ",
  dateOfBirth: "1995-05-15",
  description: "Tài khoản Demo toàn quyền hệ thống SPA Royal",
  imageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop",
  roles: "admin",
  role: "admin",
  status: "ACTIVATE",
};

export interface DemoDb {
  roles: { id: number; name: string; description: string }[];
  positions: PositionFull[];
  departments: DepartmentResponse[];
  categories: Category[];
  services: ServiceFull[];
  products: ProductResponse[];
  staffs: StaffDataFull[];
  staffAccounts: CustomerDataFull[];
  customers: CustomerDataFull[];
  appointments: AppointmentResponse[];
  assignments: AssignmentStaffData[];
  orders: OrderResponse[];
  payments: PaymentResponse[];
  paymentOrders: PaymentOrderResponse[];
  discountCodes: DiscountCodeResponse[];
}

const createInitialDemoDb = (): DemoDb => {
  const roles = [
    { id: 1, name: "admin", description: "Quản trị viên toàn quyền" },
    { id: 2, name: "staff", description: "Nhân viên vận hành & trị liệu" },
    { id: 3, name: "user", description: "Khách hàng" },
  ];

  const positions: PositionFull[] = [
    { positionId: 1, positionName: "Kỹ thuật viên trưởng", description: "Quản lý chuyên môn trị liệu" },
    { positionId: 2, positionName: "Chuyên viên Massage", description: "Thực hiện các liệu trình massage body & đá nóng" },
    { positionId: 3, positionName: "Chuyên viên Chăm sóc da", description: "Chăm sóc da mặt chuyên sâu" },
    { positionId: 4, positionName: "Lễ tân & Tư vấn", description: "Đón tiếp khách hàng và tư vấn liệu trình" },
    { positionId: 5, positionName: "Quản lý chi nhánh", description: "Điều phối lịch hẹn và nhân sự" },
  ];

  const departments: DepartmentResponse[] = [
    {
      departmentId: 1,
      departmentName: "Phòng VIP Hoa Sen",
      description: "Phòng trị liệu cao cấp dành cho khách VIP và cặp đôi",
      createdAt: "2026-01-10T08:00:00Z",
      updatedAt: "2026-11-01T08:00:00Z",
      status: "ACTIVE",
    },
    {
      departmentId: 2,
      departmentName: "Phòng Trị Liệu Thảo Dược",
      description: "Không gian xông tinh dầu thảo mộc thiên nhiên",
      createdAt: "2026-01-10T08:00:00Z",
      updatedAt: "2026-11-01T08:00:00Z",
      status: "ACTIVE",
    },
    {
      departmentId: 3,
      departmentName: "Phòng Đá Nóng Himalaya",
      description: "Chuyên trị liệu đá nóng và bấm huyệt cổ vai gáy",
      createdAt: "2026-02-15T08:00:00Z",
      updatedAt: "2026-11-01T08:00:00Z",
      status: "ACTIVE",
    },
    {
      departmentId: 4,
      departmentName: "Khu Chăm Sóc Da Mặt",
      description: "Trang bị máy soi da và công nghệ điện di tinh chất",
      createdAt: "2026-03-01T08:00:00Z",
      updatedAt: "2026-11-01T08:00:00Z",
      status: "ACTIVE",
    },
    {
      departmentId: 5,
      departmentName: "Phòng Xông Hơi & Ngâm Chân",
      description: "Xông hơi ướt thảo dược và ngâm chân muối khoáng",
      createdAt: "2026-04-01T08:00:00Z",
      updatedAt: "2026-11-01T08:00:00Z",
      status: "ACTIVE",
    },
  ];

  const categories: Category[] = [
    { categoryId: 1, categoryName: "Massage Toàn Thân" },
    { categoryId: 2, categoryName: "Chăm Sóc Da Mặt" },
    { categoryId: 3, categoryName: "Trị Liệu Đá Nóng" },
    { categoryId: 4, categoryName: "Tắm Trắng & Tẩy Tế Bào Chết" },
    { categoryId: 5, categoryName: "Xông Hơi & Ngâm Chân" },
  ];

  const services: ServiceFull[] = [
    {
      id: 1,
      name: "Massage Thụy Điển Thư Giãn",
      description: "Liệu pháp massage nhẹ nhàng kết hợp tinh dầu oải hương giúp giải tỏa căng thẳng và cải thiện tuần hoàn máu.",
      price: 550000,
      duration: 60,
      categoryId: 1,
      images: [
        "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600&fit=crop",
        "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=600&fit=crop",
      ],
      serviceType: "Thư giãn",
      steps: [
        { stepId: 1, stepOrder: 1, description: "Ngâm chân thảo dược ấm 10 phút" },
        { stepId: 2, stepOrder: 2, description: "Khởi động ấn huyệt toàn thân" },
        { stepId: 3, stepOrder: 3, description: "Massage tinh dầu Thụy Điển 40 phút" },
        { stepId: 4, stepOrder: 4, description: "Thưởng thức trà gừng mật ong" },
      ],
      status: "ACTIVE",
      createdAt: "2026-01-15T09:00:00Z",
      updatedAt: "2026-12-01T09:00:00Z",
    },
    {
      id: 2,
      name: "Trị Liệu Đá Nóng Himalaya",
      description: "Sử dụng đá bazan và đá muối Himalaya ấm nóng giúp giãn cơ sâu, giảm đau mỏi vai gáy hiệu quả.",
      price: 750000,
      duration: 90,
      categoryId: 3,
      images: [
        "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=600&fit=crop",
      ],
      serviceType: "Trị liệu chuyên sâu",
      steps: [
        { stepId: 5, stepOrder: 1, description: "Làm nóng cơ thể bằng khăn ấm" },
        { stepId: 6, stepOrder: 2, description: "Đặt đá nóng dọc sống lưng và huyệt đạo" },
        { stepId: 7, stepOrder: 3, description: "Massage đẩy độc tố bằng đá ấm" },
      ],
      status: "ACTIVE",
      createdAt: "2026-02-01T09:00:00Z",
      updatedAt: "2026-12-01T09:00:00Z",
    },
    {
      id: 3,
      name: "Chăm Sóc Da Mặt Collagen Vàng 24K",
      description: "Cấp ẩm sâu, nâng cơ và trẻ hóa làn da với tinh chất Collagen kết hợp điện di lạnh.",
      price: 980000,
      duration: 75,
      categoryId: 2,
      images: [
        "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&fit=crop",
      ],
      serviceType: "Chăm sóc da",
      steps: [
        { stepId: 8, stepOrder: 1, description: "Tẩy trang và rửa mặt dịu nhẹ" },
        { stepId: 9, stepOrder: 2, description: "Xông hơi hút bã nhờn và tẩy tế bào chết" },
        { stepId: 10, stepOrder: 3, description: "Điện di tinh chất Collagen & đắp mặt nạ vàng" },
      ],
      status: "ACTIVE",
      createdAt: "2026-02-20T09:00:00Z",
      updatedAt: "2026-12-01T09:00:00Z",
    },
    {
      id: 4,
      name: "Massage Cổ Vai Gáy Chuyên Sâu",
      description: "Tập trung giải phóng các điểm co cứng vùng cổ, vai, gáy cho nhân viên văn phòng.",
      price: 420000,
      duration: 45,
      categoryId: 1,
      images: [
        "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=600&fit=crop",
      ],
      serviceType: "Trị liệu",
      steps: [
        { stepId: 11, stepOrder: 1, description: "Chườm túi thảo dược nóng vùng gáy" },
        { stepId: 12, stepOrder: 2, description: "Bấm huyệt và day ấn cơ thang" },
      ],
      status: "ACTIVE",
      createdAt: "2026-03-10T09:00:00Z",
      updatedAt: "2026-12-01T09:00:00Z",
    },
    {
      id: 5,
      name: "Tẩy Tế Bào Chết Muối Biển & Sữa Dừa",
      description: "Làm sạch lớp sừng già cỗi, dưỡng da toàn thân mềm mịn và sáng khỏe tự nhiên.",
      price: 650000,
      duration: 60,
      categoryId: 4,
      images: [
        "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&fit=crop",
      ],
      serviceType: "Dưỡng thể",
      steps: [
        { stepId: 13, stepOrder: 1, description: "Tẩy tế bào chết bằng muối khoáng & dừa tươi" },
        { stepId: 14, stepOrder: 2, description: "Ủ dưỡng toàn thân bằng sữa non" },
      ],
      status: "ACTIVE",
      createdAt: "2026-04-05T09:00:00Z",
      updatedAt: "2026-12-01T09:00:00Z",
    },
    {
      id: 6,
      name: "Xông Hơi Thảo Dược & Ngâm Chân Thuốc Bắc",
      description: "Thanh lọc cơ thể, giảm stress và cải thiện giấc ngủ sâu.",
      price: 350000,
      duration: 45,
      categoryId: 5,
      images: [
        "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=600&fit=crop",
      ],
      serviceType: "Thư giãn",
      steps: [
        { stepId: 15, stepOrder: 1, description: "Xông hơi lá sả, gừng, ngải cứu 20 phút" },
        { stepId: 16, stepOrder: 2, description: "Ngâm chân thuốc bắc và bấm huyệt lòng bàn chân" },
      ],
      status: "ACTIVE",
      createdAt: "2026-05-01T09:00:00Z",
      updatedAt: "2026-12-01T09:00:00Z",
    },
  ];

  const products: ProductResponse[] = [
    {
      id: 1,
      nameProduct: "Tinh Dầu Oải Hương Nguyên Chất 50ml",
      description: "Tinh dầu thiên nhiên giúp thư giãn tinh thần, khử mùi phòng và hỗ trợ giấc ngủ ngon.",
      price: 280000,
      category: { id: 1, name: "Tinh Dầu" },
      imageUrl: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&fit=crop",
      quantity: 45,
      createdAt: "2026-02-01T08:00:00Z",
      updatedAt: "2026-12-01T08:00:00Z",
      productStatus: "ACTIVE",
    },
    {
      id: 2,
      nameProduct: "Muối Tắm Khoáng Himalaya 500g",
      description: "Muối khoáng hồng tự nhiên giúp tẩy tế bào chết và thư giãn cơ bắp khi ngâm bồn.",
      price: 220000,
      category: { id: 2, name: "Chăm Sóc Cơ Thể" },
      imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&fit=crop",
      quantity: 30,
      createdAt: "2026-03-01T08:00:00Z",
      updatedAt: "2026-12-01T08:00:00Z",
      productStatus: "SALE",
    },
    {
      id: 3,
      nameProduct: "Serum Collagen Phục Hồi Da 30ml",
      description: "Tinh chất dưỡng ẩm chuyên sâu, giúp da căng bóng và mờ nếp nhăn.",
      price: 690000,
      category: { id: 3, name: "Mỹ Phẩm Da Mặt" },
      imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&fit=crop",
      quantity: 22,
      createdAt: "2026-04-12T08:00:00Z",
      updatedAt: "2026-12-01T08:00:00Z",
      productStatus: "ACTIVE",
    },
    {
      id: 4,
      nameProduct: "Dầu Massage Gừng Ấm Thảo Mộc 200ml",
      description: "Làm ấm cơ thể, giảm đau nhức xương khớp và lưu thông khí huyết.",
      price: 340000,
      category: { id: 1, name: "Tinh Dầu" },
      imageUrl: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=400&fit=crop",
      quantity: 38,
      createdAt: "2026-05-15T08:00:00Z",
      updatedAt: "2026-12-01T08:00:00Z",
      productStatus: "ACTIVE",
    },
    {
      id: 5,
      nameProduct: "Nến Thơm Sáp Đậu Nành Hương Gỗ Đàn Hương",
      description: "Tạo không gian ấm áp, thiền định và thư giãn tại nhà.",
      price: 250000,
      category: { id: 4, name: "Phụ Kiện Spa" },
      imageUrl: "https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?w=400&fit=crop",
      quantity: 18,
      createdAt: "2026-06-20T08:00:00Z",
      updatedAt: "2026-12-01T08:00:00Z",
      productStatus: "SALE",
    },
    {
      id: 6,
      nameProduct: "Mặt Nạ Ngủ Thảo Mộc Dịu Nhẹ",
      description: "Cấp nước qua đêm cho làn da nhạy cảm với chiết xuất cúc La Mã và rau má.",
      price: 410000,
      category: { id: 3, name: "Mỹ Phẩm Da Mặt" },
      imageUrl: "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&fit=crop",
      quantity: 27,
      createdAt: "2026-07-05T08:00:00Z",
      updatedAt: "2026-12-01T08:00:00Z",
      productStatus: "ACTIVE",
    },
  ];

  const staffs: StaffDataFull[] = [
    {
      staffId: 1,
      name: "Nguyễn Minh Anh",
      email: "minhanh@sparoyal.vn",
      phone: "0912345601",
      address: "Quận 1, TP.HCM",
      position: { positionId: 1, positionName: "Kỹ thuật viên trưởng" },
      status: "ACTIVE",
      startDate: "2024-03-15",
      imageUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop",
    },
    {
      staffId: 2,
      name: "Trần Thanh Hương",
      email: "thanhhuong@sparoyal.vn",
      phone: "0912345602",
      address: "Quận 3, TP.HCM",
      position: { positionId: 2, positionName: "Chuyên viên Massage" },
      status: "ACTIVE",
      startDate: "2024-06-01",
      imageUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop",
    },
    {
      staffId: 3,
      name: "Lê Hoàng Nam",
      email: "hoangnam@sparoyal.vn",
      phone: "0912345603",
      address: "Quận Bình Thạnh, TP.HCM",
      position: { positionId: 2, positionName: "Chuyên viên Massage" },
      status: "ACTIVE",
      startDate: "2025-01-10",
      imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop",
    },
    {
      staffId: 4,
      name: "Phạm Bảo Ngọc",
      email: "baongoc@sparoyal.vn",
      phone: "0912345604",
      address: "Quận 7, TP.HCM",
      position: { positionId: 3, positionName: "Chuyên viên Chăm sóc da" },
      status: "ACTIVE",
      startDate: "2025-04-20",
      imageUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop",
    },
    {
      staffId: 5,
      name: "Võ Thị Thu Trang",
      email: "thutrang@sparoyal.vn",
      phone: "0912345605",
      address: "Quận Phú Nhuận, TP.HCM",
      position: { positionId: 4, positionName: "Lễ tân & Tư vấn" },
      status: "ACTIVE",
      startDate: "2025-08-01",
      imageUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&h=200&fit=crop",
    },
    {
      staffId: 6,
      name: "Đặng Quốc Bảo",
      email: "quocbao@sparoyal.vn",
      phone: "0912345606",
      address: "Quận 10, TP.HCM",
      position: { positionId: 5, positionName: "Quản lý chi nhánh" },
      status: "ACTIVE",
      startDate: "2023-11-01",
      imageUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop",
    },
  ];

  const staffAccounts: CustomerDataFull[] = staffs.map((s, idx) => ({
    id: 100 + s.staffId,
    name: s.name,
    email: s.email,
    phone: s.phone,
    address: s.address,
    description: s.position?.positionName || "Nhân viên Spa",
    imageUrl: s.imageUrl,
    status: "ACTIVATE",
    role: idx === 0 || idx === 5 ? "admin" : "staff",
    createdAt: `${s.startDate}T08:00:00Z`,
    updatedAt: "2026-12-01T08:00:00Z",
  }));

  const customers: CustomerDataFull[] = [
    {
      id: 1,
      name: "Nguyễn Thị Lan",
      email: "nguyenthilan@gmail.com",
      phone: "0988111222",
      address: "45 Lê Lợi, Quận 1, TP.HCM",
      description: "Khách hàng VIP - Thích massage đá nóng",
      imageUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop",
      status: "ACTIVATE",
      role: "user",
      createdAt: "2026-01-12T09:30:00Z",
      updatedAt: "2026-12-01T09:30:00Z",
    },
    {
      id: 2,
      name: "Trần Văn Minh",
      email: "tranvanminh@gmail.com",
      phone: "0988222333",
      address: "120 Hai Bà Trưng, Quận 3, TP.HCM",
      description: "Thường đặt liệu trình cổ vai gáy cuối tuần",
      imageUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop",
      status: "ACTIVATE",
      role: "user",
      createdAt: "2026-03-18T14:00:00Z",
      updatedAt: "2026-12-01T14:00:00Z",
    },
    {
      id: 3,
      name: "Lê Ngọc Hân",
      email: "ngochan.le@gmail.com",
      phone: "0988333444",
      address: "88 Nguyễn Văn Linh, Quận 7, TP.HCM",
      description: "Quan tâm chăm sóc da mặt Collagen",
      imageUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop",
      status: "ACTIVATE",
      role: "user",
      createdAt: "2026-05-22T10:15:00Z",
      updatedAt: "2026-12-01T10:15:00Z",
    },
    {
      id: 4,
      name: "Phạm Gia Huy",
      email: "giahuy.pham@gmail.com",
      phone: "0988444555",
      address: "19 Phan Xích Long, Phú Nhuận, TP.HCM",
      description: "Khách hàng thân thiết",
      imageUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop",
      status: "ACTIVATE",
      role: "user",
      createdAt: "2026-07-08T16:45:00Z",
      updatedAt: "2026-12-01T16:45:00Z",
    },
    {
      id: 5,
      name: "Hoàng Mỹ Linh",
      email: "mylinh.hoang@gmail.com",
      phone: "0988555666",
      address: "210 Điện Biên Phủ, Bình Thạnh, TP.HCM",
      description: "Khách mới đăng ký gói thư giãn toàn thân",
      imageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop",
      status: "ACTIVATE",
      role: "user",
      createdAt: "2026-10-03T11:20:00Z",
      updatedAt: "2026-12-01T11:20:00Z",
    },
    {
      id: 6,
      name: "Đỗ Thanh Tú",
      email: "thanhtu.do@gmail.com",
      phone: "0988666777",
      address: "56 Võ Văn Tần, Quận 3, TP.HCM",
      description: "Ưu tiên phòng yên tĩnh, tinh dầu sả chanh",
      imageUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&h=200&fit=crop",
      status: "ACTIVATE",
      role: "user",
      createdAt: "2026-11-15T09:00:00Z",
      updatedAt: "2026-12-01T09:00:00Z",
    },
  ];

  const toAppUser = (c: CustomerDataFull) => ({
    id: c.id,
    username: c.email.split("@")[0],
    email: c.email,
    phone: c.phone,
    name: c.name,
    address: c.address || "",
    imageUrl: c.imageUrl || "",
    description: c.description,
    role: c.role || "user",
    status: c.status,
  });

  const toAppService = (s: ServiceFull) => ({
    id: s.id,
    name: s.name,
    description: s.description,
    price: s.price,
    duration: s.duration,
    categoryId: s.categoryId,
    images: s.images,
    serviceType: s.serviceType,
    steps: s.steps.map((st, i) => ({
      stepId: st.stepId ?? i + 1,
      stepOrder: st.stepOrder,
      description: st.description,
    })),
    status: s.status,
  });

  const appointments: AppointmentResponse[] = [
    {
      id: 1,
      userId: toAppUser(customers[0]),
      appointmentDateTime: "2026-12-17T10:00:00",
      totalPrice: 750000,
      notes: "Khách yêu cầu phòng ấm, ít ánh sáng",
      status: "SCHEDULED",
      serviceIds: [toAppService(services[1])],
      createdAt: "2026-12-15T08:30:00Z",
    },
    {
      id: 2,
      userId: toAppUser(customers[1]),
      appointmentDateTime: "2026-12-17T14:00:00",
      totalPrice: 970000,
      notes: "Tập trung vùng vai gáy bên phải",
      status: "SCHEDULED",
      serviceIds: [toAppService(services[0]), toAppService(services[3])],
      createdAt: "2026-12-15T10:00:00Z",
    },
    {
      id: 3,
      userId: toAppUser(customers[2]),
      appointmentDateTime: "2026-12-16T15:30:00",
      totalPrice: 980000,
      notes: "Da hơi nhạy cảm, dùng sữa rửa mặt dịu nhẹ",
      status: "COMPLETED",
      serviceIds: [toAppService(services[2])],
      createdAt: "2026-12-14T09:15:00Z",
    },
    {
      id: 4,
      userId: toAppUser(customers[3]),
      appointmentDateTime: "2026-12-15T11:00:00",
      totalPrice: 900000,
      notes: "Đã thanh toán qua VNPay",
      status: "PAID",
      serviceIds: [toAppService(services[0]), toAppService(services[5])],
      createdAt: "2026-12-12T13:00:00Z",
    },
    {
      id: 5,
      userId: toAppUser(customers[4]),
      appointmentDateTime: "2026-12-18T16:00:00",
      totalPrice: 650000,
      notes: "Khách đặt lần đầu",
      status: "SCHEDULED",
      serviceIds: [toAppService(services[4])],
      createdAt: "2026-12-16T11:40:00Z",
    },
    {
      id: 6,
      gustName: "Chị Thảo (Khách vãng lai)",
      appointmentDateTime: "2026-12-14T09:30:00",
      totalPrice: 750000,
      notes: "Khách vãng lai đặt trực tiếp tại quầy",
      status: "PAID",
      serviceIds: [toAppService(services[1])],
      createdAt: "2026-12-14T09:00:00Z",
    },
    {
      id: 7,
      userId: toAppUser(customers[5]),
      appointmentDateTime: "2026-11-28T13:00:00",
      totalPrice: 1330000,
      notes: "Combo thư giãn cuối tháng",
      status: "PAID",
      serviceIds: [toAppService(services[2]), toAppService(services[5])],
      createdAt: "2026-11-25T10:00:00Z",
    },
    {
      id: 8,
      userId: toAppUser(customers[0]),
      appointmentDateTime: "2026-10-20T15:00:00",
      totalPrice: 550000,
      notes: "Khách hủy do bận công tác",
      status: "CANCELLED",
      serviceIds: [toAppService(services[0])],
      createdAt: "2026-10-18T08:00:00Z",
    },
  ];

  const assignments: AssignmentStaffData[] = [
    {
      id: 1,
      staff: staffs[0],
      appointment: appointments[0],
      department: departments[2],
      assignedDate: "2026-12-17",
      note: "Chuẩn bị đá nóng trước 15 phút",
      status: "ASSIGNED",
    },
    {
      id: 2,
      staff: staffs[1],
      appointment: appointments[1],
      department: departments[0],
      assignedDate: "2026-12-17",
      note: "Kết hợp tinh dầu oải hương",
      status: "IN_PROGRESS",
    },
    {
      id: 3,
      staff: staffs[3],
      appointment: appointments[2],
      department: departments[3],
      assignedDate: "2026-12-16",
      note: "Hoàn thành đúng tiến độ",
      status: "COMPLETED",
    },
    {
      id: 4,
      staff: staffs[2],
      appointment: appointments[3],
      department: departments[1],
      assignedDate: "2026-12-15",
      note: "Khách hài lòng, đánh giá 5 sao",
      status: "COMPLETED",
    },
    {
      id: 5,
      staff: staffs[1],
      appointment: appointments[4],
      department: departments[4],
      assignedDate: "2026-12-18",
      note: "Chờ xác nhận ca chiều",
      status: "APPROVAL",
    },
  ];

  const orders: OrderResponse[] = [
    {
      id: 1,
      user: customers[0],
      guestName: null,
      orderDate: "2026-12-16T10:20:00Z",
      totalAmount: 970000,
      status: "PAID",
      shippingAddress: customers[0].address || "",
      shippingPhone: customers[0].phone,
      notes: "Giao giờ hành chính",
      orderItems: [
        { id: 1, product: products[0] as any, quantity: 1, price: 280000, subTotal: 280000 },
        { id: 2, product: products[2] as any, quantity: 1, price: 690000, subTotal: 690000 },
      ],
      createdAt: "2026-12-16T10:20:00Z",
      updatedAt: "2026-12-16T10:25:00Z",
      isNew: true,
    },
    {
      id: 2,
      user: customers[2],
      guestName: null,
      orderDate: "2026-12-14T15:00:00Z",
      totalAmount: 850000,
      status: "DELIVERED",
      shippingAddress: customers[2].address || "",
      shippingPhone: customers[2].phone,
      notes: "Gói quà giúp mình nhé",
      orderItems: [
        { id: 3, product: products[1] as any, quantity: 2, price: 220000, subTotal: 440000 },
        { id: 4, product: products[5] as any, quantity: 1, price: 410000, subTotal: 410000 },
      ],
      createdAt: "2026-12-14T15:00:00Z",
      updatedAt: "2026-12-15T11:00:00Z",
      isNew: false,
    },
    {
      id: 3,
      user: customers[3],
      guestName: null,
      orderDate: "2026-12-17T09:10:00Z",
      totalAmount: 590000,
      status: "PENDING",
      shippingAddress: customers[3].address || "",
      shippingPhone: customers[3].phone,
      notes: "Gọi trước khi giao",
      orderItems: [
        { id: 5, product: products[3] as any, quantity: 1, price: 340000, subTotal: 340000 },
        { id: 6, product: products[4] as any, quantity: 1, price: 250000, subTotal: 250000 },
      ],
      createdAt: "2026-12-17T09:10:00Z",
      updatedAt: "2026-12-17T09:10:00Z",
      isNew: true,
    },
    {
      id: 4,
      guestName: "Anh Khoa (Mua tại quầy)",
      orderDate: "2026-11-20T17:00:00Z",
      totalAmount: 680000,
      status: "PAID",
      shippingAddress: "Nhận tại Spa Royal Quận 1",
      shippingPhone: "0909888777",
      notes: "Thanh toán tại quầy",
      orderItems: [
        { id: 7, product: products[3] as any, quantity: 2, price: 340000, subTotal: 680000 },
      ],
      createdAt: "2026-11-20T17:00:00Z",
      updatedAt: "2026-11-20T17:05:00Z",
      isNew: false,
    },
  ];

  const toPaymentUser = (c?: { id: number; name: string; username: string; email: string; phone: string; address: string; imageUrl: string; description: string }) =>
    c
      ? {
          id: c.id,
          name: c.name,
          username: c.username,
          email: c.email,
          gender: "Nữ",
          dateOfBirth: "1994-08-20",
          address: c.address,
          phone: c.phone,
          imageUrl: c.imageUrl,
          description: c.description,
          createdAt: "2026-01-01T00:00:00Z",
          updatedAt: "2026-12-01T00:00:00Z",
        }
      : null;

  const payments: PaymentResponse[] = [
    {
      id: 1,
      paymentMethod: "VNPAY",
      appointment: {
        id: 4,
        gustName: null,
        userId: toPaymentUser(appointments[3].userId),
        appointmentDateTime: appointments[3].appointmentDateTime,
        totalPrice: 900000,
        serviceIds: appointments[3].serviceIds.map((s) => ({ id: s.id, name: s.name })),
      },
      transactionId: "VNP20261215001",
      bankCode: "NCB",
      amount: 900000,
      paymentDate: "2026-12-15T12:30:00Z",
      status: "SUCCESS",
      createdAt: "2026-12-15T12:30:00Z",
      updatedAt: "2026-12-15T12:30:00Z",
    },
    {
      id: 2,
      paymentMethod: "GOOGLE_PAY",
      appointment: {
        id: 6,
        gustName: "Chị Thảo (Khách vãng lai)",
        userId: null,
        appointmentDateTime: appointments[5].appointmentDateTime,
        totalPrice: 750000,
        serviceIds: appointments[5].serviceIds.map((s) => ({ id: s.id, name: s.name })),
      },
      transactionId: "GPAY20261214002",
      bankCode: "VISA",
      amount: 750000,
      paymentDate: "2026-12-14T11:00:00Z",
      status: "SUCCESS",
      createdAt: "2026-12-14T11:00:00Z",
      updatedAt: "2026-12-14T11:00:00Z",
    },
    {
      id: 3,
      paymentMethod: "VNPAY",
      appointment: {
        id: 7,
        gustName: null,
        userId: toPaymentUser(appointments[6].userId),
        appointmentDateTime: appointments[6].appointmentDateTime,
        totalPrice: 1330000,
        serviceIds: appointments[6].serviceIds.map((s) => ({ id: s.id, name: s.name })),
      },
      transactionId: "VNP20261128003",
      bankCode: "VCB",
      amount: 1330000,
      paymentDate: "2026-11-28T15:00:00Z",
      status: "SUCCESS",
      createdAt: "2026-11-28T15:00:00Z",
      updatedAt: "2026-11-28T15:00:00Z",
    },
    {
      id: 4,
      paymentMethod: "VNPAY",
      appointment: {
        id: 101,
        gustName: null,
        userId: toPaymentUser(appointments[0].userId),
        appointmentDateTime: "2026-10-18T14:00:00",
        totalPrice: 1730000,
        serviceIds: [{ id: 2, name: "Trị Liệu Đá Nóng Himalaya" }, { id: 3, name: "Chăm Sóc Da Mặt Collagen Vàng 24K" }],
      },
      transactionId: "VNP20261018004",
      bankCode: "TCB",
      amount: 1730000,
      paymentDate: "2026-10-18T16:00:00Z",
      status: "SUCCESS",
      createdAt: "2026-10-18T16:00:00Z",
      updatedAt: "2026-10-18T16:00:00Z",
    },
    {
      id: 5,
      paymentMethod: "VNPAY",
      appointment: {
        id: 102,
        gustName: null,
        userId: toPaymentUser(appointments[1].userId),
        appointmentDateTime: "2026-09-22T10:00:00",
        totalPrice: 1200000,
        serviceIds: [{ id: 1, name: "Massage Thụy Điển Thư Giãn" }, { id: 5, name: "Tẩy Tế Bào Chết Muối Biển & Sữa Dừa" }],
      },
      transactionId: "VNP20260922005",
      bankCode: "MB",
      amount: 1200000,
      paymentDate: "2026-09-22T12:00:00Z",
      status: "SUCCESS",
      createdAt: "2026-09-22T12:00:00Z",
      updatedAt: "2026-09-22T12:00:00Z",
    },
  ];

  const paymentOrders: PaymentOrderResponse[] = [
    {
      id: 1,
      paymentMethod: "VNPAY",
      order: orders[0] as any,
      transactionId: "ORDVNP2026121601",
      amount: 970000,
      paymentDate: "2026-12-16T10:25:00Z",
      transactionTime: "10:25:00",
      bankCode: "VCB",
      status: "SUCCESS",
      note: "Thanh toán đơn hàng mỹ phẩm",
      createdAt: "2026-12-16T10:25:00Z",
      updatedAt: "2026-12-16T10:25:00Z",
    },
    {
      id: 2,
      paymentMethod: "GOOGLE_PAY",
      order: orders[1] as any,
      transactionId: "ORDGP2026121402",
      amount: 850000,
      paymentDate: "2026-12-14T15:10:00Z",
      transactionTime: "15:10:00",
      bankCode: "MASTERCARD",
      status: "SUCCESS",
      note: "Thanh toán Google Pay",
      createdAt: "2026-12-14T15:10:00Z",
      updatedAt: "2026-12-14T15:10:00Z",
    },
    {
      id: 3,
      paymentMethod: "VNPAY",
      order: orders[3] as any,
      transactionId: "ORDVNP2026112003",
      amount: 680000,
      paymentDate: "2026-11-20T17:05:00Z",
      transactionTime: "17:05:00",
      bankCode: "ACB",
      status: "SUCCESS",
      note: "Thanh toán tại quầy",
      createdAt: "2026-11-20T17:05:00Z",
      updatedAt: "2026-11-20T17:05:00Z",
    },
  ];

  const discountCodes: DiscountCodeResponse[] = [
    {
      discountCodeId: 1,
      nameDiscount: "Ưu đãi Khách Hàng Mới",
      code: "HELLO100",
      discountAmount: 100000,
      discountDes: "Giảm trực tiếp 100.000đ cho hóa đơn từ 500.000đ",
      startDate: "2026-01-01",
      expiredDate: "2027-12-31",
      status: "ACTIVE",
    },
    {
      discountCodeId: 2,
      nameDiscount: "Giáng Sinh An Lành",
      code: "XMAS2026",
      discountAmount: 150000,
      discountDes: "Giảm 150.000đ cho liệu trình Đá Nóng & Collagen",
      startDate: "2026-12-01",
      expiredDate: "2027-01-15",
      status: "ACTIVE",
    },
    {
      discountCodeId: 3,
      nameDiscount: "Tri Ân Hội Viên VIP",
      code: "VIP200K",
      discountAmount: 200000,
      discountDes: "Ưu đãi đặc biệt dành cho khách hàng VIP",
      startDate: "2026-06-01",
      expiredDate: "2027-06-01",
      status: "ACTIVE",
    },
  ];

  return {
    roles,
    positions,
    departments,
    categories,
    services,
    products,
    staffs,
    staffAccounts,
    customers,
    appointments,
    assignments,
    orders,
    payments,
    paymentOrders,
    discountCodes,
  };
};

export const getDemoDb = (): DemoDb => {
  try {
    const raw = localStorage.getItem(DEMO_DB_KEY);
    if (raw) {
      return JSON.parse(raw) as DemoDb;
    }
  } catch (e) {
    console.warn("Không thể đọc demo DB từ localStorage, tạo mới:", e);
  }
  const initial = createInitialDemoDb();
  saveDemoDb(initial);
  return initial;
};

export const saveDemoDb = (db: DemoDb): void => {
  try {
    localStorage.setItem(DEMO_DB_KEY, JSON.stringify(db));
  } catch (e) {
    console.warn("Không thể lưu demo DB vào localStorage:", e);
  }
};

export const resetDemoDb = (): DemoDb => {
  const initial = createInitialDemoDb();
  saveDemoDb(initial);
  return initial;
};

export const nextId = (items: { id?: number; staffId?: number; positionId?: number; departmentId?: number; categoryId?: number; discountCodeId?: number }[]): number => {
  const max = items.reduce((acc, item) => {
    const val = item.id ?? item.staffId ?? item.positionId ?? item.departmentId ?? item.categoryId ?? item.discountCodeId ?? 0;
    return val > acc ? val : acc;
  }, 0);
  return max + 1;
};

export const downloadDemoCsv = (filename: string, headers: string[], rows: (string | number)[][]): void => {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? "").replace(/"/g, '""');
    return `"${str}"`;
  };
  const csvContent =
    "\uFEFF" +
    [headers.map(escapeCell).join(","), ...rows.map((r) => r.map(escapeCell).join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename.replace(/\.xlsx$/i, ".csv"));
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

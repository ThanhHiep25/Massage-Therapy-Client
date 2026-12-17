import axios from "axios";
import { Order } from "../interface/Order_interface";
import { DEMO_MODE, downloadDemoCsv, getDemoDb, nextId, saveDemoDb } from "../mock/demoData";

// Khởi tạo axios instance
const api = axios.create({
  //baseURL: "https://massage-therapy-production.up.railway.app/api",
  baseURL: import.meta.env.VITE_URL_SERVER,
  withCredentials: true, // Đảm bảo gửi cookie tự động
});

// Thêm sản phẩm
export const createOrder = (data: Order) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const now = new Date().toISOString();
    const cus = data.userId ? db.customers.find((c) => c.id === Number(data.userId)) : undefined;
    const orderItems = data.orderItems.map((item, idx) => {
      const prod = db.products.find((p) => p.id === item.productId) || db.products[0];
      const price = prod ? prod.price : 0;
      return {
        id: idx + 1,
        product: prod as any,
        quantity: item.quantity,
        price,
        subTotal: price * item.quantity,
      };
    });
    const totalAmount = orderItems.reduce((sum, i) => sum + i.subTotal, 0);
    const newOrder = {
      id: nextId(db.orders),
      user: cus,
      guestName: cus ? null : data.guestName || "Khách vãng lai",
      orderDate: now,
      totalAmount,
      status: "PENDING",
      shippingAddress: data.shippingAddress || cus?.address || "Tại quầy Spa Royal",
      shippingPhone: data.shippingPhone || cus?.phone || "0901234567",
      notes: data.notes || "",
      orderItems,
      createdAt: now,
      updatedAt: now,
      isNew: true,
    };
    db.orders.unshift(newOrder);
    saveDemoDb(db);
    return Promise.resolve({ data: newOrder });
  }
  try {
    return api.post("/orders/create", data);
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};

// Lấy sản phẩm
export const getAllOrders = async () => {
  if (DEMO_MODE) return getDemoDb().orders;
  try {
    const response = await api.get("/orders");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};

// Xuất excel danh sách sản phẩm
export const exportOrdersToExcel = async () => {
  if (DEMO_MODE) {
    const orders = getDemoDb().orders;
    downloadDemoCsv(
      "Danh_sach_don_hang.xlsx",
      ["ID", "Khách hàng", "Ngày đặt", "Tổng tiền (VND)", "SĐT", "Địa chỉ", "Trạng thái"],
      orders.map((o) => [o.id, o.user?.name || o.guestName || "Khách vãng lai", o.orderDate, o.totalAmount, o.shippingPhone, o.shippingAddress, o.status])
    );
    return;
  }
  try {
    const response = await api.get("/orders/export/excel", {
      responseType: 'blob',
    });

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;

    // Lấy ngày tháng năm hiện tại
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0'); // Tháng bắt đầu từ 0
    const day = String(now.getDate()).padStart(2, '0');

    // Tạo tên file kết hợp
    const filename = `Danh_sach_don_hang_${year}${month}${day}.xlsx`;
    link.setAttribute('download', filename);

    document.body.appendChild(link);
    link.click();
    window.URL.revokeObjectURL(url);

  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to export employees.");
    }
  }
};


// Xóa sản phẩm
export const deleteOrder = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.orders = db.orders.filter((o) => o.id !== id);
    saveDemoDb(db);
    return { message: "Deleted" };
  }
  try {
    const response = await api.delete(`/orders/${id}`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};


// Trạng thái đã giao
export const deliveredOrder = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.orders = db.orders.map((o) => (o.id === id ? { ...o, status: "DELIVERED" } : o));
    saveDemoDb(db);
    return { message: "DELIVERED" };
  }
  try {
    const response = await api.put(`/orders/${id}/delivered`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};

// Cập nhật trạng thái hủy
export const cancelOrder = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.orders = db.orders.map((o) => (o.id === id ? { ...o, status: "CANCELLED" } : o));
    saveDemoDb(db);
    return { message: "CANCELLED" };
  }
  try {
    const response = await api.put(`/orders/${id}/cancelled`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};


// cập nhật trạng thái thanh toán
export const paidOrder = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.orders = db.orders.map((o) => (o.id === id ? { ...o, status: "PAID" } : o));
    saveDemoDb(db);
    return { message: "PAID" };
  }
  try {
    const response = await api.put(`/orders/${id}/paid`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};

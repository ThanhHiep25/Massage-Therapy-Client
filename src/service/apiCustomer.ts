import axios from "axios";
import { CustomerData, CustomerDataFull } from "../interface/CustomerData_interface";
import { DEMO_MODE, downloadDemoCsv, getDemoDb, nextId, saveDemoDb } from "../mock/demoData";

// Khởi tạo axios instance
const api = axios.create({
  //baseURL: "https://massage-therapy-production.up.railway.app/api",
  baseURL: import.meta.env.VITE_URL_SERVER,
  withCredentials: true, // Đảm bảo gửi cookie tự động
});

// Customers - Khách Hàng -----------------------------------------------------------------------------------------------------------
// Lấy danh sách khách hàng
export const getCustomers = async () => {
    if (DEMO_MODE) return getDemoDb().customers;
    try {
      const response = await api.get("/auth/customers");
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response) {
        throw error;
      } else {
        throw new Error("Failed to fetch customers.");
      }
    }
  };

  // Xuất Excel danh sách khách hàng
  export const exportCustomersToExcel = async () => {
    if (DEMO_MODE) {
      const customers = getDemoDb().customers;
      downloadDemoCsv(
        "Danh_sach_khach_hang.xlsx",
        ["ID", "Họ tên", "Email", "SĐT", "Địa chỉ", "Trạng thái"],
        customers.map((c) => [c.id, c.name, c.email, c.phone, c.address || "", c.status])
      );
      return;
    }
    try {
      const response = await api.get("/auth/export/excel", {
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
      const filename = `Danh_sach_khach_hang_${year}${month}${day}.xlsx`;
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
  
  // Khách hàng đăng ký tài khoản
  export const addCustomer = async (data: CustomerData) => {
    if (DEMO_MODE) return addCustomerNoOTP(data);
    try {
      const response = await api.post("/auth/register", data);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response) {
        throw error;
      } else {
        throw new Error("Failed to add customer.");
      }
    }
  };
  
  // Thêm khách hàng
  export const addCustomerNoOTP = async (data: CustomerData) => {
    if (DEMO_MODE) {
      const db = getDemoDb();
      const now = new Date().toISOString();
      const newCus: CustomerDataFull = {
        id: nextId(db.customers),
        name: data.name,
        email: data.email,
        phone: data.phone,
        address: data.address || "",
        description: data.description || "Khách hàng mới",
        imageUrl: data.imageUrl || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop",
        status: "ACTIVATE",
        role: "user",
        createdAt: now,
        updatedAt: now,
        isNew: true,
      };
      db.customers.unshift(newCus);
      saveDemoDb(db);
      return newCus;
    }
    try {
      const response = await api.post("/auth/create", data);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        throw error; // ⚡ Throw toàn bộ lỗi để giữ nguyên context
      } else {
        throw new Error("Failed to add customer.");
      }
    }
  };
  
  // Xoá khách hàng
  export const deleteCustomer = async (id: number) => {
    if (DEMO_MODE) {
      const db = getDemoDb();
      db.customers = db.customers.filter((c) => c.id !== id);
      db.staffAccounts = db.staffAccounts.filter((c) => c.id !== id);
      saveDemoDb(db);
      return { message: "Deleted" };
    }
    try {
      const response = await api.delete(`/auth/${id}`);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response) {
        throw error;
      } else {
        throw new Error("Failed to delete customer.");
      }
    }
  };
  
  // Khóa tài khoản
  export const blockCustomer = async (id: number) => {
    if (DEMO_MODE) {
      const db = getDemoDb();
      db.customers = db.customers.map((c) => (c.id === id ? { ...c, status: "BLOCKED" } : c));
      db.staffAccounts = db.staffAccounts.map((c) => (c.id === id ? { ...c, status: "BLOCKED" } : c));
      saveDemoDb(db);
      return { message: "Blocked" };
    }
    try {
      const response = await api.put(`/auth/${id}/block`);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response) {
        throw error;
      } else {
        throw new Error("Failed to block customer.");
      }
    }
  };
  
  // Cập nhật thông tin khách hàng
  export const updateCustomer = async (id: number, data: CustomerDataFull) => {
    if (DEMO_MODE) {
      const db = getDemoDb();
      const now = new Date().toISOString();
      db.customers = db.customers.map((c) => (c.id === id ? { ...c, ...data, updatedAt: now } : c));
      db.staffAccounts = db.staffAccounts.map((c) => (c.id === id ? { ...c, ...data, updatedAt: now } : c));
      saveDemoDb(db);
      return db.customers.find((c) => c.id === id) || db.staffAccounts.find((c) => c.id === id);
    }
    try {
      const response = await api.put(`/auth/${id}`, data);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response) {
        throw error;
      } else {
        throw new Error("Failed to update customer.");
      }
    }
  };
  
  // Activate customer
  export const activeCus = async (id: number) => {
    if (DEMO_MODE) {
      const db = getDemoDb();
      db.customers = db.customers.map((c) => (c.id === id ? { ...c, status: "ACTIVATE" } : c));
      db.staffAccounts = db.staffAccounts.map((c) => (c.id === id ? { ...c, status: "ACTIVATE" } : c));
      saveDemoDb(db);
      return { message: "Activated" };
    }
    try {
      const response = await api.put(`/auth/${id}/activate`);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response) {
        throw error;
      } else {
        throw new Error("Failed to active customer.");
      }
    }
  };
  
  // Deactive customer
  
  export const deactiveCus = async (id: number) => {
    if (DEMO_MODE) {
      const db = getDemoDb();
      db.customers = db.customers.map((c) => (c.id === id ? { ...c, status: "DEACTIVATED" } : c));
      db.staffAccounts = db.staffAccounts.map((c) => (c.id === id ? { ...c, status: "DEACTIVATED" } : c));
      saveDemoDb(db);
      return { message: "Deactivated" };
    }
    try {
      const response = await api.put(`/auth/${id}/deactivated`);
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response) {
        throw error;
      } else {
        throw new Error("Failed to deactive customer.");
      }
    }
  };
  
  
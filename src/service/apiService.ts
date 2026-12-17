import axios from "axios";
import { CategoryForm, ServiceSPAForm, ServiceSPAFormUpdate } from "../interface/ServiceSPA_interface";
import { DEMO_ADMIN_USER, DEMO_MODE, downloadDemoCsv, getDemoDb, nextId, saveDemoDb } from "../mock/demoData";

// Khởi tạo axios instance
const api = axios.create({
  //baseURL: "https://massage-therapy-production.up.railway.app/api",
  baseURL: import.meta.env.VITE_URL_SERVER,
  withCredentials: true, // Đảm bảo gửi cookie tự động
});

// Auth - Đăng nhập, Đăng ký, Đăng xuất -----------------------------------------------------------------------------------------------------------

// Lấy thông tin người dùng từ ID
export const getUserById = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    return (
      db.customers.find((c) => c.id === id) ||
      db.staffAccounts.find((s) => s.id === id) ||
      DEMO_ADMIN_USER
    );
  }
  try {
    const response = await api.get(`/auth/users/${id}`, {
      // Không cần thêm header 'Authorization' nếu backend kiểm tra cookie trực tiếp
    });
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to fetch user data.");
    }
  }
};


//Role - Quyền -----------------------------------------------------------------------------------------------------------
// Lấy danh sách quyền
export const getRoles = async () => {
  if (DEMO_MODE) return getDemoDb().roles;
  try {
    const response = await api.get("/roles");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to fetch roles.");
    }
  }
};


// Dịch vụ SPA ----------------------------------------------------------------

export const getServiceSPA = async () => {
  if (DEMO_MODE) return getDemoDb().services;
  try {
    const response = await api.get("/service-spa");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to fetch service SPA.");
    }
  }
};

export const addServiceSPA = async (data: ServiceSPAForm) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const now = new Date().toISOString();
    const newSrv = {
      id: nextId(db.services),
      name: data.name,
      description: data.description,
      price: Number(data.price),
      duration: Number(data.duration),
      categoryId: Number(data.categoryId),
      images: data.imageUrls?.length ? data.imageUrls : ["https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600&fit=crop"],
      serviceType: data.serviceType,
      steps: (data.steps || []).map((st, idx) => ({ stepId: idx + 1, stepOrder: st.stepOrder, description: st.description })),
      status: "ACTIVE",
      createdAt: now,
      updatedAt: now,
    };
    db.services.unshift(newSrv);
    saveDemoDb(db);
    return newSrv;
  }
  try {
    const response = await api.post("/service-spa", data);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Không thể kết nối đến server.");
    }
  }
};


export const deleteServiceSPA = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.services = db.services.filter((s) => s.id !== id);
    saveDemoDb(db);
    return { message: "Deleted" };
  }
  try {
    const response = await api.delete(`/service-spa/${id}`);
    console.log("API Response:", response.data);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Không thể kết nối server");
    }
  }
};

export const updateServiceSPA = async (id: number, data: ServiceSPAFormUpdate) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const now = new Date().toISOString();
    db.services = db.services.map((s) =>
      s.id === id ? { ...s, ...data, updatedAt: now } : s
    );
    saveDemoDb(db);
    return db.services.find((s) => s.id === id);
  }
  try {
    const response = await api.put(`/service-spa/${id}`, data);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to update service SPA.");
    }
  }
};

// Activate the service

export const activateServiceSPA = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.services = db.services.map((s) => (s.id === id ? { ...s, status: "ACTIVE" } : s));
    saveDemoDb(db);
    return { message: "Activated" };
  }
  try {
    const response = await api.put(`/service-spa/activate/${id}`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to activate service SPA.");
    }
  }
};

// Deactivate the service

export const deactivateServiceSPA = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.services = db.services.map((s) => (s.id === id ? { ...s, status: "INACTIVE" } : s));
    saveDemoDb(db);
    return { message: "Deactivated" };
  }
  try {
    const response = await api.put(`/service-spa/deactivate/${id}`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to deactivate service SPA.");
    }
  }
};


// Category - Danh mục ----------------------------------------------------------------

export const getCategories = async () => {
  if (DEMO_MODE) return getDemoDb().categories;
  try {
    const response = await api.get("/categories");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to fetch categories.");
    }
  }
};

export const addCategory = async (data: CategoryForm) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const newCat = { categoryId: nextId(db.categories), categoryName: data.categoryName };
    db.categories.push(newCat);
    saveDemoDb(db);
    return newCat;
  }
  try {
    const response = await api.post("/categories",  data );
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to add category.");
    }
  }
};


// Thống kế tổng số lượng dịch vụ ----------------------------------------------------------------

export const getCountServiceSPA = async () => {
  if (DEMO_MODE) return getDemoDb().services.length;
  try {
    const response = await api.get("/service-spa/count");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to fetch statistics.");
    }
  }
};

// Thống kê số lượng dịch vụ theo danh mục

export const getCountServiceSPAByCategory = async () => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const counts: Record<string, number> = {};
    for (const cat of db.categories) {
      counts[cat.categoryName] = db.services.filter((s) => s.categoryId === cat.categoryId).length;
    }
    return counts;
  }
  try {
    const response = await api.get("/service-spa/count-by-category");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to fetch statistics.");
    }
  }
};


// Xuất sang Excel

export const exportServiceSPAToExcel = async () => {
  if (DEMO_MODE) {
    const services = getDemoDb().services;
    downloadDemoCsv(
      "Danh_sach_dich_vu.xlsx",
      ["ID", "Tên dịch vụ", "Giá (VND)", "Thời lượng (phút)", "Loại dịch vụ", "Trạng thái"],
      services.map((s) => [s.id, s.name, s.price, s.duration, s.serviceType, s.status])
    );
    return;
  }
  try {
    const response = await api.get("/service-spa/export/excel", {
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
    const filename = `Danh_sach_dich_vu_${year}${month}${day}.xlsx`;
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
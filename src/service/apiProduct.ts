
import axios from "axios";
import { ProductForm } from "../interface/Products_interface";
import { DEMO_MODE, downloadDemoCsv, getDemoDb, nextId, saveDemoDb } from "../mock/demoData";

// Khởi tạo axios instance
const api = axios.create({
  //baseURL: "https://massage-therapy-production.up.railway.app/api",
  baseURL: import.meta.env.VITE_URL_SERVER,
  withCredentials: true, // Đảm bảo gửi cookie tự động
});


// Thêm sản phẩm

export const createProduct = (data: ProductForm) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const now = new Date().toISOString();
    const cat = db.categories.find((c) => c.categoryId === Number(data.categoryId));
    const newProd = {
      id: nextId(db.products),
      nameProduct: data.nameProduct,
      description: data.description,
      price: Number(data.price),
      category: { id: Number(data.categoryId) || 1, name: cat?.categoryName || "Sản phẩm Spa" },
      imageUrl: data.imageUrl || "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&fit=crop",
      quantity: Number(data.quantity) || 10,
      createdAt: now,
      updatedAt: now,
      productStatus: "ACTIVE",
      isNew: true,
    };
    db.products.unshift(newProd);
    saveDemoDb(db);
    return Promise.resolve({ data: newProd });
  }
  try {
    return api.post("/products/create", data);
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};


// Lấy sản phẩm
export const getProducts = async () => {
  if (DEMO_MODE) return getDemoDb().products;
  try {
    const response = await api.get("/products");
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
export const exportProductsToExcel = async () => {
  if (DEMO_MODE) {
    const products = getDemoDb().products;
    downloadDemoCsv(
      "Danh_sach_san_pham.xlsx",
      ["ID", "Tên sản phẩm", "Danh mục", "Giá (VND)", "Tồn kho", "Trạng thái"],
      products.map((p) => [p.id, p.nameProduct, p.category?.name || "", p.price, p.quantity, p.productStatus])
    );
    return;
  }
  try {
    const response = await api.get("/products/export/excel", {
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
    const filename = `Danh_sach_san_pham_${year}${month}${day}.xlsx`;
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
export const deleteProduct = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.products = db.products.filter((p) => p.id !== id);
    saveDemoDb(db);
    return { message: "Deleted" };
  }
  try {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};


// Cập nhật sản phẩm
export const updateProduct = async (id: number, data: ProductForm) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const now = new Date().toISOString();
    db.products = db.products.map((p) =>
      p.id === id ? { ...p, ...data, price: Number(data.price), quantity: Number(data.quantity), updatedAt: now } : p
    );
    saveDemoDb(db);
    return db.products.find((p) => p.id === id);
  }
  try {
    const response = await api.put(`/products/${id}`, data);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};

// activate sản phảm
export const activateProduct = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.products = db.products.map((p) => (p.id === id ? { ...p, productStatus: "ACTIVE" } : p));
    saveDemoDb(db);
    return { message: "Activated" };
  }
  try {
    const response = await api.put(`/products/${id}/activate`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};


// deactivate sản phẩm
export const deactivateProduct = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.products = db.products.map((p) => (p.id === id ? { ...p, productStatus: "INACTIVE" } : p));
    saveDemoDb(db);
    return { message: "Deactivated" };
  }
  try {
    const response = await api.put(`/products/${id}/deactivate`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};

// set trạng thái sale sản phẩm
export const saleProduct = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.products = db.products.map((p) => (p.id === id ? { ...p, productStatus: "SALE" } : p));
    saveDemoDb(db);
    return { message: "SALE" };
  }
  try {
    const response = await api.put(`/products/${id}/sale`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};

// cập nhạt lại số lượng sản phảm khi đặt

export const updatesaleProduct = async (id: number, quantity:number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.products = db.products.map((p) =>
      p.id === id ? { ...p, quantity: Math.max(0, p.quantity - quantity) } : p
    );
    saveDemoDb(db);
    return db.products.find((p) => p.id === id);
  }
  try {
    const response = await api.put(`/products/${id}/sale/${quantity}`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noi den server");
    }
  }
};


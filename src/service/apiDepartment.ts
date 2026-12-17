import axios from "axios";
import { DepartmentIS } from "../interface/Department_interface";
import { DEMO_MODE, getDemoDb, nextId, saveDemoDb } from "../mock/demoData";

// Khởi tạo axios instance
const api = axios.create({
  //baseURL: "https://massage-therapy-production.up.railway.app/api",
  baseURL: import.meta.env.VITE_URL_SERVER,
  withCredentials: true, // Đảm bảo gửi cookie tự động
});

// Departments
export const getDepartments = async () => {
  if (DEMO_MODE) return getDemoDb().departments;
  try {
    const response = await api.get("/department");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noidden server");
    }
  }
};

// Add Department
export const addDepartment = async (data: DepartmentIS) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const now = new Date().toISOString();
    const newDept = {
      departmentId: nextId(db.departments),
      departmentName: data.departmentName,
      description: data.description || "",
      createdAt: now,
      updatedAt: now,
      status: "ACTIVE",
    };
    db.departments.push(newDept);
    saveDemoDb(db);
    return newDept;
  }
  try {
    const response = await api.post("/department/create", data);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noidden server");
    }
  }
};

// Update Department
export const updateDepartment = async (id: number, data: DepartmentIS) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const now = new Date().toISOString();
    db.departments = db.departments.map((d) =>
      d.departmentId === id ? { ...d, ...data, updatedAt: now } : d
    );
    saveDemoDb(db);
    return db.departments.find((d) => d.departmentId === id);
  }
  try {
    const response = await api.put(`/department/${id}`, data);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noidden server");
    }
  }
};

// Delete Department
export const deleteDepartment = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.departments = db.departments.filter((d) => d.departmentId !== id);
    saveDemoDb(db);
    return { message: "Deleted" };
  }
  try {
    const response = await api.delete(`/department/${id}`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noidden server");
    }
  }
};

// activate Department
export const activateDepartment = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.departments = db.departments.map((d) => (d.departmentId === id ? { ...d, status: "ACTIVE" } : d));
    saveDemoDb(db);
    return { message: "Activated" };
  }
  try {
    const response = await api.put(`/department/${id}/activate`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noidden server");
    }
  }
};

// deactivate Department
export const deactivateDepartment = async (id: number) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    db.departments = db.departments.map((d) => (d.departmentId === id ? { ...d, status: "INACTIVE" } : d));
    saveDemoDb(db);
    return { message: "Deactivated" };
  }
  try {
    const response = await api.put(`/department/${id}/deactivate`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Khong the ket noidden server");
    }
  }
};
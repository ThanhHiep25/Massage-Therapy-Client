import axios from "axios";
import { RegisterUserData } from "../interface/RegisterUserData_interface";
import { VerifyOtpData } from "../interface/VerifyOtpData_interface";
import { LoginUserData } from "../interface/LoginUserData_interface";
import { ChangePasswordData } from "../interface/ChangePassword_interface";
import { DEMO_ADMIN_USER, DEMO_MODE, getDemoDb, nextId, saveDemoDb } from "../mock/demoData";

// Khởi tạo axios instance
const api = axios.create({
  //baseURL: "https://massage-therapy-production.up.railway.app/api",
  baseURL: import.meta.env.VITE_URL_SERVER,
  withCredentials: true, // Đảm bảo gửi cookie tự động
});


// Đăng ký người dùng
export const registerUser =  async(data: RegisterUserData) =>{
  if (DEMO_MODE) {
    const db = getDemoDb();
    const id = nextId(db.customers);
    const now = new Date().toISOString();
    const newCus = {
      id,
      name: data.name || data.email.split("@")[0],
      email: data.email,
      phone: data.phone || "0900000000",
      address: data.address || "",
      description: "Khách hàng đăng ký mới (Demo)",
      imageUrl: data.imageUrl || DEMO_ADMIN_USER.imageUrl,
      status: "ACTIVATE",
      role: "user",
      createdAt: now,
      updatedAt: now,
    };
    db.customers.unshift(newCus);
    saveDemoDb(db);
    return { message: "Đăng ký thành công (Demo)", user: newCus };
  }
  try {
    const response = await api.post("/auth/register", data);   
      return response.data;
  }
  catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      throw error;
    } else {
      throw new Error("Failed to register user.");
    }
  }
}

export const registerStaff =  async(data: RegisterUserData) =>{
  if (DEMO_MODE) {
    const db = getDemoDb();
    const id = nextId(db.staffAccounts);
    const now = new Date().toISOString();
    const newAcc = {
      id,
      name: data.name || data.email.split("@")[0],
      email: data.email,
      phone: data.phone || "0900000000",
      address: data.address || "",
      description: "Nhân viên mới (Demo)",
      imageUrl: data.imageUrl || DEMO_ADMIN_USER.imageUrl,
      status: "ACTIVATE",
      role: "staff",
      createdAt: now,
      updatedAt: now,
    };
    db.staffAccounts.unshift(newAcc);
    saveDemoDb(db);
    return { message: "Đăng ký nhân viên thành công (Demo)", user: newAcc };
  }
  try {
    const response = await api.post("/auth/register-staff", data);   
      return response.data;
  }
  catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      throw error;
    } else {
      throw new Error("Failed to register user.");
    }
  }
}
  

export const verifyOtp = (data: VerifyOtpData) => {
  if (DEMO_MODE) {
    return Promise.resolve({ data: { message: "Xác thực OTP thành công (Demo)", verified: true, email: data.email } });
  }
  return api.post("/auth/verify-otp", data);
};

// Đăng nhập người dùng
export const loginUser = (data: LoginUserData) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const found = [...db.staffAccounts, ...db.customers].find(
      (u) => u.email.toLowerCase() === data.email?.toLowerCase()
    );
    const user = found
      ? { ...found, username: found.email.split("@")[0], roles: found.role || "admin" }
      : { ...DEMO_ADMIN_USER, email: data.email || DEMO_ADMIN_USER.email };
    return Promise.resolve({ data: { user, token: "demo-jwt-token" } });
  }
  return api.post("/auth/login", data);
};


export const logout = async () => {
  if (DEMO_MODE) {
    return { message: "Đăng xuất thành công (Demo)" };
  }
  const response = await api.post("/auth/logout", {});
  return response.data;
};

// Gửi email xác nhận đổi mật khẩu
export const sendResetPassword = async (email: string) => {
  if (DEMO_MODE) {
    return { message: `Đã gửi mã OTP demo đến ${email} (Nhập bất kỳ mã nào)` };
  }
  try {
    const response = await api.post("/auth/forgot-password", { email });
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to send OTP.");
    }
  }
};

// Đặt lại mật khẩu
export const resetPassword = async (
  email: string,
  otp: string,
  newPassword: string
) => {
  if (DEMO_MODE) {
    return { message: `Đặt lại mật khẩu thành công cho ${email} (Demo)` };
  }
  try {
    const response = await api.post("/auth/reset-password", {
      email,
      otp,
      newPassword,
    });
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to reset password.");
    }
  }
};


// Đổi mật khẩu
export const changePassword = async (data: ChangePasswordData) => {
  if (DEMO_MODE) {
    return { message: "Đổi mật khẩu thành công (Demo)" };
  }
  try {
    const { userId, oldPassword, newPassword } = data;
    const encodedOldPassword = encodeURIComponent(oldPassword);
    const encodedNewPassword = encodeURIComponent(newPassword);

    const url = `/auth/change-password?userId=${userId}&oldPassword=${encodedOldPassword}&newPassword=${encodedNewPassword}`;
    const response = await api.put(url, null);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      console.error("Non-Axios error in changePassword:", error);
      throw new Error("Failed to change password due to an unexpected error.");
    }
  }
};
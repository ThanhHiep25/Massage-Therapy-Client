import axios from "axios";
import { DEMO_MODE, getDemoDb, nextId, saveDemoDb } from "../mock/demoData";

// Khởi tạo axios instance
const api = axios.create({
    //baseURL: "https://massage-therapy-production.up.railway.app/api",
    baseURL: import.meta.env.VITE_URL_SERVER,
    withCredentials: true, // Đảm bảo gửi cookie tự động
  });


  /// Payment - Thanh Toán -----------------------------------------------------------------------------------------------------------
export const createPaymentOrder = async (data: any) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const order = db.orders.find((o) => o.id === Number(data.orderId)) || db.orders[0];
    const now = new Date().toISOString();
    const newPayOrder = {
      id: nextId(db.paymentOrders),
      paymentMethod: "VNPAY",
      order: order as any,
      transactionId: `ORD_VNP_DEMO_${Date.now()}`,
      amount: Number(data.amount) || order?.totalAmount || 300000,
      paymentDate: now,
      transactionTime: new Date().toTimeString().slice(0, 8),
      bankCode: "VCB",
      status: "SUCCESS",
      note: "Thanh toán đơn hàng Demo",
      createdAt: now,
      updatedAt: now,
    };
    db.paymentOrders.unshift(newPayOrder);
    if (order) {
      db.orders = db.orders.map((o) => (o.id === order.id ? { ...o, status: "PAID" } : o));
    }
    saveDemoDb(db);
    return { paymentUrl: "/payment-success", transaction: newPayOrder };
  }
  try {
    const response = await api.post("/payment-order/vnpay", data);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to create payment.");
    }
  } 
} 

// Google Pay
export const saveGooglePayPaymentInfo = async (payload: any) => {
  if (DEMO_MODE) {
    const db = getDemoDb();
    const now = new Date().toISOString();
    const newPayOrder = {
      id: nextId(db.paymentOrders),
      paymentMethod: "GOOGLE_PAY",
      order: db.orders[0] as any,
      transactionId: `ORD_GPAY_DEMO_${Date.now()}`,
      amount: Number(payload?.amount) || 300000,
      paymentDate: now,
      transactionTime: new Date().toTimeString().slice(0, 8),
      bankCode: "MASTERCARD",
      status: "SUCCESS",
      note: "Google Pay Demo",
      createdAt: now,
      updatedAt: now,
    };
    db.paymentOrders.unshift(newPayOrder);
    saveDemoDb(db);
    return { status: 200, data: newPayOrder };
  }
  try {
    const response = await api.post("/google-pay/save-payment-info", payload);
    return response; // Return the entire response to check status
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to save Google Pay payment info.");
    }
  }
};


// Lay giao dich theo id
export const getTransactionById = async (id: number) => {
  if (DEMO_MODE) return getDemoDb().paymentOrders.find((p) => p.id === id) || null;
  try {
    const response = await api.get(`/payment-order/vnpay/transaction/${id}`);
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to get transaction.");
    }
  } 
}



// Lay danh sach giao dich
export const getAllOrderPayment = async () => {
  if (DEMO_MODE) return getDemoDb().paymentOrders;
  try {
    const response = await api.get("/payment-order/vnpay/transactions");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to get transactions.");
    }
  } 
}

// Lay tong so tien khách hàng đã thanh toán
export const totalOrderAmountPayment = async () => {
  if (DEMO_MODE) {
    const total = getDemoDb().paymentOrders.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    return total.toLocaleString("en-US");
  }
  try {
    const response = await api.get("/payment-order/amountOrder/total");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to get total amount.");
    }
  } 
}

// Lay tong số lượng thanh toán
export const totalOrderPayment = async () => {
  if (DEMO_MODE) return getDemoDb().paymentOrders.length;
  try {
    const response = await api.get("/payment-order/vnpayOrder/total");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to get total amount.");
    }
  } 
}

// Thống kê doanh thu tháng
export const revenueOrderMonthly = async () => {
  if (DEMO_MODE) {
    const paymentOrders = getDemoDb().paymentOrders;
    const byMonth = new Map<string, { month: number; year: number; total: number }>();
    for (const p of paymentOrders) {
      const d = new Date(p.paymentDate);
      const month = d.getMonth() + 1;
      const year = d.getFullYear();
      const key = `${year}-${month}`;
      const cur = byMonth.get(key) || { month, year, total: 0 };
      cur.total += Number(p.amount) || 0;
      byMonth.set(key, cur);
    }
    return Array.from(byMonth.values())
      .sort((a, b) => a.year - b.year || a.month - b.month)
      .map((item) => ({
        month: item.month,
        year: item.year,
        totalRevenue: item.total.toLocaleString("en-US"),
      }));
  }
  try {
    const response = await api.get("/payment-order/revenueOrder/monthly");
    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error) && error.response) {
      throw error;
    } else {
      throw new Error("Failed to get total amount.");
    }
  } 
}
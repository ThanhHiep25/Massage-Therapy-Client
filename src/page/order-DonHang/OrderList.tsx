import { useEffect, useState } from "react";
import { cancelOrder, deleteOrder, deliveredOrder, exportOrdersToExcel, getAllOrders, paidOrder } from "../../service/apiOrder";
import { OrderResponse } from "../../interface/Order_interface";
import { motion } from "framer-motion";
import RenderNotFound from "../../components/notFound/renderNotFound";
import { CreditCard, Search } from "lucide-react";
import { Pagination } from "@mui/material";
import PaymentOrderModal from "../Payment/PaymentOrderModal";
import { FaFileExcel, FaLeaf } from "react-icons/fa";
import OrderStatus from "./OrderStatus";
import { toast, ToastContainer } from "react-toastify";

const pageSize = 8;
const OrderList = () => {
    const [orders, setOrders] = useState<OrderResponse[]>([]); // Danh sách đơn hàng
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState(""); // Trạng thái lọc
    const [selectedOrder, setSelectedOrder] = useState<OrderResponse | null>(null); // Đơn hàng được chọn
    const [isModalOpen, setIsModalOpen] = useState(false); // Trạng thái mở modal

    useEffect(() => {
        setLoading(true);
        try {
            fetchOrders();
        } catch (error: unknown) {
            console.error('Lỗi khi tải sản phẩm:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await getAllOrders();
            const now = new Date();
            const sortedOrders = response.sort((a: OrderResponse, b: OrderResponse) => {
                const dateA = new Date(a.orderDate);
                const dateB = new Date(b.orderDate);
                return dateB.getTime() - dateA.getTime();
            });
            setOrders(sortedOrders.map((order: OrderResponse) => ({
                ...order,
                isNew: (now.getTime() - new Date(order.orderDate).getTime()) / 1000 < 60,
            })));
        } catch (error) {
            console.error("Lỗi khi lấy danh sách đơn hàng:", error);
        }
    };

    // Tìm kiếm theo tên 
    const filteredOrders = orders.filter((order) => {
        const search = searchTerm.trim().toLowerCase(); // Loại bỏ khoảng trắng và chuyển về chữ thường
        return (
            order.guestName?.toLowerCase().includes(search) || // Tìm theo tên khách hàng ẩn danh
            order.user?.name.toLowerCase().includes(search) || // Tìm theo tên khách hàng
            order.id.toString().includes(search) // Tìm theo ID đơn hàng
        ) && (!statusFilter || order.status === statusFilter); // Lọc theo trạng thái nếu có
    });


    // Phân trang
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const currentOrders = filteredOrders.slice(startIndex, endIndex);

    const handlePageChange = (_: React.ChangeEvent<unknown>, value: number) => {
        setCurrentPage(value);
    };


    const handleOpenModal = (order: OrderResponse) => {
        setSelectedOrder(order); // Lưu thông tin đơn hàng được chọn
        setIsModalOpen(true); // Mở modal
    };

    const handleCloseModal = () => {
        setSelectedOrder(null); // Xóa thông tin đơn hàng được chọn
        setIsModalOpen(false); // Đóng modal
    };

    // Xóa đơn hàng
    const handleDeleteOrder = async (orderId: number, orderName: string) => {
        if (!window.confirm("Bạn muốn xóa đơn hàng này không?")) return;
        try {
            await deleteOrder(orderId);
            setOrders(orders.filter((order) => order.id !== orderId));
            toast.success(`Xóa đơn hàng #${orderName} thành công!`);
        } catch (error) {
            console.error("Lỗi khi xóa đơn hàng:", error);
            toast.error('Xóa đơn hàng thất bại!');
        }
    };

    // Cập nhật trạng thái đã giao
    const handleUpdateOrderDeliveredStatus = async (orderId: number, orderName: string) => {
        if (!window.confirm("Bạn muốn cập nhật trạng thái đơn hàng này không?")) return;
        try {
            await deliveredOrder(orderId);
            fetchOrders();
            toast.success(`Cập nhật trạng thái đơn hàng #${orderName} thành công!`);
        } catch (error) {
            console.error("Lỗi khi cập nhật trạng thái đơn hàng:", error);
            toast.error('Cập nhật trạng thái đơn hàng thất bại!');
        }
    };

    // Cập nhật trạng thái hủy
    const handleUpdateOrderCancelStatus = async (orderId: number, orderName: string) => {
        if (!window.confirm("Bạn muốn cập nhật trạng thái đơn hàng này không?")) return;
        try {
            await cancelOrder(orderId);
            fetchOrders();
            toast.success(`Cập nhật trạng thái đơn hàng #${orderName} thành công!`);
        } catch (error) {
            console.error("Lỗi khi cập nhật trạng thái đơn hàng:", error);
            toast.error('Cập nhật trạng thái đơn hàng thất bại!');
        }
    };

    // Cập nhạt trạng thái thanh toán
    const handleUpdateOrderPaidStatus = async (orderId: number, orderName: string) => {
        if (!window.confirm("Bạn muốn cập nhật trạng thái đơn hàng này không?")) return;
        try {
            await paidOrder(orderId);
            fetchOrders();
            toast.success(`Cập nhật trạng thái đơn hàng #${orderName} thành công!`);
        } catch (error) {
            console.error("Lỗi khi cập nhật trạng thái đơn hàng:", error);
            toast.error('Cập nhật trạng thái đơn hàng thất bại!');
        }
    }


    // Xuất excel lịch hẹn
    const exportExcel = async () => {
        try {
            await exportOrdersToExcel();
        } catch (error: unknown) {
            console.log('====================================');
            console.log("Lỗi khi xuat excel", error);
            console.log('====================================');
        }
    }

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-[70vh] gap-y-3">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-stone-200 border-t-[#1B4332] dark:border-stone-700 dark:border-t-[#C5A059]" />
                <span className="text-xs font-medium tracking-wide text-stone-500 dark:text-stone-400">
                    Đang tải danh sách đơn hàng...
                </span>
            </div>
        );
    }

    const pendingOrders = orders.filter((o) => o.status === "PENDING").length;
    const completedOrders = orders.filter((o) => o.status === "PAID" || o.status === "DELIVERED").length;
    const cancelledOrders = orders.filter((o) => o.status === "CANCELLED").length;

    return (
        <div className="w-full pb-16 space-y-6">
            <ToastContainer />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">
                    Danh sách đơn hàng
                </h2>
                <button
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-[13px] font-medium text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-[#141B18] dark:text-stone-200 dark:hover:bg-stone-800"
                    onClick={exportExcel}
                >
                    <FaFileExcel size={15} className="text-[#1B4332] dark:text-[#C5A059]" />
                    <span>Xuất Excel</span>
                </button>
            </div>

            {/* Quick Summary Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-stone-800 dark:bg-[#141B18]">
                    <p className="text-[11px] uppercase tracking-wider text-stone-500">Tổng đơn hàng</p>
                    <p className="mt-1 text-xl font-semibold tabular-nums text-stone-900 dark:text-stone-50">{orders.length}</p>
                </div>
                <div className="rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-stone-800 dark:bg-[#141B18]">
                    <p className="text-[11px] uppercase tracking-wider text-stone-500">Chờ xác nhận</p>
                    <p className="mt-1 text-xl font-semibold tabular-nums text-amber-600 dark:text-amber-400">{pendingOrders}</p>
                </div>
                <div className="rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-stone-800 dark:bg-[#141B18]">
                    <p className="text-[11px] uppercase tracking-wider text-stone-500">Đã thanh toán / Giao</p>
                    <p className="mt-1 text-xl font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">{completedOrders}</p>
                </div>
                <div className="rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-stone-800 dark:bg-[#141B18]">
                    <p className="text-[11px] uppercase tracking-wider text-stone-500">Đã hủy</p>
                    <p className="mt-1 text-xl font-semibold tabular-nums text-rose-600 dark:text-rose-400">{cancelledOrders}</p>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_220px] gap-3">
                <div className="relative min-w-0">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                        type="text"
                        className="w-full box-border rounded-lg border border-stone-200 bg-white pl-10 pr-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#1B4332] focus:outline-none dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100"
                        placeholder="Tìm kiếm theo tên khách hàng, mã đơn..."
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                    />
                </div>
                <select
                    className="w-full box-border rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-700 focus:border-[#1B4332] focus:outline-none dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100"
                    value={statusFilter}
                    onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                >
                    <option value="">Tất cả trạng thái</option>
                    <option value="DELIVERED">Đã giao</option>
                    <option value="PENDING">Chờ xác nhận</option>
                    <option value="CANCELLED">Đã hủy</option>
                    <option value="PAID">Đã thanh toán</option>
                </select>
            </div>

            {currentOrders.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {currentOrders.map((order) => (
                        <div
                            key={order.id}
                            className="flex flex-col justify-between rounded-xl border border-stone-200/80 bg-white p-5 transition hover:border-stone-300 dark:border-stone-800 dark:bg-[#141B18]"
                        >
                            <div>
                                {/* Header */}
                                <div className="flex items-start justify-between gap-3 pb-4 border-b border-stone-100 dark:border-stone-800">
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono text-xs font-semibold text-stone-500">#{order.id}</span>
                                            {order.isNew && (
                                                <span className="rounded-full bg-[#1B4332] px-2 py-0.5 text-[10px] font-medium text-white">
                                                    Mới
                                                </span>
                                            )}
                                        </div>
                                        <p className="mt-1 text-sm font-semibold text-stone-900 dark:text-stone-100 truncate">
                                            {order.user ? order.user.name : order.guestName || "Khách hàng vãng lai"}
                                        </p>
                                        <p className="text-[11px] tabular-nums text-stone-400">
                                            {new Date(order.orderDate).toLocaleString("vi-VN", {
                                                day: "2-digit",
                                                month: "2-digit",
                                                year: "numeric",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            })}
                                        </p>
                                    </div>
                                    <OrderStatus orderStatus={order.status} />
                                </div>

                                {/* Contact & Shipping */}
                                <div className="mt-3 space-y-1 text-xs text-stone-500 dark:text-stone-400">
                                    <p className="truncate"><span className="text-stone-400">Địa chỉ:</span> {order.shippingAddress || "Tại quầy"}</p>
                                    <p className="tabular-nums"><span className="text-stone-400">SĐT:</span> {order.shippingPhone || "Không có"}</p>
                                </div>

                                {/* Order Items */}
                                <div className="mt-4 space-y-2">
                                    <p className="text-[11px] font-medium uppercase tracking-wider text-stone-400">
                                        Sản phẩm ({order.orderItems.length})
                                    </p>
                                    <div className="space-y-2">
                                        {order.orderItems.slice(0, 2).map((item) => (
                                            <div key={item.id} className="flex items-center gap-2.5">
                                                <img
                                                    src={item.product.imageUrl}
                                                    alt={item.product.nameProduct}
                                                    className="h-9 w-9 rounded-md object-cover border border-stone-200 dark:border-stone-700 flex-shrink-0"
                                                />
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-xs font-medium text-stone-800 dark:text-stone-200 truncate">
                                                        {item.product.nameProduct}
                                                    </p>
                                                    <p className="text-[11px] tabular-nums text-stone-400">
                                                        {item.quantity} × {item.price.toLocaleString("vi-VN")} ₫
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                        {order.orderItems.length > 2 && (
                                            <p className="text-[11px] text-stone-400">
                                                + {order.orderItems.length - 2} sản phẩm khác
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="mt-5 pt-4 border-t border-stone-100 dark:border-stone-800 space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-stone-500">Tổng tiền</span>
                                    <span className="text-sm font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">
                                        {order.totalAmount.toLocaleString("vi-VN")} ₫
                                    </span>
                                </div>

                                {order.status !== "PAID" && (
                                    <div className="flex flex-wrap items-center gap-2">
                                        {order.status !== "CANCELLED" && (
                                            <button
                                                type="button"
                                                onClick={() => handleOpenModal(order)}
                                                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#1B4332]/25 bg-[#1B4332]/[0.07] px-3 py-2 text-xs font-medium text-[#1B4332] transition hover:bg-[#1B4332] hover:text-[#FAF8F5] dark:border-[#C5A059]/30 dark:bg-[#C5A059]/10 dark:text-[#C5A059]"
                                            >
                                                <CreditCard className="w-3.5 h-3.5" />
                                                <span>Thanh toán</span>
                                            </button>
                                        )}

                                        {order.status !== "DELIVERED" && order.status !== "CANCELLED" && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => handleUpdateOrderDeliveredStatus(order.id, order.id.toString())}
                                                    className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
                                                >
                                                    Đã giao
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleUpdateOrderCancelStatus(order.id, order.id.toString())}
                                                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 transition hover:bg-rose-100 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300"
                                                >
                                                    Hủy
                                                </button>
                                            </>
                                        )}

                                        {order.status !== "DELIVERED" && (
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteOrder(order.id, order.id.toString())}
                                                className="rounded-lg border border-stone-200 px-3 py-2 text-xs font-medium text-stone-500 transition hover:bg-rose-50 hover:text-rose-600 dark:border-stone-700"
                                            >
                                                Xóa
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <RenderNotFound />
            )}

            {filteredOrders.length > pageSize && (
                <div className="flex justify-center mt-6">
                    <Pagination
                        count={Math.ceil(filteredOrders.length / pageSize)}
                        page={currentPage}
                        onChange={handlePageChange}
                        color="primary"
                    />
                </div>
            )}

            {isModalOpen && selectedOrder && (
                <PaymentOrderModal
                    open={isModalOpen}
                    onClose={handleCloseModal}
                    order={selectedOrder}
                    handleUpdateOrderPaidStatus={handleUpdateOrderPaidStatus}
                />
            )}
        </div>
    );
};

export default OrderList;
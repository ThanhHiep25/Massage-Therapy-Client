import { useEffect, useState } from "react";
import { Listbox, Transition } from "@headlessui/react";
import { Fragment } from "react";
import { CheckIcon, ShoppingBag, Trash2 } from "lucide-react";
import { getCustomers } from "../../service/apiCustomer";
import { createOrder } from "../../service/apiOrder";
import { CustomerDataFull } from "../../interface/CustomerData_interface";
import { OrderItemResponse, Order } from "../../interface/Order_interface";
import { toast, ToastContainer } from "react-toastify";
import { motion } from "framer-motion";
import { updatesaleProduct } from "../../service/apiProduct";

const OrderAdd = () => {
    const [customers, setCustomers] = useState<CustomerDataFull[]>([]);
    const [selectedCustomer, setSelectedCustomer] = useState<CustomerDataFull | null>(null);
    const [searchCus, setSearchCus] = useState('');
    const [orderItems, setOrderItems] = useState<OrderItemResponse[]>([]); // Danh sách sản phẩm trong giỏ hàng
    const [address, setAddress] = useState<string>(""); // Địa chỉ giao hàng
    const [phone, setPhone] = useState<string>(""); // Số điện thoại
    const [notes, setNotes] = useState<string>(""); // Ghi chú

    useEffect(() => {
        const fetchData = async () => {
            const cus = await getCustomers();
            setCustomers(cus);
        };
        fetchData();

        // Lấy danh sách orderItems từ localStorage
        const storedOrderItems = JSON.parse(localStorage.getItem('orderItems') || '[]');
        setOrderItems(storedOrderItems);
    }, []);

    useEffect(() => {
        // Khi chọn khách hàng, tự động điền địa chỉ và số điện thoại
        if (selectedCustomer) {
            setAddress(selectedCustomer.address || ""); // Lấy địa chỉ từ khách hàng
            setPhone(selectedCustomer.phone || ""); // Lấy số điện thoại từ khách hàng
        } else {
            setAddress(""); // Reset nếu không có khách hàng
            setPhone(""); // Reset nếu không có khách hàng
        }
    }, [selectedCustomer]);

    const searchCustomer = customers.filter((cus) =>
        cus.name.toLowerCase().includes(searchCus.toLowerCase())
    );

    const handleIncreaseQuantity = (index: number) => {
        const updatedItems = [...orderItems];
        updatedItems[index].quantity += 1;
        setOrderItems(updatedItems);
        localStorage.setItem('orderItems', JSON.stringify(updatedItems));
    };

    const handleDecreaseQuantity = (index: number) => {
        const updatedItems = [...orderItems];
        if (updatedItems[index].quantity > 1) {
            updatedItems[index].quantity -= 1;
            setOrderItems(updatedItems);
            localStorage.setItem('orderItems', JSON.stringify(updatedItems));
        }
    };

    const handleRemoveItem = (index: number, name: string) => {
        if (!window.confirm(`Bạn muốn xóa ${name} khöng?`)) return;
        const updatedItems = orderItems.filter((_, i) => i !== index);
        setOrderItems(updatedItems);
        localStorage.setItem('orderItems', JSON.stringify(updatedItems));
        toast.success(`Xóa ${name} thành công.`);
    };

    const handleSubmitOrder = async () => {
        // Chuẩn bị dữ liệu đơn hàng
        const orderData: Order = {
            userId: selectedCustomer ? selectedCustomer.id : undefined, // Chỉ thêm userId nếu có khách hàng được chọn
            guestName: selectedCustomer ? "" : "Khách hàng vãng lai", // Nếu không có khách hàng, đặt tên là ẩn danh
            shippingAddress: address || "Mua tại cửa hàng",
            shippingPhone: phone || "",
            notes: notes || "Không có",
            orderItems: orderItems.map((item) => ({
                productId: item.id,
                quantity: item.quantity,
            })),
        };
    
        try {
            // Gọi API tạo đơn hàng
            await createOrder(orderData);
    
            // Gọi API cập nhật số lượng sản phẩm cho từng sản phẩm trong giỏ hàng
            for (const item of orderItems) {
                await updatesaleProduct(item.id, item.quantity); // Gọi API cập nhật số lượng
            }
    
            toast.success("Đặt hàng thành công và số lượng sản phẩm đã được cập nhật.");
            
            // Reset form
            setSelectedCustomer(null);
            setAddress("");
            setPhone("");
            setNotes("");
            setOrderItems([]);
            localStorage.removeItem("orderItems");
        } catch (error) {
            console.error("Lỗi khi đặt hàng:", error);
            toast.error("Lỗi khi đặt hàng hoặc cập nhật số lượng sản phẩm.");
        }
    };

    const totalOrderPrice = orderItems.reduce((total, item) => total + item.price * item.quantity, 0);

    return (
        <div className="w-full pb-16">
            <ToastContainer />

            <div className="mb-6">
                <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">
                    Giỏ hàng &amp; Tạo đơn hàng
                </h2>
                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                    Chọn khách hàng, điều chỉnh số lượng sản phẩm và xác nhận giao hàng.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Left 2/3: Customer & Cart Items */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Customer Select */}
                    <div className="rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18] p-5">
                        <label className="block text-sm font-semibold text-stone-900 dark:text-stone-100 mb-1">
                            Khách hàng
                        </label>
                        <p className="text-xs text-stone-500 mb-3">
                            Để trống nếu là khách vãng lai mua trực tiếp tại quầy.
                        </p>
                        <Listbox value={selectedCustomer} onChange={setSelectedCustomer}>
                            <div className="relative">
                                <Listbox.Button className="w-full rounded-lg border border-stone-200 bg-white px-4 py-3 text-left text-sm transition hover:border-stone-300 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100">
                                    {selectedCustomer ? (
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={selectedCustomer?.imageUrl || ""}
                                                alt="Avatar"
                                                className="h-10 w-10 rounded-full object-cover border border-stone-200 dark:border-stone-700 flex-shrink-0"
                                            />
                                            <div className="min-w-0">
                                                <p className="font-semibold text-stone-900 dark:text-stone-100 truncate">{selectedCustomer.name}</p>
                                                <p className="text-xs text-stone-500 dark:text-stone-400 truncate">{selectedCustomer.email}</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <span className="text-xs text-stone-400">Chọn khách hàng...</span>
                                    )}
                                </Listbox.Button>
                                <Transition
                                    as={Fragment}
                                    leave="transition ease-in duration-100"
                                    leaveFrom="opacity-100"
                                    leaveTo="opacity-0"
                                >
                                    <Listbox.Options className="absolute mt-1.5 max-h-60 overflow-auto w-full bg-white border border-stone-200 rounded-lg shadow-lg z-20 dark:bg-stone-900 dark:border-stone-700">
                                        <div className="sticky top-0 bg-white p-2 border-b border-stone-100 dark:bg-stone-900 dark:border-stone-800">
                                            <input
                                                type="text"
                                                placeholder="Tìm khách hàng..."
                                                value={searchCus}
                                                onChange={(e) => setSearchCus(e.target.value)}
                                                className="w-full px-3 py-1.5 border border-stone-200 rounded-md text-xs focus:outline-none focus:border-[#1B4332] dark:border-stone-700 dark:bg-stone-800 dark:text-white"
                                            />
                                        </div>
                                        {searchCustomer.map((cus) => (
                                            <Listbox.Option
                                                key={cus.id}
                                                value={cus}
                                                className={({ active }) =>
                                                    `cursor-pointer select-none relative px-3.5 py-2.5 ${active ? "bg-stone-100 dark:bg-stone-800" : ""}`
                                                }
                                            >
                                                {({ selected }) => (
                                                    <div className="flex items-center gap-3 pr-6">
                                                        <img
                                                            src={cus.imageUrl}
                                                            alt="Avatar"
                                                            className="w-9 h-9 rounded-full object-cover border border-stone-200 dark:border-stone-700 flex-shrink-0"
                                                        />
                                                        <div className="min-w-0">
                                                            <p className={`text-xs text-stone-900 dark:text-stone-100 truncate ${selected ? "font-semibold" : "font-medium"}`}>
                                                                {cus.name}
                                                            </p>
                                                            <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate">{cus.email}</p>
                                                        </div>
                                                        {selected && (
                                                            <CheckIcon className="w-4 h-4 text-[#1B4332] dark:text-[#C5A059] absolute right-3" />
                                                        )}
                                                    </div>
                                                )}
                                            </Listbox.Option>
                                        ))}
                                    </Listbox.Options>
                                </Transition>
                            </div>
                        </Listbox>
                    </div>

                    {/* Cart Items */}
                    <div className="rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18] p-5">
                        <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 pb-3 border-b border-stone-100 dark:border-stone-800 mb-4">
                            Sản phẩm trong giỏ ({orderItems.length})
                        </h3>
                        {orderItems.length > 0 ? (
                            <ul className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                                {orderItems.map((item, index) => (
                                    <li
                                        key={index}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-stone-200/80 bg-stone-50/50 p-3.5 dark:border-stone-800 dark:bg-stone-900/40"
                                    >
                                        <div className="flex items-center gap-3.5 min-w-0">
                                            <img
                                                src={item.imageUrl}
                                                alt={item.nameProduct}
                                                className="h-14 w-14 rounded-lg object-cover border border-stone-200 dark:border-stone-700 flex-shrink-0"
                                            />
                                            <div className="min-w-0">
                                                <p className="text-xs font-semibold text-stone-900 dark:text-stone-100 truncate">
                                                    {item.nameProduct}
                                                </p>
                                                <p className="text-[11px] tabular-nums text-stone-500 mt-0.5">
                                                    Đơn giá: {item.price.toLocaleString("vi-VN")} ₫
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between sm:justify-end gap-4">
                                            <div className="inline-flex items-center rounded-lg border border-stone-200 bg-white dark:border-stone-700 dark:bg-stone-900">
                                                <button
                                                    type="button"
                                                    onClick={() => handleDecreaseQuantity(index)}
                                                    className="px-2.5 py-1 text-xs font-medium text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800 rounded-l-lg"
                                                >
                                                    -
                                                </button>
                                                <span className="px-3 text-xs font-semibold tabular-nums text-stone-900 dark:text-stone-100">
                                                    {item.quantity}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleIncreaseQuantity(index)}
                                                    className="px-2.5 py-1 text-xs font-medium text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800 rounded-r-lg"
                                                >
                                                    +
                                                </button>
                                            </div>

                                            <div className="text-right min-w-[90px]">
                                                <p className="text-xs font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">
                                                    {(item.price * item.quantity).toLocaleString("vi-VN")} ₫
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveItem(index, item.nameProduct)}
                                                    className="mt-1 inline-flex items-center gap-1 text-[11px] text-rose-600 hover:underline"
                                                >
                                                    <Trash2 className="w-3 h-3" /> Xóa
                                                </button>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-200 py-10 text-stone-400 dark:border-stone-800">
                                <ShoppingBag className="h-7 w-7 mb-2 opacity-60" />
                                <p className="text-xs">Chưa có sản phẩm nào trong giỏ hàng</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right 1/3: Shipping & Summary */}
                <div className="rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18] p-5 space-y-4 lg:sticky lg:top-4">
                    <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 pb-3 border-b border-stone-100 dark:border-stone-800">
                        Thông tin giao hàng
                    </h3>

                    <div>
                        <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                            Địa chỉ giao hàng
                        </label>
                        <input
                            type="text"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            className="w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs text-stone-900 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-white"
                            placeholder="Nhập địa chỉ giao hàng..."
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                            Số điện thoại
                        </label>
                        <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs tabular-nums text-stone-900 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-white"
                            placeholder="Nhập số điện thoại..."
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                            Ghi chú <span className="text-stone-400 font-normal">(tuỳ chọn)</span>
                        </label>
                        <textarea
                            className="w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs text-stone-900 focus:border-[#1B4332] focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-white"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={3}
                            placeholder="Giao giờ hành chính, gói quà..."
                        />
                    </div>

                    <div className="border-t border-stone-100 pt-4 dark:border-stone-800 space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-stone-500">Tổng thanh toán</span>
                            <span className="text-lg font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">
                                {totalOrderPrice.toLocaleString("vi-VN")} ₫
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={handleSubmitOrder}
                            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B4332] px-4 py-2.5 text-[13px] font-medium text-[#FAF8F5] transition hover:bg-[#143326]"
                        >
                            <ShoppingBag className="w-4 h-4" />
                            <span>Tạo đơn hàng</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderAdd;
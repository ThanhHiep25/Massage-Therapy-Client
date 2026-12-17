import React, { useState } from 'react';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { ProductResponse } from '../../interface/Products_interface';

interface CartProductModalProps {
    product: ProductResponse | null;
    onClose: () => void;
}

const CartProductModal: React.FC<CartProductModalProps> = ({ product, onClose }) => {
    const [quantity, setQuantity] = useState(1);
    const [error, setError] = useState<string | null>(null);

    if (!product) {
        return null;
    }

    const handleOrder = () => {
        if (quantity > product.quantity) {
            setError(`Số lượng đặt không được vượt quá ${product.quantity}.`);
            return;
        }

        const orderItem = {
            ...product,
            quantity,
        };

        const existingOrders = JSON.parse(localStorage.getItem('orderItems') || '[]');
        const existingIndex: number = existingOrders.findIndex(
            (item: ProductResponse & { quantity: number }) => item.id === product.id
        );

        if (existingIndex !== -1) {
            existingOrders[existingIndex].quantity += quantity;
        } else {
            existingOrders.push(orderItem);
        }

        localStorage.setItem('orderItems', JSON.stringify(existingOrders));
        alert('Sản phẩm đã được thêm vào giỏ hàng!');
        onClose();
    };

    const handleIncrease = () => {
        if (quantity < product.quantity) {
            setQuantity((prev) => prev + 1);
            setError(null);
        } else {
            setError(`Số lượng đặt không được vượt quá tồn kho (${product.quantity}).`);
        }
    };

    const handleDecrease = () => {
        if (quantity > 1) {
            setQuantity((prev) => prev - 1);
            setError(null);
        }
    };

    const totalPrice = product.price * quantity;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4">
            <div className="relative w-full max-w-md rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#141B18] text-stone-900 dark:text-stone-100 shadow-2xl overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-stone-200/80 dark:border-stone-800 px-6 py-4">
                    <h2 className="text-lg font-semibold tracking-tight">Thêm vào giỏ hàng</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200 transition-colors"
                        aria-label="Đóng"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-5">
                    <div className="flex items-center gap-4">
                        <img
                            src={product.imageUrl}
                            alt={product.nameProduct}
                            className="h-20 w-20 shrink-0 rounded-xl object-cover border border-stone-200/80 dark:border-stone-800"
                        />
                        <div className="min-w-0">
                            <h3 className="text-base font-semibold text-stone-900 dark:text-stone-100 truncate">
                                {product.nameProduct}
                            </h3>
                            <p className="mt-1 text-sm font-mono font-semibold text-[#1B4332] dark:text-[#C5A059] tabular-nums">
                                {product.price.toLocaleString('vi-VN')} ₫
                            </p>
                            <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                                Tồn kho: <span className="font-mono">{product.quantity}</span>
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-stone-200/80 dark:border-stone-800 bg-[#FAF8F5] dark:bg-[#0F1412] px-4 py-3">
                        <span className="text-sm font-medium text-stone-700 dark:text-stone-300">Số lượng</span>
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={handleDecrease}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#141B18] text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                            >
                                <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums">
                                {quantity}
                            </span>
                            <button
                                type="button"
                                onClick={handleIncrease}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#141B18] text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                            >
                                <Plus className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>

                    {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

                    <div className="flex items-center justify-between border-t border-stone-200/80 dark:border-stone-800 pt-4">
                        <span className="text-sm text-stone-500 dark:text-stone-400">Thành tiền</span>
                        <span className="text-lg font-mono font-semibold text-[#1B4332] dark:text-[#C5A059] tabular-nums">
                            {totalPrice.toLocaleString('vi-VN')} ₫
                        </span>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-2.5 border-t border-stone-200/80 dark:border-stone-800 px-6 py-3.5 bg-[#FAF8F5]/60 dark:bg-[#0F1412]/60">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#141B18] px-4 py-2 text-[13px] font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                    >
                        Hủy
                    </button>
                    <button
                        type="button"
                        onClick={handleOrder}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] hover:bg-[#143326] px-4 py-2 text-[13px] font-medium text-[#FAF8F5] dark:bg-[#C5A059] dark:text-[#0F1412] transition-colors"
                    >
                        <ShoppingBag className="h-4 w-4" />
                        Thêm vào giỏ
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CartProductModal;

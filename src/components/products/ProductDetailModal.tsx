import React, { useState, useEffect, ChangeEvent } from 'react';
import { Pencil, Power, Trash2, X } from 'lucide-react';
import { ProductResponse } from '../../interface/Products_interface';
import { Category } from '../../interface/ServiceSPA_interface';
import { useAuth } from '../../hooks/AuthContext';

interface ProductDetailModalProps {
    product: ProductResponse | null;
    onClose: () => void;
    onUpdate: (id: number, formData: FormData) => Promise<void>;
    categories: Category[];
    handleDeleteProduct: (id: number) => void;
    handleDeactivateProduct: (id: number) => void;
    handleActivateProduct: (id: number) => void;
}

const inputClass =
    'w-full rounded-lg border border-stone-300/90 dark:border-stone-700 bg-white dark:bg-[#0F1412] px-3.5 py-2 text-[13px] text-stone-800 dark:text-stone-100 placeholder-stone-400 focus:border-[#1B4332] dark:focus:border-[#C5A059] focus:outline-none focus:ring-1 focus:ring-[#1B4332]/20 transition-colors';

const labelClass = 'block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5';

const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
    product,
    onClose,
    onUpdate,
    categories,
    handleDeleteProduct,
    handleDeactivateProduct,
    handleActivateProduct,
}) => {
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [nameProduct, setNameProduct] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState<number | ''>(0);
    const [quantity, setQuantity] = useState<number | ''>(0);
    const [categoryId, setCategoryId] = useState<number | ''>('');
    const [newImage, setNewImage] = useState<File | null>(null);
    const [previewImage, setPreviewImage] = useState<string | null>(null);

    useEffect(() => {
        if (product) {
            setNameProduct(product.nameProduct);
            setDescription(product.description || '');
            setPrice(product.price);
            setQuantity(product.quantity);
            setCategoryId(product.category?.id || '');
            setPreviewImage(product.imageUrl || null);
            setNewImage(null);
            setIsEditing(false);
        } else {
            setNameProduct('');
            setDescription('');
            setPrice('');
            setQuantity('');
            setCategoryId('');
            setPreviewImage(null);
            setNewImage(null);
            setIsEditing(false);
        }
    }, [product]);

    const handleInputChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = event.target;
        switch (name) {
            case 'nameProduct':
                setNameProduct(value);
                break;
            case 'description':
                setDescription(value);
                break;
            case 'price':
                setPrice(value === '' ? '' : Number(value));
                break;
            case 'quantity':
                setQuantity(value === '' ? '' : Number(value));
                break;
            default:
                break;
        }
    };

    const handleCategoryChange = (event: ChangeEvent<HTMLSelectElement>) => {
        setCategoryId(event.target.value === '' ? '' : Number(event.target.value));
    };

    const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            const file = event.target.files[0];
            setNewImage(file);
            setPreviewImage(URL.createObjectURL(file));
        }
    };

    const handleSave = async () => {
        if (!product) return;

        const formData = new FormData();
        formData.append('nameProduct', nameProduct);
        formData.append('description', description);
        formData.append('price', String(price));
        formData.append('quantity', String(quantity));
        if (categoryId !== '') {
            formData.append('categoryId', String(categoryId));
        }
        if (newImage) {
            formData.append('image', newImage);
        }

        await onUpdate(product.id, formData);
        setIsEditing(false);
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        if (product) {
            setNameProduct(product.nameProduct);
            setDescription(product.description || '');
            setPrice(product.price);
            setQuantity(product.quantity);
            setCategoryId(product.category?.id || '');
            setPreviewImage(product.imageUrl || null);
            setNewImage(null);
        }
    };

    if (!product) {
        return null;
    }

    const isActive = product.productStatus === 'ACTIVATE';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4">
            <div className="relative w-full max-w-lg rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#141B18] text-stone-900 dark:text-stone-100 shadow-2xl overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between gap-4 border-b border-stone-200/80 dark:border-stone-800 px-6 py-4">
                    <div className="min-w-0">
                        <h2 className="text-lg font-semibold tracking-tight truncate">
                            {isEditing ? 'Chỉnh sửa sản phẩm' : product.nameProduct}
                        </h2>
                        {!isEditing && (
                            <div className="mt-1 flex items-center gap-2">
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                        isActive
                                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                                            : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400'
                                    }`}
                                >
                                    <span className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-stone-400'}`} />
                                    {isActive ? 'Đang bán' : 'Ngừng bán'}
                                </span>
                                {product.category?.name && (
                                    <span className="text-xs text-stone-500 dark:text-stone-400">
                                        {product.category.name}
                                    </span>
                                )}
                            </div>
                        )}
                    </div>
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
                <div className="max-h-[70vh] overflow-y-auto px-6 py-5">
                    {isEditing ? (
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="nameProduct" className={labelClass}>Tên sản phẩm</label>
                                <input
                                    type="text"
                                    id="nameProduct"
                                    name="nameProduct"
                                    value={nameProduct}
                                    onChange={handleInputChange}
                                    className={inputClass}
                                />
                            </div>
                            <div>
                                <label htmlFor="description" className={labelClass}>Mô tả</label>
                                <textarea
                                    id="description"
                                    name="description"
                                    rows={3}
                                    value={description}
                                    onChange={handleInputChange}
                                    className={inputClass}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3.5">
                                <div>
                                    <label htmlFor="price" className={labelClass}>Giá (VNĐ)</label>
                                    <input
                                        type="number"
                                        id="price"
                                        name="price"
                                        value={price}
                                        onChange={handleInputChange}
                                        className={`${inputClass} font-mono`}
                                    />
                                </div>
                                <div>
                                    <label htmlFor="quantity" className={labelClass}>Số lượng</label>
                                    <input
                                        type="number"
                                        id="quantity"
                                        name="quantity"
                                        value={quantity}
                                        onChange={handleInputChange}
                                        className={`${inputClass} font-mono`}
                                    />
                                </div>
                            </div>
                            <div>
                                <label htmlFor="categoryId" className={labelClass}>Danh mục</label>
                                <select
                                    id="categoryId"
                                    value={categoryId}
                                    onChange={handleCategoryChange}
                                    className={inputClass}
                                >
                                    <option value="">Chọn danh mục</option>
                                    {categories.map((cat) => (
                                        <option key={cat.categoryId} value={cat.categoryId}>
                                            {cat.categoryName}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="image" className={labelClass}>Ảnh mới (tùy chọn)</label>
                                <input
                                    type="file"
                                    id="image"
                                    name="image"
                                    onChange={handleImageChange}
                                    className={inputClass}
                                />
                                {previewImage && (
                                    <img
                                        src={previewImage}
                                        alt="Preview"
                                        className="mt-2.5 h-28 w-28 object-cover rounded-xl border border-stone-200 dark:border-stone-700"
                                    />
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {product.imageUrl && (
                                <img
                                    src={product.imageUrl}
                                    alt={product.nameProduct}
                                    className="w-full max-h-64 object-cover rounded-xl border border-stone-200/80 dark:border-stone-800"
                                />
                            )}

                            <div className="grid grid-cols-2 gap-3">
                                <div className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-[#FAF8F5] dark:bg-[#0F1412] p-3.5">
                                    <p className="text-xs text-stone-500 dark:text-stone-400">Giá bán</p>
                                    <p className="mt-1 text-base font-mono font-semibold text-[#1B4332] dark:text-[#C5A059] tabular-nums">
                                        {product.price.toLocaleString('vi-VN')} ₫
                                    </p>
                                </div>
                                <div className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-[#FAF8F5] dark:bg-[#0F1412] p-3.5">
                                    <p className="text-xs text-stone-500 dark:text-stone-400">Tồn kho</p>
                                    <p className="mt-1 text-base font-mono font-semibold text-stone-900 dark:text-stone-100 tabular-nums">
                                        {product.quantity} sản phẩm
                                    </p>
                                </div>
                            </div>

                            <div className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-[#FAF8F5] dark:bg-[#0F1412] p-4">
                                <p className="text-xs font-medium text-stone-500 dark:text-stone-400 mb-1">Mô tả sản phẩm</p>
                                <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                                    {product.description || 'Chưa có mô tả.'}
                                </p>
                            </div>

                            <div className="flex flex-col gap-1 text-xs text-stone-500 dark:text-stone-400">
                                <span>
                                    Tạo lúc: {new Date(product.createdAt).toLocaleString('vi-VN')}
                                </span>
                                <span>
                                    Cập nhật: {new Date(product.updatedAt).toLocaleString('vi-VN')}
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-stone-200/80 dark:border-stone-800 px-6 py-3.5 bg-[#FAF8F5]/60 dark:bg-[#0F1412]/60">
                    {isEditing ? (
                        <>
                            <button
                                type="button"
                                onClick={() => handleDeleteProduct(product.id)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-[13px] font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 transition-colors"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                Xóa sản phẩm
                            </button>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={handleCancelEdit}
                                    className="rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#141B18] px-4 py-2 text-[13px] font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                                >
                                    Hủy
                                </button>
                                <button
                                    type="button"
                                    onClick={handleSave}
                                    className="rounded-lg bg-[#1B4332] hover:bg-[#143326] px-4 py-2 text-[13px] font-medium text-[#FAF8F5] dark:bg-[#C5A059] dark:text-[#0F1412] transition-colors"
                                >
                                    Lưu thay đổi
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <div>
                                {isActive ? (
                                    <button
                                        type="button"
                                        onClick={() => handleDeactivateProduct(product.id)}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-[13px] font-medium text-amber-800 hover:bg-amber-100 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300 transition-colors"
                                    >
                                        <Power className="h-3.5 w-3.5" />
                                        Ngừng bán
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => handleActivateProduct(product.id)}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-[13px] font-medium text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300 transition-colors"
                                    >
                                        <Power className="h-3.5 w-3.5" />
                                        Mở bán lại
                                    </button>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                {user?.roles === 'admin' && (
                                    <button
                                        type="button"
                                        onClick={() => setIsEditing(true)}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#1B4332]/25 bg-[#1B4332]/[0.07] px-4 py-2 text-[13px] font-medium text-[#1B4332] hover:bg-[#1B4332] hover:text-[#FAF8F5] dark:border-[#C5A059]/30 dark:bg-[#C5A059]/10 dark:text-[#C5A059] transition-colors"
                                    >
                                        <Pencil className="h-3.5 w-3.5" />
                                        Chỉnh sửa
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#141B18] px-4 py-2 text-[13px] font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                                >
                                    Đóng
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductDetailModal;

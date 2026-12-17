import React, { useEffect, useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { createProduct } from '../../service/apiProduct';
import { ProductForm } from '../../interface/Products_interface';
import { getCategories } from '../../service/apiService';
import { Category, CloudinaryResponse } from '../../interface/ServiceSPA_interface';
import { CloudUpload } from 'lucide-react';
import { DeleteForever } from '@mui/icons-material';
import axios, { AxiosResponse } from 'axios';
import { motion } from 'framer-motion'

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const PRODUCTS = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRODUCTS;
const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`


const ProductAdd: React.FC = () => {
    const [formData, setFormData] = useState<ProductForm>({
        nameProduct: '',
        description: '',
        price: 0,
        categoryId: 1,
        imageUrl: '',
        quantity: 0,
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [category, setCategory] = useState<Category[]>([]);
    const [imagePreviews, setImagePreviews] = useState<string[]>([]); // Chứa URL của ảnh đã chọn
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

    useEffect(() => {
        fetchCategory();
    }, []);


    const fetchCategory = async () => {
        try {
            const response = await getCategories();
            setCategory(response);
        } catch (error) {
            console.error('Error fetching category:', error);
        }
    };

    const validateInput = (name: string, value: string): string => {
        switch (name) {
            case 'price':
                if (!/^\d+(\.\d{1,2})?$/.test(value)) {
                    return 'Giá phải là số hợp lệ không được để trống.';
                }
                if (parseFloat(value) < 1000) {
                    return 'Giá phải tối thiểu là 1.000 VNĐ.';
                }
                break;
            case 'quantity':
                if (!/^\d+$/.test(value)) {
                    return 'Số lượng phải là số nguyên dương.';
                }
                if (parseInt(value) < 1) {
                    return 'Số lượng phải tối thiểu la 1.';
                }
                break;
            case 'nameProduct':
                if (value.trim().length === 0) {
                    return 'Tên sản phẩm không được để trống.';
                }
                break;
            case 'description':
                if (value.trim().length < 10) {
                    return 'Mô tả phải có ít nhất 10 ký tự.';
                }
                break;
            default:
                return '';
        }
        return '';
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;

        // Kiểm tra lỗi
        const error = validateInput(name, value);
        setErrors((prevErrors) => ({ ...prevErrors, [name]: error }));

        // Cập nhật dữ liệu form
        setFormData({ ...formData, [name]: value });
    };

    const uploadImagesToCloudinary = async (files: File[]): Promise<string | undefined> => {
        const cloudinaryUrl = CLOUDINARY_URL;
        const maxFileSize = 2048576; // 2MB

        // Chỉ xử lý file đầu tiên trong mảng (nếu có)
        if (files.length > 0) {
            const file = files[0];

            if (file.size > maxFileSize) {
                toast.error(`Tệp "${file.name}" quá lớn. Vui lòng chọn tệp dưới 2MB.`);
                return undefined;
            }

            const formData = new FormData();
            formData.append("file", file);
            formData.append(UPLOAD_PRESET, PRODUCTS);

            try {
                const response: AxiosResponse<CloudinaryResponse> = await axios.post(cloudinaryUrl, formData);
                return response.data.secure_url;
            } catch (error: unknown) {
                console.error(`Lỗi upload tệp "${file.name}":`, error);
                toast.error(`Lỗi tải tệp "${file.name}" lên Cloudinary.`);
                return undefined;
            }
        }

        return undefined; // Trường hợp không có file nào được chọn
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const newErrors: { [key: string]: string } = {};
        Object.keys(formData).forEach((key) => {
            const error = validateInput(key, formData[key as keyof ProductForm]?.toString() || '');
            if (error) {
                newErrors[key] = error;
            }
        });

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            toast.error('Vui lòng kiểm tra lại thông tin.');
            return;
        }

        setLoading(true);
        try {
            let imageUrl = ""; // Giá trị mặc định khi không có ảnh

            if (selectedFiles.length > 0) {
                const uploadedImageUrl = await uploadImagesToCloudinary(selectedFiles);
                if (uploadedImageUrl) {
                    imageUrl = uploadedImageUrl;
                } else {
                    toast.error("Lỗi: Không thể tải ảnh lên. Sản phẩm sẽ được thêm nhưng không có ảnh.");
                }
            }

            const finalData = { ...formData, imageUrl: imageUrl };
            const response = await createProduct(finalData);
            setFormData({
                nameProduct: '',
                description: '',
                price: 0,
                categoryId: 1,
                imageUrl: '',
                quantity: 0,
            });
            setImagePreviews([]);
            setSelectedFiles([]);
            toast.success(`Thêm sản phẩm "${response.data.nameProduct}" thành công!`);

        } catch (error: unknown) {
            if (axios.isAxiosError(error) && error.response?.data?.code === 1006) {
                toast.warning("Sản phẩm này đã tồn tại");
            }
            else {
                toast.error("Đã xảy ra lỗi không xác định.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return;

        const file = e.target.files[0]; // Lấy file đầu tiên
        if (file.size > 1048576) {
            toast.error("Ảnh quá lớn. Vui lòng chọn ảnh dưới 1MB.");
            return;
        }

        setSelectedFiles([file]); // Lưu một file duy nhất
        setImagePreviews([URL.createObjectURL(file)]); // Hiển thị một ảnh xem trước
    };

    const removeImage = (index: number) => {
        setImagePreviews((prev) => prev.filter((_, i) => i !== index));
        setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    };

    return (
        <div className="w-full pb-16">
            <ToastContainer />

            <div className="mb-6">
                <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">
                    Thêm sản phẩm mới
                </h2>
                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                    Nhập thông tin sản phẩm, giá bán, tồn kho và hình ảnh minh họa.
                </p>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Left 2/3: Product Info */}
                <div className="lg:col-span-2 rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18] p-6 space-y-5">
                    <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 pb-3 border-b border-stone-100 dark:border-stone-800">
                        Thông tin sản phẩm
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="nameProduct" className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                                Tên sản phẩm
                            </label>
                            <input
                                type="text"
                                id="nameProduct"
                                name="nameProduct"
                                placeholder="Tinh dầu oải hương..."
                                value={formData.nameProduct}
                                onChange={handleChange}
                                required
                                className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-sm focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                            />
                            {errors.nameProduct && <p className="mt-1 text-xs text-rose-500">{errors.nameProduct}</p>}
                        </div>

                        <div>
                            <label htmlFor="categoryId" className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                                Danh mục
                            </label>
                            <select
                                id="categoryId"
                                name="categoryId"
                                className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-sm focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                                value={formData.categoryId}
                                onChange={handleChange}
                            >
                                {category.map((item) => (
                                    <option key={item.categoryId} value={item.categoryId}>
                                        {item.categoryName}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="price" className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                                Giá bán (VNĐ)
                            </label>
                            <input
                                type="text"
                                id="price"
                                name="price"
                                placeholder="280000"
                                value={formData.price}
                                onChange={handleChange}
                                required
                                className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-sm tabular-nums focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                            />
                            {errors.price && <p className="mt-1 text-xs text-rose-500">{errors.price}</p>}
                        </div>

                        <div>
                            <label htmlFor="quantity" className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                                Số lượng tồn kho
                            </label>
                            <input
                                type="text"
                                id="quantity"
                                name="quantity"
                                placeholder="50"
                                value={formData.quantity}
                                onChange={handleChange}
                                required
                                className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-sm tabular-nums focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                            />
                            {errors.quantity && <p className="mt-1 text-xs text-rose-500">{errors.quantity}</p>}
                        </div>
                    </div>

                    <div>
                        <label htmlFor="description" className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                            Mô tả sản phẩm
                        </label>
                        <textarea
                            id="description"
                            name="description"
                            rows={4}
                            placeholder="Thành phần, công dụng, hướng dẫn sử dụng..."
                            value={formData.description}
                            onChange={handleChange}
                            className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-sm focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                        />
                        {errors.description && <p className="mt-1 text-xs text-rose-500">{errors.description}</p>}
                    </div>

                    <div className="flex justify-end pt-3 border-t border-stone-100 dark:border-stone-800">
                        <button
                            type="submit"
                            disabled={loading}
                            className={`px-6 py-2.5 rounded-lg text-xs font-medium text-[#FAF8F5] transition ${
                                loading ? 'bg-stone-400 cursor-not-allowed' : 'bg-[#1B4332] hover:bg-[#143326]'
                            }`}
                        >
                            {loading ? 'Đang thêm...' : 'Thêm sản phẩm'}
                        </button>
                    </div>
                </div>

                {/* Right 1/3: Product Image */}
                <div className="rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18] p-5">
                    <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 mb-3">
                        Hình ảnh sản phẩm
                    </h3>
                    <label
                        htmlFor="file-upload"
                        className="flex flex-col items-center justify-center w-full h-44 p-4 border border-dashed border-stone-300 dark:border-stone-700 rounded-lg cursor-pointer bg-stone-50/70 dark:bg-stone-900/50 hover:bg-stone-100 dark:hover:bg-stone-800 transition"
                    >
                        {imagePreviews.length > 0 ? (
                            <div className="relative w-full h-full flex items-center justify-center">
                                <img
                                    src={imagePreviews[0]}
                                    alt="Preview"
                                    className="max-h-36 object-contain rounded-lg"
                                />
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        removeImage(0);
                                    }}
                                    className="absolute top-0 right-0 flex h-6 w-6 items-center justify-center rounded-full bg-stone-900/75 text-white hover:bg-rose-600 transition"
                                >
                                    <DeleteForever sx={{ fontSize: 14 }} />
                                </button>
                            </div>
                        ) : (
                            <>
                                <CloudUpload className="text-stone-400" fontSize="medium" />
                                <p className="text-xs text-stone-500 mt-1.5 text-center">Nhấn để chọn ảnh sản phẩm</p>
                            </>
                        )}
                        <input
                            id="file-upload"
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="hidden"
                        />
                    </label>
                </div>
            </form>
        </div>
    );
};

export default ProductAdd;
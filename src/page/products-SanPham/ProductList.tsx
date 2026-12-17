import React, { useEffect, useState } from 'react';
import { activateProduct, deactivateProduct, deleteProduct, exportProductsToExcel, getProducts, updateProduct } from '../../service/apiProduct';
import { ProductForm, ProductResponse } from '../../interface/Products_interface';
import ProductDetailModal from '../../components/products/ProductDetailModal'; // Import modal
import RenderNotFound from '../../components/notFound/renderNotFound';
import { Pagination } from '@mui/material';
import { motion } from 'framer-motion'
import { toast, ToastContainer } from 'react-toastify';
import { getCategories } from '../../service/apiService';
import { Category } from '../../interface/ServiceSPA_interface';
import axios from 'axios';
import { LayoutGrid, List, Package, Search } from 'lucide-react';
import CartProductModal from '../../components/products/CartProductModal';
import { FaFileExcel, FaLeaf } from 'react-icons/fa';
import ProductStatus from '../../components/products/ProductStatus';

const pageSize = 8
const ProductList: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<"GRID" | "TABLE">("GRID");
    const [products, setProducts] = useState<ProductResponse[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<ProductResponse | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCartModalOpen, setIsCartModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState<string>(""); // Lọc theo trạng thái
    const [priceFilter, setPriceFilter] = useState<string>(""); // Lọc theo khoảng giá


    useEffect(() => {
        setLoading(true);
        try {
            fetchProducts();
            fetchCategory();
        } catch (error: unknown) {
            console.error('Lỗi khi tải sản phẩm:', error);
        }finally {
            setLoading(false);
        }
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await getProducts();
            const now = new Date();
            const sortedProducts = response.sort((a: ProductResponse, b: ProductResponse) => {
                const dateA = new Date(a.createdAt);
                const dateB = new Date(b.createdAt);
                return dateB.getTime() - dateA.getTime();
            })
            setProducts(sortedProducts.map((product: ProductResponse) => ({
                ...product,
                isNew: (now.getTime() - new Date(product.createdAt).getTime()) / 1000 < 60,
            })));

        } catch (error: unknown) {
            console.error('Lỗi khi tải sản phẩm:', error);

        }
    };

    const fetchCategory = async () => {
        try {
            const response = await getCategories();
            setCategories(response);
        } catch (error) {
            console.error('Error fetching category:', error);
        }
    };


    const handleViewDetail = (product: ProductResponse) => {
        // Có thể không cần cập nhật lại ở đây nếu state products đã được cập nhật
        // setSelectedProduct(product);
        setSelectedProduct(products.find(p => p.id === product.id) || null);
        setIsModalOpen(true);
    };

    const handleViewCart = (product: ProductResponse) => {
        setSelectedProduct(products.find(p => p.id === product.id) || null);
        setIsCartModalOpen(true);
    };

    const handleCloseModal = () => {
        setSelectedProduct(null);
        setIsModalOpen(false); // Đóng modal
    };

    const handleCloseCartModal = () => {
        setSelectedProduct(null);
        setIsCartModalOpen(false); // Đóng modal
    };

    // Lọc danh sách sản phẩm
    const filteredProducts = products.filter((product) => {
        const matchesSearch = searchTerm
            ? product.nameProduct.toLowerCase().includes(searchTerm.toLowerCase())
            : true;

        const matchesStatus = statusFilter
            ? statusFilter === "ACTIVATE"
                ? product.productStatus === "ACTIVATE" || product.productStatus === "ACTIVE" || product.productStatus === "SALE"
                : product.productStatus === "INACTIVATE" || product.productStatus === "INACTIVE"
            : true;

        const priceRanges: { [key: string]: (price: number) => boolean } = {
            low: (price) => price < 30000,
            "low-medium": (price) => price >= 30000 && price <= 100000,
            medium: (price) => price > 100000 && price <= 500000,
            "medium-high": (price) => price > 500000 && price <= 1000000,
            high: (price) => price > 1000000,
        };

        const matchesPrice = priceFilter
            ? priceRanges[priceFilter]?.(product.price) ?? true
            : true;

        return matchesSearch && matchesStatus && matchesPrice;
    });

    // Phân trang
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const currentProducts = filteredProducts.slice(startIndex, endIndex);

    const handleChangePage = (_: unknown, value: number) => {
        setCurrentPage(value);
    };

    // Xóa sản phẩm
    const handleDeleteProduct = async (productId: number) => {
        if (!window.confirm("Bạn có chắc chắn muốn xóa sản phẩm không?")) return;

        try {
            await deleteProduct(productId);
            setProducts(products.filter((product) => product.id !== productId));
            toast.success('Xóa sản phẩm thành công!');
        } catch (error: unknown) {
            if (axios.isAxiosError(error) && error.response?.data?.code === 1006) {
                toast.warn("Không thể xóa do sản phẩm này đã được bán!");
                console.log(error.response?.data?.message);

            }
            else {
                toast.error("Có lỗi xảy ra khi gửi yêu cầu.");
                console.error("Lỗi không xác định:", error);
            }
        }
    }

    // Cập nhật sản phẩm
    const handleUpdateProduct = async (productId: number, formData: FormData) => {
        try {
            const productForm: ProductForm = {
                nameProduct: formData.get('nameProduct') as string,
                description: formData.get('description') as string,
                price: Number(formData.get('price')),
                categoryId: Number(formData.get('categoryId')),
                quantity: Number(formData.get('quantity')),
            };
            const response = await updateProduct(productId, productForm);
            // Cập nhật state products với dữ liệu mới từ response
            setProducts(products.map(product =>
                product.id === productId ? response : product
            ));
            toast.success('Cập nhật sản phẩm thành công!');
        } catch (error) {
            console.error('Lỗi khi cập nhật sản phẩm:', error);
            toast.error('Cập nhật sản phẩm thất bại!');
        }
    };

    // deactivate sản phẩm
    const handleDeactivateProduct = async (productId: number) => {

        if (!window.confirm("Bạn có chắc chắn muốn ngưng làm việc sản phẩm này không?")) return;

        if (products.find(p => p.id === productId)?.productStatus === 'INACTIVATE') {
            toast.warning('Sản phẩm này đã ngừng bán. Khong thể thực hiện thao tác');
            return;
        }

        try {
            await deactivateProduct(productId);
            // Cập nhật state products với dữ liệu mới từ response
            fetchProducts();
            toast.success('Ẩn sản phẩm thành công!');
        } catch (error) {
            console.error('Lỗi khi cập nhật sản phẩm:', error);
            toast.error('Không thể thực hiện thao tác!');
        }
    }

    // activate sản phẩm 
    const handleActivateProduct = async (productId: number) => {
        try {
            await activateProduct(productId);
            // Cập nhật state products với dữ liệu mới từ response
            fetchProducts();
            toast.success('Cập nhật trạng thái sản phẩm thành công!');
        }
        catch (error) {
            console.error('Lỗi khi cập nhật sản phẩm:', error);
            toast.error('Không thể thực hiện thao tác!');
        }
    }

    // Xuất excel lịch hẹn
    const exportExcel = async () => {
        try {
            await exportProductsToExcel();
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
                    Đang tải danh sách sản phẩm...
                </span>
            </div>
        );
    }

    const activeCount = products.filter((p) => p.productStatus === "ACTIVE" || p.productStatus === "ACTIVATE").length;
    const saleCount = products.filter((p) => p.productStatus === "SALE").length;

    return (
        <div className='w-full pb-16'>
            <ToastContainer />

            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">
                    Danh sách sản phẩm
                </h2>
                <div className="flex items-center gap-2">
                    <div className="inline-flex rounded-lg border border-stone-200 bg-white p-0.5 dark:border-stone-800 dark:bg-[#141B18]">
                        <button
                            type="button"
                            onClick={() => setViewMode("GRID")}
                            title="Xem dạng thẻ"
                            className={`rounded-md p-2 transition ${viewMode === "GRID" ? "bg-[#1B4332] text-white" : "text-stone-500 hover:text-stone-900 dark:text-stone-400"}`}
                        >
                            <LayoutGrid className="h-4 w-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode("TABLE")}
                            title="Xem dạng bảng"
                            className={`rounded-md p-2 transition ${viewMode === "TABLE" ? "bg-[#1B4332] text-white" : "text-stone-500 hover:text-stone-900 dark:text-stone-400"}`}
                        >
                            <List className="h-4 w-4" />
                        </button>
                    </div>
                    <button
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2.5 text-[13px] font-medium text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-[#141B18] dark:text-stone-200 dark:hover:bg-stone-800"
                        onClick={exportExcel}
                    >
                        <FaFileExcel size={15} className="text-[#1B4332] dark:text-[#C5A059]" />
                        <span>Xuất Excel</span>
                    </button>
                </div>
            </div>

            {/* Quick Summary Strip */}
            <div className="mb-5 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-stone-800 dark:bg-[#141B18]">
                    <p className="text-[11px] uppercase tracking-wider text-stone-500">Tổng sản phẩm</p>
                    <p className="mt-1 text-xl font-semibold tabular-nums text-stone-900 dark:text-stone-50">{products.length}</p>
                </div>
                <div className="rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-stone-800 dark:bg-[#141B18]">
                    <p className="text-[11px] uppercase tracking-wider text-stone-500">Đang kinh doanh</p>
                    <p className="mt-1 text-xl font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">{activeCount}</p>
                </div>
                <div className="rounded-xl border border-stone-200/80 bg-white px-4 py-3 dark:border-stone-800 dark:bg-[#141B18]">
                    <p className="text-[11px] uppercase tracking-wider text-stone-500">Đang khuyến mãi</p>
                    <p className="mt-1 text-xl font-semibold tabular-nums text-amber-600 dark:text-amber-400">{saleCount}</p>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_180px_200px] gap-3 mb-6">
                <div className="relative min-w-0">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                        type="text"
                        placeholder="Tìm kiếm sản phẩm..."
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                        className="w-full box-border rounded-lg border border-stone-200 bg-white pl-10 pr-4 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#1B4332] focus:outline-none dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                    className="w-full box-border rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-700 focus:border-[#1B4332] focus:outline-none dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100"
                >
                    <option value="">Tất cả trạng thái</option>
                    <option value="ACTIVATE">Đang hoạt động</option>
                    <option value="INACTIVATE">Ngừng hoạt động</option>
                </select>
                <select
                    value={priceFilter}
                    onChange={(e) => { setPriceFilter(e.target.value); setCurrentPage(1); }}
                    className="w-full box-border rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-700 focus:border-[#1B4332] focus:outline-none dark:border-stone-800 dark:bg-[#141B18] dark:text-stone-100"
                >
                    <option value="">Tất cả mức giá</option>
                    <option value="low">Dưới 30.000 ₫</option>
                    <option value="low-medium">30.000 – 100.000 ₫</option>
                    <option value="medium">100.000 – 500.000 ₫</option>
                    <option value="medium-high">500.000 – 1.000.000 ₫</option>
                    <option value="high">Trên 1.000.000 ₫</option>
                </select>
            </div>

            {currentProducts.length > 0 ? (
                viewMode === "TABLE" ? (
                    <div className="overflow-hidden rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18]">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="border-b border-stone-100 bg-stone-50/70 text-[11px] uppercase tracking-wider text-stone-500 dark:border-stone-800 dark:bg-stone-900/40">
                                    <tr>
                                        <th className="px-5 py-3 font-medium">Sản phẩm</th>
                                        <th className="px-5 py-3 font-medium">Danh mục</th>
                                        <th className="px-5 py-3 font-medium text-right">Tồn kho</th>
                                        <th className="px-5 py-3 font-medium text-right">Giá (VNĐ)</th>
                                        <th className="px-5 py-3 font-medium">Trạng thái</th>
                                        <th className="px-5 py-3 font-medium text-right">Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-stone-100 dark:divide-stone-800/80">
                                    {currentProducts.map((product) => (
                                        <tr key={product.id} className="hover:bg-stone-50/60 dark:hover:bg-stone-800/30">
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    {product.imageUrl && (
                                                        <img src={product.imageUrl} alt={product.nameProduct} className="h-10 w-10 rounded-md object-cover border border-stone-200 dark:border-stone-700" />
                                                    )}
                                                    <span className="font-medium text-stone-900 dark:text-stone-100">{product.nameProduct}</span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5 text-stone-600 dark:text-stone-400">{product.category?.name}</td>
                                            <td className="px-5 py-3.5 text-right tabular-nums text-stone-700 dark:text-stone-300">{product.quantity}</td>
                                            <td className="px-5 py-3.5 text-right tabular-nums font-medium text-[#1B4332] dark:text-[#C5A059]">{product.price.toLocaleString("vi-VN")} ₫</td>
                                            <td className="px-5 py-3.5"><ProductStatus productStatus={product.productStatus} /></td>
                                            <td className="px-5 py-3.5 text-right">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <button onClick={() => handleViewDetail(product)} className="rounded-md border border-stone-200 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-200">Chi tiết</button>
                                                    {product.productStatus !== 'INACTIVATE' && product.productStatus !== 'INACTIVE' && (
                                                        <button title="Thêm vào giỏ" onClick={() => handleViewCart(product)} className="rounded-md border border-[#1B4332]/25 bg-[#1B4332]/[0.07] p-1.5 text-[#1B4332] hover:bg-[#1B4332] hover:text-white"><Package className="w-4 h-4" /></button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {currentProducts.map((product) => (
                        <div
                            key={product.id}
                            className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-stone-200/80 bg-white transition hover:border-stone-300 dark:border-stone-800 dark:bg-[#141B18]"
                        >
                            <div>
                                {product.imageUrl && (
                                    <div className="aspect-[4/3] w-full overflow-hidden bg-stone-100 dark:bg-stone-900">
                                        <img
                                            src={product.imageUrl}
                                            alt={product.nameProduct}
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                    </div>
                                )}
                                <div className="p-4">
                                    <div className="flex items-center justify-between gap-2 text-[11px] text-stone-500">
                                        <span className="uppercase tracking-wider truncate">{product.category?.name}</span>
                                        <ProductStatus productStatus={product.productStatus} />
                                    </div>
                                    <h3 className="mt-1.5 text-sm font-semibold text-stone-900 dark:text-stone-100 line-clamp-2">
                                        {product.nameProduct}
                                    </h3>
                                </div>
                            </div>

                            <div className="px-4 pb-4 pt-3 border-t border-stone-100 dark:border-stone-800 space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-semibold tabular-nums text-[#1B4332] dark:text-[#C5A059]">
                                        {product.price.toLocaleString("vi-VN")} ₫
                                    </span>
                                    <span className="text-[11px] tabular-nums text-stone-400">
                                        Kho: {product.quantity}
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => handleViewDetail(product)}
                                        className="flex-1 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
                                    >
                                        Xem chi tiết
                                    </button>
                                    {product.productStatus !== 'INACTIVATE' && product.productStatus !== 'INACTIVE' && (
                                        <button
                                            title="Đặt hàng sản phẩm"
                                            onClick={() => handleViewCart(product)}
                                            className="inline-flex items-center justify-center rounded-lg border border-[#1B4332]/25 bg-[#1B4332]/[0.07] p-2 text-[#1B4332] transition hover:bg-[#1B4332] hover:text-[#FAF8F5] dark:border-[#C5A059]/30 dark:bg-[#C5A059]/10 dark:text-[#C5A059]"
                                        >
                                            <Package className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                )
            ) : (
                <RenderNotFound />
            )}

            {/* Phân trang */}
            {
                filteredProducts.length > pageSize && (
                    <div className="flex justify-center mt-6">
                        <Pagination
                            count={Math.ceil(filteredProducts.length / pageSize)}
                            page={currentPage}
                            onChange={handleChangePage}
                            color="primary"
                        />
                    </div>
                )
            }

            {/* Gọi component Modal và truyền props */}
            {isModalOpen && (
                <ProductDetailModal
                    product={selectedProduct}
                    categories={categories}
                    onClose={handleCloseModal}
                    handleDeleteProduct={handleDeleteProduct}
                    onUpdate={handleUpdateProduct}
                    handleDeactivateProduct={handleDeactivateProduct}
                    handleActivateProduct={handleActivateProduct}
                />
            )}

            {isCartModalOpen && (
                <CartProductModal
                    product={selectedProduct}
                    onClose={handleCloseCartModal}

                />
            )}
        </div>
    );
};

export default ProductList;
import React, { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { getCategories, addServiceSPA, addCategory } from "../../service/apiService"; 
import { CloudUpload, Delete, LoaderCircleIcon } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios, { AxiosResponse } from "axios";
import { motion } from 'framer-motion'
import { Category, CategoryForm, CloudinaryResponse, ServiceSPAForm } from "../../interface/ServiceSPA_interface";
import { DeleteForever } from "@mui/icons-material";

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const SERVICESPA = import.meta.env.VITE_CLOUDINARY_UPLOAD_SERVICESPA;
const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`


const AddService: React.FC = () => {
  const { register, handleSubmit, control, reset } = useForm<ServiceSPAForm>({
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      duration: 0,
      categoryId: 0,
      imageUrls: [],
      serviceType: "",
      steps: [{ stepOrder: 1, description: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "steps",
  });

  const [categories, setCategories] = useState<Category[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]); // Chứa URL của ảnh đã chọn
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [categoryName, setCategoryName] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await getCategories();
      setCategories(response);
    } catch (error) {
      console.error("Lỗi tải danh mục:", error);
    }
  };

  const uploadImagesToCloudinary = async (files: File[]): Promise<string[]> => {
    const cloudinaryUrl = CLOUDINARY_URL;
    const uploadedUrls: string[] = [];
    const maxFileSize = 2048576; // 2MB

    for (const file of files) {
      if (file.size > maxFileSize) {
        toast.error(`Tệp "${file.name}" quá lớn. Vui lòng chọn tệp dưới 2MB.`);
        continue; // Skip this file
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append(UPLOAD_PRESET, SERVICESPA);

      try {
        const response: AxiosResponse<CloudinaryResponse> = await axios.post(cloudinaryUrl, formData);
        uploadedUrls.push(response.data.secure_url); // Only add to list if successful
      } catch (error: unknown) {
        console.error(`Lỗi upload tệp "${file.name}":`, error);
        toast.error(`Lỗi tải tệp "${file.name}" lên Cloudinary.`);
      }
    }

    return uploadedUrls;
  };

  const onSubmit = async (data: ServiceSPAForm) => {
    setIsLoading(true);

    try {
      // Upload ảnh lên Cloudinary trước
      const uploadedUrls = await uploadImagesToCloudinary(selectedFiles);

      // Cập nhật danh sách ảnh trước khi gửi
      const finalData = { ...data, imageUrls: uploadedUrls };

      // Gửi dữ liệu JSON lên backend
      await addServiceSPA(finalData); // axios response

      toast.success("Dịch vụ đã được thêm thành công!");
      reset();
      setImagePreviews([]);
      setSelectedFiles([]);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.data?.code === 1006) {
        toast.error("Dịch vụ đã tồn tại!");
      }
      else {
        toast.error("Có lỗi xảy ra khi gửi yêu cầu.");
        console.error("Lỗi không xác định:", error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  //Xử lý upload ảnh riêng
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const files = Array.from(e.target.files);
    const validFiles = files.filter((file) => {
      if (file.size > 1048576) {
        toast.error("Ảnh quá lớn. Vui lòng chọn ảnh dưới 1MB.");
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    setSelectedFiles(validFiles); // Lưu file để upload sau
    setImagePreviews(validFiles.map((file) => URL.createObjectURL(file))); // Hiển thị ảnh xem trước
  };

  const removeImage = (index: number) => {
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };


  //Create Category
  const handleCreateCategory = async () => {
    console.log("handleCreateCategory called");
    console.log("categoryName before addCategory:", categoryName);
    try {
      const newCategory: CategoryForm = { categoryName };
      await addCategory(newCategory);
      toast.success("Danh mục đã được thêm thành công!");
      setCategoryName("");
      fetchCategories();
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.data?.code === 1006) {
        toast.error("Danh mục đã tồn tại!");
      }
      else {
        toast.error("Có lỗi xảy ra khi gửi yêu cầu.");
        console.error("Lỗi không xác định:", error);
      }
    }
  };

  return (
    <div className="w-full pb-16">
      <ToastContainer />

      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-50">
          Thêm dịch vụ Spa mới
        </h2>
        <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
          Thiết lập liệu trình, giá dịch vụ, thời lượng và các bước thực hiện.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left 2/3: Main Service Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="lg:col-span-2 rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18] p-6 space-y-6"
        >
          <div>
            <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 pb-3 border-b border-stone-100 dark:border-stone-800">
              Thông tin liệu trình
            </h3>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                  Tên dịch vụ
                </label>
                <input
                  className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-sm focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                  placeholder="Massage Đá Nóng..."
                  {...register("name")}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                  Loại dịch vụ
                </label>
                <input
                  className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-sm focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                  placeholder="Thư giãn / Trị liệu..."
                  {...register("serviceType")}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                  Giá dịch vụ (VND)
                </label>
                <input
                  className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-sm tabular-nums focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                  type="text"
                  placeholder="550000"
                  {...register("price")}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                  Thời lượng (phút)
                </label>
                <select
                  className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-sm focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                  {...register("duration")}
                  required
                >
                  <option value="">-- Chọn thời gian --</option>
                  {Array.from({ length: (120 - 30) / 5 + 1 }, (_, index) => {
                    const value = 30 + index * 5;
                    return (
                      <option key={value} value={value}>
                        {value} phút
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                Danh mục
              </label>
              <select
                className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-sm focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                {...register("categoryId")}
              >
                {categories.map((category) => (
                  <option key={category.categoryId} value={category.categoryId}>
                    {category.categoryName}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5">
                Mô tả chi tiết
              </label>
              <textarea
                rows={3}
                className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-sm focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                placeholder="Mô tả công dụng và trải nghiệm của liệu trình..."
                {...register("description")}
                required
              />
            </div>
          </div>

          {/* Steps */}
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
              <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                Các bước thực hiện
              </h3>
              <button
                type="button"
                className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
                onClick={() => append({ stepOrder: fields.length + 1, description: "" })}
              >
                + Thêm bước
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {fields.map((step, index) => (
                <div key={step.id} className="flex items-start gap-2">
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-stone-500 dark:text-stone-400 mb-1">
                      Bước {index + 1}
                    </label>
                    <textarea
                      rows={2}
                      className="w-full px-3 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-xs focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                      placeholder={`Nhập nội dung bước ${index + 1}...`}
                      {...register(`steps.${index}.description`)}
                      required
                    />
                  </div>
                  <button
                    type="button"
                    title="Xóa bước"
                    className="mt-6 rounded-md border border-stone-200 p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-40 dark:border-stone-700 dark:hover:bg-rose-950/40"
                    onClick={() => remove(index)}
                    disabled={fields.length === 1}
                  >
                    <Delete fontSize="small" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-stone-100 dark:border-stone-800">
            <button
              type="submit"
              className={`px-6 py-2.5 rounded-lg text-xs font-medium text-[#FAF8F5] transition ${
                isLoading ? "bg-stone-400 cursor-not-allowed" : "bg-[#1B4332] hover:bg-[#143326]"
              }`}
              disabled={isLoading}
            >
              {isLoading ? <LoaderCircleIcon className="h-4 w-4 animate-spin" /> : "Thêm dịch vụ"}
            </button>
          </div>
        </form>

        {/* Right 1/3: Image Upload + Quick Add Category */}
        <div className="space-y-6">
          <div className="rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18] p-5">
            <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 mb-3">
              Hình ảnh dịch vụ
            </h3>
            <label
              htmlFor="file-upload"
              className="flex flex-col items-center justify-center w-full h-36 p-4 border border-dashed border-stone-300 dark:border-stone-700 rounded-lg cursor-pointer bg-stone-50/70 dark:bg-stone-900/50 hover:bg-stone-100 dark:hover:bg-stone-800 transition"
            >
              <CloudUpload className="text-stone-400" fontSize="medium" />
              <p className="text-xs text-stone-500 mt-1.5">Nhấn để chọn nhiều ảnh</p>
              <input
                id="file-upload"
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {imagePreviews.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {imagePreviews.map((src, index) => (
                  <div key={index} className="relative group">
                    <img src={src} alt={`Preview ${index}`} className="w-full h-24 object-cover rounded-lg border border-stone-200 dark:border-stone-700" />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-stone-900/75 text-white hover:bg-rose-600 transition"
                    >
                      <DeleteForever sx={{ fontSize: 14 }} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#141B18] p-5">
            <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100 mb-1">
              Tạo nhanh danh mục
            </h3>
            <p className="text-xs text-stone-500 mb-4">
              Thêm danh mục mới nếu chưa có trong danh sách.
            </p>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="VD: Trị liệu thảo dược"
                className="w-full px-3 py-2 border border-stone-200 dark:border-stone-700 rounded-lg text-xs focus:outline-none focus:border-[#1B4332] bg-white dark:bg-stone-900 text-stone-900 dark:text-white"
                name="categoryName"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
              />
              <button
                type="button"
                className="w-full border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-800 dark:text-stone-100 text-xs font-medium px-4 py-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-700 transition"
                onClick={handleCreateCategory}
              >
                Thêm danh mục
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddService;

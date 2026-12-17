import React from "react";
import { Dialog } from "@mui/material";
import { Plus, Trash2, X } from "lucide-react";
import { Category, ServiceFull, ServiceSPAFormUpdate, StepFull } from "../../interface/ServiceSPA_interface";

interface ServiceSpaEditModalProps {
    isEditDialogOpen: boolean;
    handleCloseEditDialog: () => void;
    editService: ServiceFull | null;
    steps: StepFull[];
    handleUpdateService: (id: number, dataToUpdate: ServiceSPAFormUpdate) => void;
    handleStepChange: (index: number, description: string) => void;
    handleRemoveStep: (index: number) => void;
    handleAddStep: () => void;
    categories: Category[];
}

const inputClass =
    "w-full rounded-lg border border-stone-300/90 dark:border-stone-700 bg-white dark:bg-[#0F1412] px-3.5 py-2 text-[13px] text-stone-800 dark:text-stone-100 placeholder-stone-400 focus:border-[#1B4332] dark:focus:border-[#C5A059] focus:outline-none focus:ring-1 focus:ring-[#1B4332]/20 transition-colors";

const labelClass = "block text-xs font-medium text-stone-600 dark:text-stone-300 mb-1.5";

const ServiceSpaEditModal: React.FC<ServiceSpaEditModalProps> = ({
    isEditDialogOpen,
    handleCloseEditDialog,
    editService,
    steps,
    handleUpdateService,
    handleStepChange,
    handleRemoveStep,
    handleAddStep,
    categories,
}) => {
    return (
        <Dialog
            open={isEditDialogOpen}
            onClose={handleCloseEditDialog}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: "16px",
                    overflow: "hidden",
                    bgcolor: "transparent",
                    boxShadow: "0 20px 45px rgba(15, 20, 18, 0.18)",
                },
            }}
        >
            {editService && (
                <div className="bg-white dark:bg-[#141B18] text-stone-900 dark:text-stone-100 border border-stone-200/80 dark:border-stone-800 rounded-2xl overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-stone-200/80 dark:border-stone-800 px-6 py-4">
                        <div>
                            <h2 className="text-lg font-semibold tracking-tight text-stone-900 dark:text-stone-100">
                                Cập nhật dịch vụ
                            </h2>
                            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                                {editService.name}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={handleCloseEditDialog}
                            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200 transition-colors"
                            aria-label="Đóng"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Form */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (!editService) return;

                            const formElement = e.currentTarget;
                            const formData = new FormData(formElement);

                            const finalSteps: StepFull[] = steps.map((step, index) => ({
                                stepId: step.stepId,
                                stepOrder: index + 1,
                                description: step.description,
                            }));

                            const updatedServiceData: ServiceSPAFormUpdate = {
                                name: formData.get("name") as string,
                                description: formData.get("description") as string,
                                price: Number(formData.get("price")),
                                duration: Number(formData.get("duration")),
                                categoryId: Number(formData.get("categoryId")),
                                serviceType: formData.get("serviceType") as string,
                                steps: finalSteps,
                                images: editService.images,
                            };

                            handleUpdateService(editService.id, updatedServiceData);
                        }}
                    >
                        <div className="max-h-[68vh] overflow-y-auto px-6 py-5 space-y-4">
                            <div>
                                <label className={labelClass}>Tên dịch vụ</label>
                                <input
                                    type="text"
                                    name="name"
                                    defaultValue={editService.name}
                                    className={inputClass}
                                    placeholder="Nhập tên dịch vụ"
                                    required
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Mô tả</label>
                                <textarea
                                    name="description"
                                    defaultValue={editService.description}
                                    className={inputClass}
                                    placeholder="Nhập mô tả dịch vụ"
                                    rows={3}
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>Giá (VND)</label>
                                    <input
                                        type="number"
                                        name="price"
                                        defaultValue={editService.price}
                                        className={`${inputClass} font-mono`}
                                        placeholder="Nhập giá dịch vụ"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>Thời gian thực hiện (phút)</label>
                                    <select
                                        name="duration"
                                        className={inputClass}
                                        defaultValue={editService.duration.toString()}
                                        required
                                    >
                                        <option value="" disabled>
                                            Chọn thời gian
                                        </option>
                                        {Array.from({ length: (120 - 30) / 5 + 1 }, (_, index) => {
                                            const value = 30 + index * 5;
                                            return (
                                                <option key={value} value={value.toString()}>
                                                    {value} phút
                                                </option>
                                            );
                                        })}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>Danh mục</label>
                                    <select
                                        name="categoryId"
                                        defaultValue={editService.categoryId}
                                        className={inputClass}
                                        required
                                    >
                                        {categories.map((category) => (
                                            <option key={category.categoryId} value={category.categoryId}>
                                                {category.categoryName}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className={labelClass}>Loại dịch vụ</label>
                                    <input
                                        type="text"
                                        name="serviceType"
                                        defaultValue={editService.serviceType}
                                        className={inputClass}
                                        placeholder="Nhập loại dịch vụ"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="pt-1">
                                <div className="flex items-center justify-between mb-2">
                                    <label className="text-xs font-medium text-stone-600 dark:text-stone-300">
                                        Các bước thực hiện ({steps.length})
                                    </label>
                                    <button
                                        type="button"
                                        onClick={handleAddStep}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#1B4332]/25 bg-[#1B4332]/[0.07] px-3 py-1.5 text-xs font-medium text-[#1B4332] hover:bg-[#1B4332] hover:text-[#FAF8F5] dark:border-[#C5A059]/30 dark:bg-[#C5A059]/10 dark:text-[#C5A059] dark:hover:bg-[#C5A059] dark:hover:text-[#0F1412] transition-colors"
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                        Thêm bước
                                    </button>
                                </div>
                                <div className="space-y-2.5">
                                    {steps.map((step, index) => (
                                        <div key={index} className="flex items-start gap-2">
                                            <span className="mt-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-stone-100 dark:bg-stone-800 text-xs font-mono font-medium text-stone-600 dark:text-stone-300">
                                                {index + 1}
                                            </span>
                                            <textarea
                                                value={step.description}
                                                onChange={(e) => handleStepChange(index, e.target.value)}
                                                rows={2}
                                                className={inputClass}
                                                placeholder={`Nhập mô tả bước ${index + 1}`}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveStep(index)}
                                                className="mt-1 rounded-lg p-2 text-stone-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 transition-colors"
                                                title="Xóa bước"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="flex justify-end gap-2.5 border-t border-stone-200/80 dark:border-stone-800 px-6 py-3.5 bg-[#FAF8F5]/60 dark:bg-[#0F1412]/60">
                            <button
                                type="button"
                                onClick={handleCloseEditDialog}
                                className="rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#141B18] px-4 py-2 text-[13px] font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                            >
                                Hủy
                            </button>
                            <button
                                type="submit"
                                className="rounded-lg bg-[#1B4332] hover:bg-[#143326] px-4 py-2 text-[13px] font-medium text-[#FAF8F5] dark:bg-[#C5A059] dark:text-[#0F1412] dark:hover:bg-[#b5914a] transition-colors"
                            >
                                Lưu thay đổi
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </Dialog>
    );
};

export default ServiceSpaEditModal;

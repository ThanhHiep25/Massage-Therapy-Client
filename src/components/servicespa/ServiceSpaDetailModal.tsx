import React from "react";
import { Dialog } from "@mui/material";
import { Clock, Layers, Tag, X } from "lucide-react";
import { ServiceFull } from "../../interface/ServiceSPA_interface";

interface ServiceSpaDetailModalProps {
    open: boolean;
    handleCloseDialog: () => void;
    selectedService: ServiceFull | null;
}

const ServiceSpaDetailModal: React.FC<ServiceSpaDetailModalProps> = ({ open, handleCloseDialog, selectedService }) => {
    return (
        <Dialog
            open={open}
            onClose={handleCloseDialog}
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
            {selectedService && (
                <div className="bg-white dark:bg-[#141B18] text-stone-900 dark:text-stone-100 border border-stone-200/80 dark:border-stone-800 rounded-2xl overflow-hidden">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4 border-b border-stone-200/80 dark:border-stone-800 px-6 py-4">
                        <div className="min-w-0">
                            <h2 className="text-lg font-semibold tracking-tight text-stone-900 dark:text-stone-100 truncate">
                                {selectedService.name}
                            </h2>
                            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-stone-500 dark:text-stone-400">
                                <span className="inline-flex items-center gap-1">
                                    <Tag className="h-3.5 w-3.5 text-[#1B4332] dark:text-[#C5A059]" />
                                    {selectedService.serviceType}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                    <Clock className="h-3.5 w-3.5 text-[#1B4332] dark:text-[#C5A059]" />
                                    <span className="font-mono tabular-nums">{selectedService.duration}</span> phút
                                </span>
                                <span className="font-mono font-semibold text-[#1B4332] dark:text-[#C5A059] tabular-nums">
                                    {selectedService.price.toLocaleString("vi-VN")} ₫
                                </span>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={handleCloseDialog}
                            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200 transition-colors"
                            aria-label="Đóng"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="max-h-[72vh] overflow-y-auto px-6 py-5 space-y-5">
                        {selectedService.images?.length > 0 && (
                            <div className="space-y-2.5">
                                <img
                                    src={selectedService.images[0]}
                                    alt={selectedService.name}
                                    className="w-full h-56 sm:h-64 object-cover rounded-xl border border-stone-200/80 dark:border-stone-800"
                                />
                                {selectedService.images.length > 1 && (
                                    <div className="flex gap-2.5 overflow-x-auto pb-1">
                                        {selectedService.images.map((image, index) => (
                                            <img
                                                key={index}
                                                src={image}
                                                alt={`${selectedService.name} ${index + 1}`}
                                                className="h-20 w-28 shrink-0 object-cover rounded-lg border border-stone-200/80 dark:border-stone-800"
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="rounded-xl border border-stone-200/80 dark:border-stone-800 bg-[#FAF8F5] dark:bg-[#0F1412] p-4">
                            <p className="text-xs font-medium text-stone-500 dark:text-stone-400 mb-1">Mô tả liệu trình</p>
                            <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                                {selectedService.description || "Chưa có mô tả chi tiết."}
                            </p>
                        </div>

                        {selectedService.steps?.length > 0 && (
                            <div>
                                <div className="flex items-center gap-2 mb-3">
                                    <Layers className="h-4 w-4 text-[#1B4332] dark:text-[#C5A059]" />
                                    <h4 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                                        Quy trình thực hiện ({selectedService.steps.length} bước)
                                    </h4>
                                </div>
                                <ol className="space-y-2.5">
                                    {selectedService.steps.map((step) => (
                                        <li
                                            key={step.stepId}
                                            className="flex gap-3 rounded-xl border border-stone-200/70 dark:border-stone-800 bg-white dark:bg-[#141B18] p-3.5"
                                        >
                                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1B4332]/10 text-xs font-mono font-semibold text-[#1B4332] dark:bg-[#C5A059]/15 dark:text-[#C5A059]">
                                                {step.stepOrder}
                                            </span>
                                            <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                                                {step.description}
                                            </p>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end border-t border-stone-200/80 dark:border-stone-800 px-6 py-3.5 bg-[#FAF8F5]/60 dark:bg-[#0F1412]/60">
                        <button
                            type="button"
                            onClick={handleCloseDialog}
                            className="rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#141B18] px-4 py-2 text-[13px] font-medium text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                        >
                            Đóng
                        </button>
                    </div>
                </div>
            )}
        </Dialog>
    );
};

export default ServiceSpaDetailModal;

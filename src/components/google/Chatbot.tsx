import React, { useState, useCallback, useEffect, useRef } from "react";
import { FaUser, FaRobot, FaPaperPlane } from "react-icons/fa";
import { marked } from "marked";
import { motion } from 'framer-motion'
import { Spa } from "@mui/icons-material";
import { LoaderCircleIcon } from "lucide-react";
import { getServiceSPA } from "../../service/apiService";
import { ServiceFull } from "../../interface/ServiceSPA_interface";
import { DEMO_MODE } from "../../mock/demoData";

const API_URL = import.meta.env.VITE_API_URL
const API_KEY = import.meta.env.VITE_API_KEY_CHAT
const MAX_LENGTH = 2000;

const Chatbot: React.FC = () => {
    const [messages, setMessages] = useState<{ role: string; content: string; expanded?: boolean; jsxContent?: JSX.Element[] }[]>([
        { role: "system", content: "Bạn là một chuyên gia về spa massage trị liệu của công ty SPA Royal.Câu trả lời ngắn gọn nhưng đầy đủ thông tin cho người dùng." },
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [spaServices, setSpaServices] = useState<ServiceFull[]>([]); // Chứa toàn bộ dịch vụ
    const [suggestions, setSuggestions] = useState<ServiceFull[]>([]); // State cho gợi ý
    const [showSuggestions, setShowSuggestions] = useState(false); // State để hiển thị/ẩn gợi ý


    // Auto scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const adjustTextareaHeight = () => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
        }
    };

    const checkSpaRelated = (message: string) => {
        const keywords = ["spa", "massage", "trị liệu", "dược liệu", "giá",
            "thư giãn", "bấm huyệt", "dịch vụ", "dịch vụ massage", "hi", "chào",
            "các bước", "mô tả", "hello", "à há", "chà", "được", "dc", "có", "ok", "vâng", "không", "phân vân", "kiểu", "nước",
            "dạ", "đau", "mỏi", "nhức", "giúp", "làm sao", "lưng", "đầu", "gối", "quy trình", "thời gian", "tg", "yeah", "yeb", "xl", "trúng", "tuyển", "điểm"];
        return keywords.some((keyword) => message.toLowerCase().includes(keyword));
    };

    const fetchSpaServices = useCallback(async () => {
        try {
            const services: ServiceFull[] = await getServiceSPA();

            if (Array.isArray(services)) {
                setSpaServices(services); // Lưu toàn bộ dịch vụ
            } else {
                throw new Error("Dữ liệu trả về không đúng định dạng");
            }
        } catch (error) {
            console.error("Lỗi khi lấy dịch vụ:", error);
            setMessages(prev => [...prev, {
                role: "assistant",
                content: "❌ Không thể lấy danh sách dịch vụ. Vui lòng thử lại sau!"
            }]);
        }
    }, []);

    useEffect(() => {

        fetchSpaServices();
    }, [fetchSpaServices]);

    const sendMessage = useCallback(async () => {
        if (!input.trim()) return;

        const userMessage = { role: "user", content: input };
        const updatedMessages = [...messages, userMessage];

        setMessages(updatedMessages);
        setInput("");
        setLoading(true);

        // Yêu cầu trả tất cả dịch vụ
        if (["danh sách dịch vụ", "tất cả dịch vụ"].some(keyword => input.toLowerCase().includes(keyword))) {
            const serviceDetailsElements = spaServices.map((service, index) => (
                <div
                    key={index}
                    className="bg-white dark:bg-[#141B18] p-4 rounded-xl mb-3 border border-stone-200/80 dark:border-stone-800"
                >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <img
                            src={service.images[0]}
                            alt={service.name}
                            className="w-full sm:w-[132px] h-[88px] object-cover rounded-lg flex-shrink-0 border border-stone-200/70 dark:border-stone-800"
                        />
                        <div className="w-full space-y-1">
                            <h3 className="text-base font-semibold text-[#1B4332] dark:text-[#C5A059]">
                                {service.name}
                            </h3>
                            <p className="text-xs text-stone-600 dark:text-stone-300">
                                <span className="font-medium">Thời gian:</span>{" "}
                                <span className="font-mono tabular-nums">{service.duration}</span> phút
                            </p>
                            <p className="text-gray-700 dark:text-gray-300">
                                <strong>Giá:</strong> {service.price.toLocaleString()}đ
                            </p>
                            <p className="text-gray-700 dark:text-gray-300">
                                <strong>Loại dịch vụ:</strong> {service.serviceType}
                            </p>
                            <p className="text-gray-700 dark:text-gray-300">
                                <strong>Mô tả:</strong> {service.description || "Không có mô tả"}
                            </p>
                        </div>
                    </div>
                </div>

            ));
            setTimeout(() => {
                setMessages(prev => [...prev, { role: "assistant", content: "", jsxContent: serviceDetailsElements }]);
            }, 2000);
            setLoading(false);
            return;
        }

        // Tìm kiếm dịch vụ theo từ khóa
        const searchTerm = input.toLowerCase();
        const matchingServices = spaServices.filter(service =>
            service.name.toLowerCase().includes(searchTerm) ||
            service.description.toLowerCase().includes(searchTerm)
        );

        if (matchingServices.length > 0) {
            const serviceDetailsElements = matchingServices.map((service, index) => (
                <div
                    key={index}
                    className="bg-white dark:bg-[#141B18] p-4 rounded-xl mb-3 border border-stone-200/80 dark:border-stone-800"
                >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <img
                            src={service.images[0]}
                            alt={service.name}
                            className="w-full sm:w-[132px] h-[88px] object-cover rounded-lg flex-shrink-0 border border-stone-200/70 dark:border-stone-800"
                        />
                        <div className="w-full space-y-1">
                            <h3 className="text-base font-semibold text-[#1B4332] dark:text-[#C5A059]">
                                {service.name}
                            </h3>
                            <p className="text-xs text-stone-600 dark:text-stone-300">
                                <span className="font-medium">Thời gian:</span>{" "}
                                <span className="font-mono tabular-nums">{service.duration}</span> phút
                            </p>
                            <p className="text-gray-700 dark:text-gray-300">
                                <strong>Giá:</strong> {service.price.toLocaleString()}đ
                            </p>
                            <p className="text-gray-700 dark:text-gray-300">
                                <strong>Loại dịch vụ:</strong> {service.serviceType}
                            </p>
                            <p className="text-gray-700 dark:text-gray-300">
                                <strong>Mô tả:</strong> {service.description || "Không có mô tả"}
                            </p>
                        </div>
                    </div>
                </div>

            ));
            setTimeout(() => {
                setMessages(prev => [...prev, { role: "assistant", content: "", jsxContent: serviceDetailsElements }]);
            }, 2000);
            setLoading(false);
            return;
        }

        if (!DEMO_MODE && !checkSpaRelated(input)) {
            setMessages((prev) => [...prev, {
                role: "assistant",
                content: "⚠ Xin lỗi, tôi chỉ hỗ trợ các câu hỏi liên quan đến **spa massage trị liệu**."
            }]);
            setLoading(false);
            return;
        }

        if (DEMO_MODE && (!API_URL || !API_KEY)) {
            const matched = spaServices.filter((s) =>
                s.name.toLowerCase().includes(input.toLowerCase()) ||
                s.description.toLowerCase().includes(input.toLowerCase())
            );
            const listText = (matched.length ? matched : spaServices.slice(0, 3))
                .map((s) => `- **${s.name}** (${s.duration} phút - ${s.price.toLocaleString("vi-VN")} VND): ${s.description}`)
                .join("\n");
            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content: `Xin chào! Tôi là trợ lý ảo **SPA Royal** (Chế độ Demo).\n\nDưới đây là một số gợi ý dịch vụ nổi bật dành cho bạn:\n${listText}\n\nBạn có thể nhập **"Tất cả dịch vụ"** để xem đầy đủ chi tiết từng liệu trình nhé!`,
                },
            ]);
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${API_KEY}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: "google/gemma-3-4b-it:free",// openchat/openchat-7b:free
                    messages: updatedMessages,
                    stream: true,
                }),
            });

            const reader = response.body?.getReader();
            const decoder = new TextDecoder();
            const botReply = { role: "assistant", content: "", expanded: false };

            setMessages((prev) => [...prev, botReply]);

            if (reader) {
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    const chunk = decoder.decode(value, { stream: true }).trim();
                    chunk.split("\n").forEach((line) => {
                        if (line.startsWith("data: ")) {
                            const jsonDataStr = line.substring(6).trim();
                            if (jsonDataStr === "[DONE]") return;

                            try {
                                const jsonData = JSON.parse(jsonDataStr);
                                const text = jsonData?.choices?.[0]?.delta?.content || "";
                                if (text) {
                                    botReply.content += text;
                                    setMessages((prev) => {
                                        const newMessages = [...prev];
                                        newMessages[newMessages.length - 1] = { ...botReply };
                                        return newMessages;
                                    });
                                }
                            } catch (error) {
                                console.error("Lỗi khi parse JSON:", error);
                            }
                        }
                    });
                }
            }
        } catch (error) {
            console.error("Lỗi khi gửi tin nhắn:", error);
        }
        setLoading(false);
    }, [input, messages, spaServices]);


    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        setInput(value);
        adjustTextareaHeight();

        if (value.trim() !== "") {
            const filteredSuggestions = spaServices.filter(service =>
                service.name.toLowerCase().includes(value.toLowerCase())
            );
            // Thêm "Tất cả dịch vụ" vào đầu nếu có input
            setSuggestions([{ id: -1, name: "Tất cả dịch vụ", description: "", price: 0, duration: 0, serviceType: "", images: [], categoryId: 0, steps: [], status: "active", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...filteredSuggestions]);
            setShowSuggestions(true);
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    };

    const handleSuggestionClick = (suggestion: ServiceFull) => {
        setInput(suggestion.name);
        setSuggestions([]);
        setShowSuggestions(false);
        textareaRef.current?.focus(); // Focus lại vào textarea sau khi chọn gợi ý
    };


    return (
        <div className="min-h-screen w-full bg-[#FAF8F5] dark:bg-[#0F1412] text-stone-900 dark:text-stone-100 px-4 py-6 sm:px-8 flex items-center justify-center">
            <div className="w-full max-w-4xl mx-auto rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#141B18] shadow-sm overflow-hidden flex flex-col h-[86vh]">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-stone-200/80 dark:border-stone-800 px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B4332]/10 text-[#1B4332] dark:bg-[#C5A059]/15 dark:text-[#C5A059]">
                            <Spa fontSize="small" />
                        </div>
                        <div>
                            <h2 className="text-base font-semibold tracking-tight text-stone-900 dark:text-stone-100">
                                Trợ lý tư vấn Spa Royal
                            </h2>
                            <p className="text-xs text-stone-500 dark:text-stone-400">
                                Hỏi về liệu trình, thời gian thực hiện và bảng giá dịch vụ
                            </p>
                        </div>
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-[#FAF8F5]/50 dark:bg-[#0F1412]/50">
                    {messages.slice(1).map((msg, idx) => (
                        <div key={idx} className={`flex items-start gap-2.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                            {msg.role === "assistant" && (
                                <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1B4332]/10 text-[#1B4332] dark:bg-[#C5A059]/15 dark:text-[#C5A059]">
                                    <FaRobot className="h-3.5 w-3.5" />
                                </div>
                            )}
                            <div
                                className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                                    msg.role === "user"
                                        ? "bg-[#1B4332] text-[#FAF8F5] dark:bg-[#C5A059] dark:text-[#0F1412]"
                                        : "bg-white dark:bg-[#141B18] border border-stone-200/80 dark:border-stone-800 text-stone-800 dark:text-stone-100"
                                }`}
                                style={{ maxWidth: "82%", whiteSpace: "pre-wrap", wordBreak: "break-word" }}
                            >
                                {msg.jsxContent ? (
                                    msg.jsxContent
                                ) : msg.role === "assistant" && msg.content.length > MAX_LENGTH && !msg.expanded ? (
                                    <>
                                        <div dangerouslySetInnerHTML={{ __html: marked.parse(msg.content.slice(0, MAX_LENGTH) + "...") }} />
                                        <button
                                            onClick={() => {
                                                const updated = [...messages];
                                                updated[idx + 1].expanded = true;
                                                setMessages(updated);
                                            }}
                                            className="text-[#1B4332] dark:text-[#C5A059] underline text-xs font-medium mt-1.5"
                                        >
                                            Xem thêm
                                        </button>
                                    </>
                                ) : (
                                    <div dangerouslySetInnerHTML={{ __html: marked.parse(msg.content) }} />
                                )}
                            </div>
                            {msg.role === "user" && (
                                <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-stone-200 text-stone-600 dark:bg-stone-800 dark:text-stone-300">
                                    <FaUser className="h-3 w-3" />
                                </div>
                            )}
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="relative border-t border-stone-200/80 dark:border-stone-800 bg-white dark:bg-[#141B18] p-4">
                    {showSuggestions && suggestions.length > 0 && (
                        <div className="absolute bottom-full left-4 right-4 sm:right-auto sm:w-96 bg-white dark:bg-[#141B18] border border-stone-200/80 dark:border-stone-800 rounded-xl shadow-lg mb-2 max-h-52 overflow-y-auto">
                            {suggestions.map((suggestion) => (
                                <div
                                    key={suggestion.id}
                                    className="px-4 py-2.5 text-sm text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer transition-colors"
                                    onClick={() => handleSuggestionClick(suggestion)}
                                >
                                    {suggestion.name}
                                </div>
                            ))}
                        </div>
                    )}
                    <div className="flex items-end gap-2.5">
                        <textarea
                            ref={textareaRef}
                            value={input}
                            onChange={handleInputChange}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault();
                                    sendMessage();
                                }
                            }}
                            placeholder="Nhập câu hỏi về dịch vụ spa..."
                            className="flex-1 rounded-xl border border-stone-300/90 dark:border-stone-700 bg-[#FAF8F5] dark:bg-[#0F1412] px-4 py-2.5 text-sm text-stone-800 dark:text-stone-100 placeholder-stone-400 resize-none overflow-hidden focus:border-[#1B4332] dark:focus:border-[#C5A059] focus:outline-none"
                            disabled={loading}
                            rows={1}
                        />
                        <button
                            onClick={sendMessage}
                            disabled={loading}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1B4332] hover:bg-[#143326] text-[#FAF8F5] dark:bg-[#C5A059] dark:text-[#0F1412] disabled:opacity-50 transition-colors"
                            aria-label="Gửi tin nhắn"
                        >
                            {loading ? <LoaderCircleIcon className="h-4 w-4 animate-spin" /> : <FaPaperPlane className="h-3.5 w-3.5" />}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Chatbot;
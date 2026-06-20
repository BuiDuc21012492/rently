"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth.store";
import { ROUTES } from "@/constants/routes.constant";
import { getDisputedRentals } from "@/services/rental.service";
import { resolveDispute } from "@/services/payment.service";
import type { Rental } from "@/types/rental.type";

export default function AdminDisputesPage() {
  const router = useRouter();
  const { user } = useAuthStore();

  const [disputes, setDisputes] = useState<Rental[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Resolution Form State
  const [selectedRentalId, setSelectedRentalId] = useState<string | null>(null);
  const [finalDepreciation, setFinalDepreciation] = useState<number>(0);
  const [decisionNote, setDecisionNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    if (!user || user.role !== "ADMIN") {
      router.push(ROUTES.home);
    }
  }, [user, router]);

  const fetchDisputes = async () => {
    if (!user || user.role !== "ADMIN") return;
    setLoading(true);
    try {
      const res = await getDisputedRentals();
      setDisputes(res);
    } catch (err) {
      console.error("Lỗi khi tải danh sách khiếu nại:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDisputes();
  }, [user]);

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRentalId) return;

    const rental = disputes.find((d) => d.id === selectedRentalId);
    if (!rental) return;

    if (finalDepreciation < 0 || finalDepreciation > rental.depositAmount) {
      setSubmitError(`Số tiền khấu hao cuối cùng phải từ 0đ đến ${rental.depositAmount.toLocaleString("vi-VN")}đ (tiền cọc).`);
      return;
    }

    if (!decisionNote.trim()) {
      setSubmitError("Vui lòng nhập ghi chú phân xử.");
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      await resolveDispute(selectedRentalId, {
        finalDepreciationAmount: finalDepreciation,
        decisionNote: decisionNote.trim(),
      });
      setSubmitSuccess(true);
      setTimeout(() => {
        setSelectedRentalId(null);
        setFinalDepreciation(0);
        setDecisionNote("");
        setSubmitSuccess(false);
        fetchDisputes();
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setSubmitError(err.response?.data?.message || "Không thể giải quyết tranh chấp.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!user || user.role !== "ADMIN") return null;

  return (
    <div className="mx-auto max-w-5xl px-6 py-12 space-y-6">
      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-gray-900">Giải quyết tranh chấp</h1>
          <p className="text-xs text-gray-500 font-medium">Trọng tài phân xử tranh chấp khấu hao đặt cọc và giải ngân quỹ Escrow</p>
        </div>
        <button
          onClick={() => router.push(ROUTES.admin)}
          className="text-xs font-bold text-gray-500 hover:text-blue-600 transition"
        >
          ← Quay lại
        </button>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : disputes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 py-16 text-center text-xs text-gray-400 font-medium bg-white">
          Không có khiếu nại tranh chấp nào cần giải quyết.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Disputes List */}
          <div className="lg:col-span-5 space-y-4">
            <h2 className="text-sm font-bold text-gray-900">Danh sách khiếu nại ({disputes.length})</h2>
            <div className="space-y-3">
              {disputes.map((rental) => {
                const isSelected = selectedRentalId === rental.id;
                return (
                  <button
                    key={rental.id}
                    onClick={() => {
                      setSelectedRentalId(rental.id);
                      setFinalDepreciation(rental.proposedDepreciationAmount || 0);
                      setDecisionNote("");
                      setSubmitError(null);
                      setSubmitSuccess(false);
                    }}
                    className={`w-full text-left rounded-xl border p-4 transition-all ${
                      isSelected
                        ? "border-rose-500 bg-rose-50/20 shadow-sm"
                        : "border-gray-100 bg-white hover:border-gray-300"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold text-gray-900 line-clamp-1">{rental.productName}</h3>
                        <span className="text-[10px] font-bold text-rose-600 bg-rose-50 rounded px-1.5 py-0.5">
                          DISPUTED
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-500 font-medium">
                        Khách: {rental.renterName} | Chủ: {rental.id.slice(0, 8)}...
                      </p>
                      <div className="pt-2 flex justify-between text-[11px] font-bold">
                        <span className="text-gray-400">Tiền cọc:</span>
                        <span className="text-blue-600">{rental.depositAmount.toLocaleString("vi-VN")}đ</span>
                      </div>
                      <div className="flex justify-between text-[11px] font-bold">
                        <span className="text-gray-400">Khấu hao đề xuất:</span>
                        <span className="text-rose-500">{rental.proposedDepreciationAmount?.toLocaleString("vi-VN") ?? 0}đ</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dispute Details & Resolution */}
          <div className="lg:col-span-7">
            {selectedRentalId ? (
              (() => {
                const rental = disputes.find((d) => d.id === selectedRentalId);
                if (!rental) return null;
                return (
                  <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-6">
                    <div className="border-b border-gray-100 pb-3">
                      <h2 className="text-base font-bold text-gray-900 font-sans">Chi tiết tranh chấp</h2>
                      <p className="text-[11px] text-gray-400 font-semibold uppercase tracking-wider mt-0.5">
                        Mã đơn thuê: {rental.id}
                      </p>
                    </div>

                    {/* Escrow Status Summary */}
                    <div className="grid grid-cols-2 gap-4 rounded-xl bg-gray-50 p-4 text-xs font-semibold">
                      <div className="space-y-1">
                        <span className="text-gray-400 block uppercase tracking-wider text-[10px]">Tiền đặt cọc</span>
                        <span className="text-blue-600 text-sm font-bold">{rental.depositAmount.toLocaleString("vi-VN")}đ</span>
                      </div>
                      <div className="space-y-1">
                        <span className="text-gray-400 block uppercase tracking-wider text-[10px]">Khấu hao đề xuất ban đầu</span>
                        <span className="text-rose-600 text-sm font-bold">-{rental.proposedDepreciationAmount?.toLocaleString("vi-VN") ?? 0}đ</span>
                      </div>
                    </div>

                    {/* Evidence Comparison */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {/* Lessor Side */}
                      <div className="rounded-xl border border-gray-100 p-4 space-y-3 bg-slate-50/30">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-gray-800">
                          <span className="h-2 w-2 rounded-full bg-violet-600"></span>
                          Chủ nhà (Lessor)
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Lý do khấu hao:</span>
                          <p className="text-xs text-gray-600 bg-white rounded-lg p-2.5 border border-gray-100 leading-relaxed min-h-[60px]">
                            {rental.depreciationReason || "Không có lý do."}
                          </p>
                        </div>
                        {rental.depreciationEvidenceUrls && rental.depreciationEvidenceUrls.length > 0 && (
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Bằng chứng:</span>
                            <div className="grid grid-cols-3 gap-1.5">
                              {rental.depreciationEvidenceUrls.map((url, i) => (
                                <a key={i} href={url.startsWith("http") ? url : `${process.env.NEXT_PUBLIC_API_BASE_URL?.replace("/api", "") ?? "http://localhost:8081"}${url}`} target="_blank" rel="noreferrer" className="block h-12 rounded overflow-hidden border border-gray-100 hover:opacity-80">
                                  <img src={url.startsWith("http") ? url : `${process.env.NEXT_PUBLIC_API_BASE_URL?.replace("/api", "") ?? "http://localhost:8081"}${url}`} alt="Lessor" className="h-full w-full object-cover" />
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Renter Side */}
                      <div className="rounded-xl border border-gray-100 p-4 space-y-3 bg-slate-50/30">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-gray-800">
                          <span className="h-2 w-2 rounded-full bg-indigo-600"></span>
                          Khách thuê (Renter)
                        </div>
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Lý do khiếu nại:</span>
                          <p className="text-xs text-gray-600 bg-white rounded-lg p-2.5 border border-gray-100 leading-relaxed min-h-[60px]">
                            {rental.disputeReason || "Không có lý do."}
                          </p>
                        </div>
                        {rental.disputeEvidenceUrls && rental.disputeEvidenceUrls.length > 0 && (
                          <div className="space-y-1">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Bằng chứng đối chứng:</span>
                            <div className="grid grid-cols-3 gap-1.5">
                              {rental.disputeEvidenceUrls.map((url, i) => (
                                <a key={i} href={url.startsWith("http") ? url : `${process.env.NEXT_PUBLIC_API_BASE_URL?.replace("/api", "") ?? "http://localhost:8081"}${url}`} target="_blank" rel="noreferrer" className="block h-12 rounded overflow-hidden border border-gray-200 hover:opacity-80">
                                  <img src={url.startsWith("http") ? url : `${process.env.NEXT_PUBLIC_API_BASE_URL?.replace("/api", "") ?? "http://localhost:8081"}${url}`} alt="Renter" className="h-full w-full object-cover" />
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Arbitration Form */}
                    <div className="border-t border-gray-100 pt-6 space-y-4">
                      <h3 className="text-sm font-bold text-gray-900 font-sans">Quyết định của Admin</h3>

                      {submitSuccess && (
                        <div className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700 font-bold text-center">
                          Trọng tài thành công! Quỹ ký quỹ đã được giải ngân theo phân xử.
                        </div>
                      )}

                      {submitError && (
                        <div className="rounded-lg bg-red-50 p-3 text-xs text-red-700 font-bold text-center">
                          {submitError}
                        </div>
                      )}

                      <form onSubmit={handleResolveSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                            Khấu hao phân xử cuối cùng (đ)
                          </label>
                          <input
                            type="number"
                            min="0"
                            max={rental.depositAmount}
                            value={finalDepreciation}
                            onChange={(e) => setFinalDepreciation(Number(e.target.value))}
                            className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2 text-sm outline-none transition focus:border-blue-600 focus:bg-white"
                          />
                          <p className="text-[10px] text-gray-400 font-semibold leading-relaxed">
                            * Tiền cọc trả khách thuê: {(rental.depositAmount - finalDepreciation).toLocaleString("vi-VN")}đ | Doanh thu cho chủ nhà: {(rental.totalPrice + finalDepreciation).toLocaleString("vi-VN")}đ (chưa trừ phí sàn).
                          </p>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                            Ghi chú phân xử / Quyết định
                          </label>
                          <textarea
                            placeholder="Mô tả lý do đưa ra quyết định dựa trên bằng chứng hai bên..."
                            rows={3}
                            value={decisionNote}
                            onChange={(e) => setDecisionNote(e.target.value)}
                            className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2 text-sm outline-none transition focus:border-blue-600 focus:bg-white"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={submitting || submitSuccess}
                          className="w-full rounded-lg bg-rose-600 py-3 text-xs font-bold text-white hover:bg-rose-700 transition disabled:bg-rose-300 shadow-sm uppercase tracking-wider"
                        >
                          {submitting ? "Đang xử lý giải ngân..." : "Giải quyết & Giải ngân Escrow"}
                        </button>
                      </form>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="rounded-2xl border border-dashed border-gray-100 bg-white p-12 text-center text-xs text-gray-400 font-medium">
                Vui lòng chọn một khiếu nại ở cột bên trái để xem chi tiết và giải quyết.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth.store";
import { getMyProducts, uploadProductImages } from "@/services/product.service";
import { getMyRentals, updateRentalStatus } from "@/services/rental.service";
import { createReview } from "@/services/review.service";
import { submitDepreciation, acceptDepreciation, submitDispute } from "@/services/payment.service";
import { ROUTES } from "@/constants/routes.constant";
import type { ProductSummary } from "@/types/product.type";
import type { Rental } from "@/types/rental.type";

type ActiveTab = "overview" | "products" | "rentals";

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [myProducts, setMyProducts] = useState<ProductSummary[]>([]);
  const [myRentals, setMyRentals] = useState<Rental[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Review Modal State
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedRentalId, setSelectedRentalId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Refund/Depreciation Modal State
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [refundRentalId, setRefundRentalId] = useState<string | null>(null);
  const [depreciationAmount, setDepreciationAmount] = useState<number>(0);
  const [depreciationReason, setDepreciationReason] = useState("");
  const [evidenceImages, setEvidenceImages] = useState<string[]>([]);
  const [uploadingEvidence, setUploadingEvidence] = useState(false);
  const [refundError, setRefundError] = useState<string | null>(null);
  const [refundSuccess, setRefundSuccess] = useState(false);

  // Renter Review/Dispute Modal State
  const [showRenterReviewModal, setShowRenterReviewModal] = useState(false);
  const [selectedRentalForRenterReview, setSelectedRentalForRenterReview] = useState<Rental | null>(null);
  const [showDisputeForm, setShowDisputeForm] = useState(false);
  const [disputeReason, setDisputeReason] = useState("");
  const [disputeEvidenceImages, setDisputeEvidenceImages] = useState<string[]>([]);
  const [uploadingDisputeEvidence, setUploadingDisputeEvidence] = useState(false);
  const [disputeError, setDisputeError] = useState<string | null>(null);
  const [disputeSuccess, setDisputeSuccess] = useState(false);

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      router.push(ROUTES.login);
    }
  }, [user, router]);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [prodRes, rentRes] = await Promise.all([
        getMyProducts(),
        getMyRentals()
      ]);
      setMyProducts(prodRes);
      setMyRentals(rentRes);
    } catch (err) {
      console.error("Lỗi khi tải dữ liệu trang cá nhân:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleStatusChange = async (rentalId: string, status: any) => {
    try {
      await updateRentalStatus(rentalId, { status });
      fetchData(); // Reload data
    } catch (err: any) {
      alert(err.response?.data?.message || "Không thể cập nhật trạng thái đơn thuê.");
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRentalId) return;
    setReviewError(null);
    setReviewSuccess(false);
    try {
      await createReview({
        rentalId: selectedRentalId,
        rating,
        comment: comment.trim() || undefined
      });
      setReviewSuccess(true);
      setTimeout(() => {
        setShowReviewModal(false);
        setSelectedRentalId(null);
        setComment("");
        setRating(5);
        setReviewSuccess(false);
        fetchData();
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setReviewError(err.response?.data?.message || "Không thể gửi đánh giá.");
    }
  };

  const handleLessorEvidenceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);
    setUploadingEvidence(true);
    setRefundError(null);
    try {
      const urls = await uploadProductImages(files);
      setEvidenceImages((prev) => [...prev, ...urls]);
    } catch (err) {
      console.error(err);
      setRefundError("Không thể tải lên ảnh bằng chứng.");
    } finally {
      setUploadingEvidence(false);
    }
  };

  const handleRenterEvidenceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);
    setUploadingDisputeEvidence(true);
    setDisputeError(null);
    try {
      const urls = await uploadProductImages(files);
      setDisputeEvidenceImages((prev) => [...prev, ...urls]);
    } catch (err) {
      console.error(err);
      setDisputeError("Không thể tải lên ảnh bằng chứng.");
    } finally {
      setUploadingDisputeEvidence(false);
    }
  };

  const handleRefundSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundRentalId) return;
    
    const rental = myRentals.find(r => r.id === refundRentalId);
    if (rental && (depreciationAmount < 0 || depreciationAmount > rental.depositAmount)) {
      setRefundError(`Số tiền khấu hao phải từ 0đ đến ${rental.depositAmount.toLocaleString("vi-VN")}đ (tiền cọc).`);
      return;
    }

    if (depreciationAmount > 0 && !depreciationReason.trim()) {
      setRefundError("Vui lòng nhập lý do khấu hao.");
      return;
    }

    setRefundError(null);
    setRefundSuccess(false);
    try {
      await submitDepreciation(refundRentalId, {
        depreciationAmount,
        reason: depreciationReason || "Hoàn tất bàn giao đồ thuê không hư hại",
        evidenceImages
      });
      setRefundSuccess(true);
      setTimeout(() => {
        setShowRefundModal(false);
        setRefundRentalId(null);
        setDepreciationAmount(0);
        setDepreciationReason("");
        setEvidenceImages([]);
        setRefundSuccess(false);
        fetchData();
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setRefundError(err.response?.data?.message || "Gửi đề xuất khấu hao thất bại.");
    }
  };

  const handleAcceptDepreciation = async (rentalId: string) => {
    setDisputeError(null);
    setDisputeSuccess(false);
    try {
      await acceptDepreciation(rentalId);
      setDisputeSuccess(true);
      setTimeout(() => {
        setShowRenterReviewModal(false);
        setSelectedRentalForRenterReview(null);
        setDisputeSuccess(false);
        fetchData();
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setDisputeError(err.response?.data?.message || "Chấp nhận khấu hao thất bại.");
    }
  };

  const handleDisputeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRentalForRenterReview) return;
    if (!disputeReason.trim()) {
      setDisputeError("Vui lòng nhập lý do khiếu nại.");
      return;
    }
    setDisputeError(null);
    setDisputeSuccess(false);
    try {
      await submitDispute(selectedRentalForRenterReview.id, {
        reason: disputeReason,
        evidenceImages: disputeEvidenceImages
      });
      setDisputeSuccess(true);
      setTimeout(() => {
        setShowRenterReviewModal(false);
        setSelectedRentalForRenterReview(null);
        setDisputeReason("");
        setDisputeEvidenceImages([]);
        setShowDisputeForm(false);
        setDisputeSuccess(false);
        fetchData();
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setDisputeError(err.response?.data?.message || "Gửi khiếu nại thất bại.");
    }
  };

  if (!user) return null;

  // Filter rentals
  const rentalsAsRenter = myRentals.filter((r) => r.renterId === user.id);
  const rentalsAsOwner = myRentals.filter((r) => r.renterId !== user.id);

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        
        {/* Left: User Info Card */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm text-center space-y-4">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-extrabold text-3xl">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">{user.name}</h2>
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">{user.role}</p>
            </div>
            <div className="text-left text-xs text-gray-500 space-y-1">
              <p>📧 {user.email}</p>
              {user.phone && <p>📞 {user.phone}</p>}
            </div>
            <hr className="border-gray-100" />
            <button
              onClick={() => {
                logout();
                router.push(ROUTES.home);
              }}
              className="w-full rounded-lg border border-red-200 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 transition"
            >
              Đăng xuất
            </button>
          </div>

          {/* Navigation Menu */}
          <div className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm flex flex-row lg:flex-col gap-1 overflow-x-auto">
            <button
              onClick={() => setActiveTab("overview")}
              className={`w-full text-left rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                activeTab === "overview" ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              Tổng quan
            </button>
            <button
              onClick={() => setActiveTab("products")}
              className={`w-full text-left rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                activeTab === "products" ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              Sản phẩm của tôi
            </button>
            <button
              onClick={() => setActiveTab("rentals")}
              className={`w-full text-left rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                activeTab === "rentals" ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              Quản lý đơn thuê
            </button>
          </div>
        </aside>

        {/* Right: Tab Content area */}
        <main className="lg:col-span-9 space-y-6">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            </div>
          ) : (
            <>
              {/* TAB 1: OVERVIEW */}
              {activeTab === "overview" && (
                <div className="space-y-8">
                  {/* Stats Row */}
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-2">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Sản phẩm đăng bán</p>
                      <p className="text-3xl font-black text-blue-600">{myProducts.length}</p>
                    </div>
                    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-2">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Lượt đi thuê</p>
                      <p className="text-3xl font-black text-emerald-600">{rentalsAsRenter.length}</p>
                    </div>
                    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-2">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Lượt cho thuê</p>
                      <p className="text-3xl font-black text-indigo-600">{rentalsAsOwner.length}</p>
                    </div>
                  </div>

                  {/* Recent Rentals Table */}
                  <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
                    <h2 className="text-base font-bold text-gray-900">Lịch sử giao dịch gần đây</h2>
                    {myRentals.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider">
                              <th className="pb-3 pr-4">Sản phẩm</th>
                              <th className="pb-3 pr-4">Ngày thuê</th>
                              <th className="pb-3 pr-4">Tổng tiền</th>
                              <th className="pb-3 pr-4">Trạng thái</th>
                            </tr>
                          </thead>
                          <tbody>
                            {myRentals.slice(0, 5).map((rental) => (
                              <tr key={rental.id} className="border-b border-gray-50 last:border-0">
                                <td className="py-3 pr-4 font-bold text-gray-800">{rental.productName}</td>
                                <td className="py-3 pr-4 text-gray-500 font-medium">{rental.startDate} → {rental.endDate}</td>
                                <td className="py-3 pr-4 font-bold text-blue-600">{rental.totalPrice.toLocaleString("vi-VN")}đ</td>
                                <td className="py-3 pr-4">
                                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                                    rental.status === "COMPLETED" ? "bg-emerald-100 text-emerald-700" :
                                    rental.status === "CREATED" ? "bg-amber-100 text-amber-700" :
                                    rental.status === "RENTING" ? "bg-indigo-100 text-indigo-700" :
                                    rental.status === "RETURNING" ? "bg-blue-100 text-blue-700" :
                                    rental.status === "DISPUTED" ? "bg-rose-100 text-rose-700" :
                                    "bg-gray-100 text-gray-500"
                                  }`}>
                                    {rental.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 font-medium">Chưa có giao dịch nào.</p>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: MY PRODUCTS */}
              {activeTab === "products" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-gray-900">Sản phẩm của tôi</h2>
                    <Link
                      href={ROUTES.createProduct}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 shadow-sm"
                    >
                      Đăng sản phẩm mới
                    </Link>
                  </div>

                  {myProducts.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
                      {myProducts.map((prod) => (
                        <div
                          key={prod.id}
                          className="group rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:shadow-md duration-300"
                        >
                          <div className="relative h-36 overflow-hidden rounded-xl bg-gray-50">
                            <img
                              src={prod.coverImageUrl ? (prod.coverImageUrl.startsWith("http") ? prod.coverImageUrl : `${process.env.NEXT_PUBLIC_API_BASE_URL?.replace("/api", "") ?? "http://localhost:8081"}${prod.coverImageUrl}`) : "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=400&q=80"}
                              alt={prod.name}
                              className="h-full w-full object-cover"
                            />
                            <span className={`absolute top-2.5 left-3 rounded-full px-2 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider ${
                              prod.status === "APPROVED" ? "bg-emerald-500" :
                              prod.status === "PENDING" ? "bg-amber-500" :
                              "bg-red-500"
                            }`}>
                              {prod.status === "APPROVED" ? "Đã duyệt" : prod.status === "PENDING" ? "Chờ duyệt" : "Bị từ chối"}
                            </span>
                          </div>
                          <div className="mt-4 space-y-1">
                            <h3 className="line-clamp-1 text-sm font-bold text-gray-900 group-hover:text-blue-600 transition">
                              {prod.name}
                            </h3>
                            <div className="text-xs font-black text-blue-600">
                              {prod.pricePerDay.toLocaleString("vi-VN")}đ/ngày
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-gray-200 py-16 text-center text-xs text-gray-400 font-medium">
                      Bạn chưa đăng bán sản phẩm nào.
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: RENTALS MANAGEMENT */}
              {activeTab === "rentals" && (
                <div className="space-y-8">
                  {/* Part 1: Rentals where I am the Renter */}
                  <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
                    <h2 className="text-base font-bold text-gray-900">Đơn tôi đi thuê (Renter)</h2>
                    {rentalsAsRenter.length > 0 ? (
                      <div className="space-y-4">
                        {rentalsAsRenter.map((rental) => (
                          <div
                            key={rental.id}
                            className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border border-gray-50 bg-gray-50/50 p-4"
                          >
                            <div className="space-y-1">
                              <h3 className="text-sm font-bold text-gray-800">{rental.productName}</h3>
                              <p className="text-xs text-gray-400 font-medium">
                                Ngày: {rental.startDate} → {rental.endDate} | Tổng: <strong className="text-blue-600">{rental.totalPrice.toLocaleString("vi-VN")}đ</strong>
                              </p>
                              <span className={`inline-block rounded-full px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider ${
                                rental.status === "COMPLETED" ? "bg-emerald-100 text-emerald-700" :
                                rental.status === "CREATED" ? "bg-amber-100 text-amber-700" :
                                rental.status === "RENTING" ? "bg-indigo-100 text-indigo-700" :
                                rental.status === "RETURNING" ? "bg-blue-100 text-blue-700" :
                                rental.status === "DEPRECIATION_SUBMITTED" ? "bg-purple-100 text-purple-700" :
                                rental.status === "DISPUTED" ? "bg-rose-100 text-rose-700" :
                                rental.status === "CANCELLED" ? "bg-gray-100 text-gray-500" :
                                "bg-gray-100 text-gray-500"
                              }`}>
                                {rental.status === "DEPRECIATION_SUBMITTED" ? "Chờ duyệt khấu hao" :
                                 rental.status === "CANCELLED" ? "Đã hủy" :
                                 rental.status}
                              </span>
                            </div>

                            <div className="flex gap-2 items-center">
                              {rental.status === "CREATED" && (
                                <Link
                                  href={`/payment/${rental.id}`}
                                  className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition shadow-sm"
                                >
                                  Thanh toán
                                </Link>
                              )}
                              {rental.status === "RENTING" && (
                                <button
                                  onClick={() => handleStatusChange(rental.id, "RETURNING")}
                                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition shadow-sm"
                                >
                                  Trả đồ
                                </button>
                              )}
                              {rental.status === "DEPRECIATION_SUBMITTED" && (
                                <button
                                  onClick={() => {
                                    setSelectedRentalForRenterReview(rental);
                                    setShowRenterReviewModal(true);
                                    setShowDisputeForm(false);
                                  }}
                                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition shadow-sm"
                                >
                                  Xem khấu hao
                                </button>
                              )}
                              {rental.status === "COMPLETED" && (
                                <button
                                  onClick={() => {
                                    setSelectedRentalId(rental.id);
                                    setShowReviewModal(true);
                                  }}
                                  className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition"
                                >
                                  Đánh giá
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 font-medium">Chưa có đơn hàng nào.</p>
                    )}
                  </div>

                  {/* Part 2: Rentals where I am the Owner */}
                  <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
                    <h2 className="text-base font-bold text-gray-900">Khách thuê sản phẩm của tôi (Owner)</h2>
                    {rentalsAsOwner.length > 0 ? (
                      <div className="space-y-4">
                        {rentalsAsOwner.map((rental) => (
                          <div
                            key={rental.id}
                            className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border border-gray-50 bg-gray-50/50 p-4"
                          >
                            <div className="space-y-1">
                              <h3 className="text-sm font-bold text-gray-800">{rental.productName}</h3>
                              <p className="text-xs text-gray-500 font-medium">
                                Khách: <strong className="text-gray-700">{rental.renterName}</strong> | Ngày: {rental.startDate} → {rental.endDate}
                              </p>
                              <p className="text-xs text-gray-400 font-medium">
                                Tổng doanh thu: <strong className="text-emerald-600">{rental.totalPrice.toLocaleString("vi-VN")}đ</strong>
                              </p>
                              <span className={`inline-block rounded-full px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider ${
                                rental.status === "COMPLETED" ? "bg-emerald-100 text-emerald-700" :
                                rental.status === "CREATED" ? "bg-amber-100 text-amber-700" :
                                rental.status === "RENTING" ? "bg-indigo-100 text-indigo-700" :
                                rental.status === "RETURNING" ? "bg-blue-100 text-blue-700" :
                                rental.status === "DEPRECIATION_SUBMITTED" ? "bg-purple-100 text-purple-700" :
                                rental.status === "DISPUTED" ? "bg-rose-100 text-rose-700" :
                                rental.status === "CANCELLED" ? "bg-gray-100 text-gray-500" :
                                "bg-gray-100 text-gray-500"
                              }`}>
                                {rental.status === "DEPRECIATION_SUBMITTED" ? "Chờ duyệt khấu hao" :
                                 rental.status === "CANCELLED" ? "Đã hủy" :
                                 rental.status}
                              </span>
                            </div>

                            <div className="flex gap-2 items-center">
                              {rental.status === "RETURNING" && (
                                <button
                                  onClick={() => {
                                    setRefundRentalId(rental.id);
                                    setShowRefundModal(true);
                                    setDepreciationAmount(0);
                                    setDepreciationReason("");
                                    setEvidenceImages([]);
                                  }}
                                  className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition shadow-sm animate-pulse"
                                >
                                  Báo cáo khấu hao & Hoàn cọc
                                </button>
                              )}
                              {rental.status === "DEPRECIATION_SUBMITTED" && (
                                <span className="text-xs text-amber-600 font-medium bg-amber-50 rounded-lg px-2.5 py-1">
                                  Chờ khách duyệt khấu hao
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 font-medium">Chưa có khách nào thuê đồ của bạn.</p>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Refund Modal */}
      {showRefundModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-lg font-bold text-gray-900 font-sans">Báo cáo khấu hao & Hoàn cọc</h3>
              <button
                onClick={() => setShowRefundModal(false)}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
              >
                ×
              </button>
            </div>

            {refundSuccess && (
              <div className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700 font-bold text-center">
                Đã gửi đề xuất khấu hao thành công!
              </div>
            )}

            {refundError && (
              <div className="rounded-lg bg-red-50 p-3 text-xs text-red-700 font-bold text-center">
                {refundError}
              </div>
            )}

            <form onSubmit={handleRefundSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                  Tiền khấu hao vật phẩm (đ)
                </label>
                <input
                  type="number"
                  min="0"
                  value={depreciationAmount}
                  onChange={(e) => setDepreciationAmount(Number(e.target.value))}
                  placeholder="Nhập số tiền khấu hao nếu có hư hỏng..."
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2 text-sm outline-none transition focus:border-blue-600 focus:bg-white"
                />
                <p className="text-[10px] text-gray-400 font-medium leading-relaxed">
                  * Khoản khấu hao sẽ được khấu trừ từ tiền đặt cọc của khách sau khi được khách duyệt hoặc admin phân xử.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                  Lý do khấu hao / Tình trạng sản phẩm
                </label>
                <textarea
                  placeholder="Mô tả cụ thể hư tổn (nếu có)..."
                  rows={3}
                  value={depreciationReason}
                  onChange={(e) => setDepreciationReason(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2 text-sm outline-none transition focus:border-blue-600 focus:bg-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                  Ảnh bằng chứng hư hại
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleLessorEvidenceUpload}
                  className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                {uploadingEvidence && <p className="text-xs text-blue-600">Đang tải ảnh lên...</p>}
                
                {evidenceImages.length > 0 && (
                  <div className="grid grid-cols-4 gap-2 pt-2">
                    {evidenceImages.map((url, i) => (
                      <div key={i} className="relative h-14 w-full rounded-lg overflow-hidden border border-gray-100 group">
                        <img src={url.startsWith("http") ? url : `${process.env.NEXT_PUBLIC_API_BASE_URL?.replace("/api", "") ?? "http://localhost:8081"}${url}`} alt="Evidence" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setEvidenceImages(prev => prev.filter((_, idx) => idx !== i))}
                          className="absolute inset-0 bg-black/40 flex items-center justify-center text-white text-xs opacity-0 group-hover:opacity-100 transition duration-200"
                        >
                          Xóa
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRefundModal(false)}
                  className="w-1/2 rounded-lg border border-gray-200 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={refundSuccess || uploadingEvidence}
                  className="w-1/2 rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition disabled:bg-blue-300 shadow-sm"
                >
                  Gửi đề xuất khấu hao
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-lg font-bold text-gray-900">Đánh giá sản phẩm</h3>
              <button
                onClick={() => setShowReviewModal(false)}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
              >
                ×
              </button>
            </div>

            {reviewSuccess && (
              <div className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700 font-bold text-center">
                Đánh giá của bạn đã được gửi thành công!
              </div>
            )}

            {reviewError && (
              <div className="rounded-lg bg-red-50 p-3 text-xs text-red-700 font-bold text-center">
                {reviewError}
              </div>
            )}

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              {/* Star Rating Select */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Điểm đánh giá (1-5 sao)</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-2xl transition ${
                        star <= rating ? "text-amber-400 scale-110" : "text-gray-200"
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Nhận xét của bạn</label>
                <textarea
                  placeholder="Chia sẻ trải nghiệm về đồ dùng và chủ sở hữu..."
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2 text-sm outline-none transition focus:border-blue-600 focus:bg-white"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="w-1/2 rounded-lg border border-gray-200 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={reviewSuccess}
                  className="w-1/2 rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition disabled:bg-blue-300 shadow-sm"
                >
                  Gửi đánh giá
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Renter Review & Dispute Modal */}
      {showRenterReviewModal && selectedRentalForRenterReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-lg font-bold text-gray-900 font-sans">
                {showDisputeForm ? "Gửi khiếu nại khấu hao" : "Đánh giá đề xuất khấu hao"}
              </h3>
              <button
                onClick={() => {
                  setShowRenterReviewModal(false);
                  setSelectedRentalForRenterReview(null);
                  setShowDisputeForm(false);
                }}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold"
              >
                ×
              </button>
            </div>

            {disputeSuccess && (
              <div className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700 font-bold text-center">
                Thao tác đã được ghi nhận thành công!
              </div>
            )}

            {disputeError && (
              <div className="rounded-lg bg-red-50 p-3 text-xs text-red-700 font-bold text-center">
                {disputeError}
              </div>
            )}

            {!showDisputeForm ? (
              <div className="space-y-4">
                <div className="rounded-xl bg-gray-50 p-4 space-y-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400 font-semibold uppercase tracking-wider">Tổng tiền cọc:</span>
                    <span className="font-bold text-gray-800">
                      {selectedRentalForRenterReview.depositAmount.toLocaleString("vi-VN")}đ
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400 font-semibold uppercase tracking-wider">Khấu hao chủ nhà đề xuất:</span>
                    <span className="font-bold text-rose-600">
                      -{selectedRentalForRenterReview.proposedDepreciationAmount?.toLocaleString("vi-VN") ?? 0}đ
                    </span>
                  </div>
                  <div className="border-t border-gray-200 pt-2 flex justify-between text-sm">
                    <span className="font-bold text-gray-900">Tiền cọc hoàn trả dự kiến:</span>
                    <span className="font-black text-emerald-600">
                      {(selectedRentalForRenterReview.depositAmount - (selectedRentalForRenterReview.proposedDepreciationAmount ?? 0)).toLocaleString("vi-VN")}đ
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Lý do từ chủ nhà:</span>
                  <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3 border border-gray-100">
                    {selectedRentalForRenterReview.depreciationReason || "Không có lý do chi tiết."}
                  </p>
                </div>

                {selectedRentalForRenterReview.depreciationEvidenceUrls && selectedRentalForRenterReview.depreciationEvidenceUrls.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Ảnh bằng chứng từ chủ nhà:</span>
                    <div className="grid grid-cols-4 gap-2">
                      {selectedRentalForRenterReview.depreciationEvidenceUrls.map((url, i) => (
                        <a key={i} href={url.startsWith("http") ? url : `${process.env.NEXT_PUBLIC_API_BASE_URL?.replace("/api", "") ?? "http://localhost:8081"}${url}`} target="_blank" rel="noreferrer" className="block h-16 rounded-lg overflow-hidden border border-gray-200 hover:opacity-85 transition">
                          <img src={url.startsWith("http") ? url : `${process.env.NEXT_PUBLIC_API_BASE_URL?.replace("/api", "") ?? "http://localhost:8081"}${url}`} alt="Lessor evidence" className="h-full w-full object-cover" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setShowDisputeForm(true)}
                    className="w-1/2 rounded-lg border border-rose-200 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
                  >
                    Không đồng ý (Khiếu nại)
                  </button>
                  <button
                    onClick={() => handleAcceptDepreciation(selectedRentalForRenterReview.id)}
                    disabled={disputeSuccess}
                    className="w-1/2 rounded-lg bg-emerald-600 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 transition disabled:bg-emerald-300 shadow-sm"
                  >
                    Đồng ý & Hoàn cọc
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleDisputeSubmit} className="space-y-4">
                <div className="rounded-lg bg-rose-50/50 border border-rose-100 p-3 text-[11px] text-rose-700 leading-relaxed font-medium">
                  <strong>Lưu ý:</strong> Khi bạn gửi khiếu nại, tiền đặt cọc của bạn sẽ tiếp tục được khóa an toàn trong tài khoản trung gian (Escrow). Admin của Rently sẽ trực tiếp vào phân xử dựa trên ảnh bằng chứng của cả 2 bên.
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                    Lý do khiếu nại của bạn
                  </label>
                  <textarea
                    placeholder="Mô tả cụ thể tại sao bạn không đồng ý với mức khấu hao đề xuất..."
                    rows={3}
                    value={disputeReason}
                    onChange={(e) => setDisputeReason(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2 text-sm outline-none transition focus:border-blue-600 focus:bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                    Ảnh bằng chứng đối chứng (nếu có)
                  </label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleRenterEvidenceUpload}
                    className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  {uploadingDisputeEvidence && <p className="text-xs text-blue-600">Đang tải ảnh lên...</p>}
                  
                  {disputeEvidenceImages.length > 0 && (
                    <div className="grid grid-cols-4 gap-2 pt-2">
                      {disputeEvidenceImages.map((url, i) => (
                        <div key={i} className="relative h-14 w-full rounded-lg overflow-hidden border border-gray-100 group">
                          <img src={url.startsWith("http") ? url : `${process.env.NEXT_PUBLIC_API_BASE_URL?.replace("/api", "") ?? "http://localhost:8081"}${url}`} alt="Evidence" className="h-full w-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setDisputeEvidenceImages(prev => prev.filter((_, idx) => idx !== i))}
                            className="absolute inset-0 bg-black/40 flex items-center justify-center text-white text-xs opacity-0 group-hover:opacity-100 transition duration-200"
                          >
                            Xóa
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowDisputeForm(false)}
                    className="w-1/2 rounded-lg border border-gray-200 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
                  >
                    Quay lại
                  </button>
                  <button
                    type="submit"
                    disabled={disputeSuccess || uploadingDisputeEvidence}
                    className="w-1/2 rounded-lg bg-rose-600 py-2.5 text-xs font-semibold text-white hover:bg-rose-700 transition disabled:bg-rose-300 shadow-sm"
                  >
                    Gửi khiếu nại
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

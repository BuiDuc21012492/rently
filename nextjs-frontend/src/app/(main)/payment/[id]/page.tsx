"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import {
  generateDepositQr,
  checkPaymentStatus,
  simulatePaymentSuccess,
  type PaymentQrResponse
} from "@/services/payment.service";
import { usePaymentStore } from "@/store/payment.store";
import { ROUTES } from "@/constants/routes.constant";

export default function PaymentCheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const rentalId = params.id as string;

  const { activePayment, status, setPayment, setStatus, reset } = usePaymentStore();

  const [timeLeft, setTimeLeft] = useState(900); // 15 minutes in seconds
  const [error, setError] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize Payment Session
  useEffect(() => {
    reset();
    const initPayment = async () => {
      try {
        setError(null);
        const qrResponse = await generateDepositQr(rentalId);
        setPayment(qrResponse);
        setStatus("PENDING");
      } catch (err: any) {
        console.error(err);
        setError(
          err.response?.data?.message ||
            "Không thể tạo mã thanh toán. Vui lòng thử lại sau."
        );
      }
    };

    if (rentalId) {
      initPayment();
    }

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [rentalId, setPayment, setStatus, reset]);

  // Countdown timer effect
  useEffect(() => {
    if (status !== "PENDING" || !activePayment) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setStatus("EXPIRED");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [status, activePayment, setStatus]);

  // Polling payment status effect
  useEffect(() => {
    if (status !== "PENDING" || !activePayment) {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
      return;
    }

    const poll = async () => {
      try {
        const check = await checkPaymentStatus(activePayment.paymentId);
        if (check.status === "SUCCESS") {
          setStatus("SUCCESS");
        } else if (check.status === "FAILED") {
          setStatus("FAILED");
        } else if (check.status === "EXPIRED") {
          setStatus("EXPIRED");
        }
      } catch (err) {
        console.error("Lỗi khi kiểm tra trạng thái thanh toán:", err);
      }
    };

    pollingIntervalRef.current = setInterval(poll, 3000); // Poll every 3 seconds

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [status, activePayment, setStatus]);

  // Handle Mock Simulation for Testing
  const handleSimulateSuccess = async () => {
    if (!activePayment || isSimulating) return;
    setIsSimulating(true);
    try {
      await simulatePaymentSuccess(activePayment.paymentId);
      setStatus("SUCCESS");
    } catch (err) {
      console.error(err);
    } finally {
      setIsSimulating(false);
    }
  };

  // Format time remaining (MM:SS)
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Success Screen
  if (status === "SUCCESS") {
    return (
      <div className="mx-auto max-w-md px-6 py-20 text-center space-y-6">
        <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 font-extrabold text-4xl animate-bounce">
          ✓
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-black text-gray-900">Thanh toán thành công!</h1>
          <p className="text-sm text-gray-500 font-medium leading-relaxed">
            Hệ thống đã nhận được tiền cọc và tiền thuê. Đơn hàng của bạn đã chuyển sang trạng thái <span className="text-violet-600 font-bold">ĐANG THUÊ</span>. Bạn có thể liên hệ với chủ đồ để nhận món đồ ngay bây giờ.
          </p>
        </div>
        <div className="rounded-2xl border border-gray-100 bg-gray-50/50 p-6 space-y-3 text-left text-sm font-medium text-gray-600">
          <div className="flex justify-between">
            <span>Mã giao dịch:</span>
            <span className="font-bold text-gray-900">{activePayment?.paymentId.substring(0, 8).toUpperCase()}</span>
          </div>
          <div className="flex justify-between">
            <span>Số tiền thanh toán:</span>
            <span className="font-bold text-emerald-600">
              {activePayment?.amount.toLocaleString("vi-VN")}đ
            </span>
          </div>
        </div>
        <div className="pt-4 flex flex-col gap-3">
          <Link
            href="/profile"
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 shadow-sm"
          >
            Đến Đơn thuê của tôi
          </Link>
          <Link
            href={ROUTES.home}
            className="w-full rounded-lg border border-gray-200 bg-white py-3 font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            Quay lại trang chủ
          </Link>
        </div>
      </div>
    );
  }

  // Failed / Expired Screen
  if (status === "EXPIRED" || status === "FAILED") {
    return (
      <div className="mx-auto max-w-md px-6 py-20 text-center space-y-6">
        <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-red-100 text-red-600 font-extrabold text-4xl">
          ✕
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-black text-gray-900">
            {status === "EXPIRED" ? "Giao dịch hết hạn" : "Thanh toán thất bại"}
          </h1>
          <p className="text-sm text-gray-500 font-medium leading-relaxed">
            Thời gian thanh toán 15 phút cho mã QR này đã trôi qua hoặc giao dịch bị hủy bỏ. Vui lòng bấm vào nút bên dưới để tạo mã QR mới.
          </p>
        </div>
        <div className="pt-4 flex flex-col gap-3">
          <button
            onClick={() => router.refresh()}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 shadow-sm"
          >
            Tạo lại mã thanh toán
          </button>
          <Link
            href="/profile"
            className="w-full rounded-lg border border-gray-200 bg-white py-3 font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            Về Đơn thuê của tôi
          </Link>
        </div>
      </div>
    );
  }

  // Loading Initial Session State
  if (!activePayment) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center space-y-4">
        {error ? (
          <div className="max-w-md px-6 text-center space-y-4">
            <p className="text-sm font-bold text-red-500">{error}</p>
            <Link
              href="/profile"
              className="inline-block rounded-lg bg-blue-600 px-6 py-2.5 font-semibold text-white hover:bg-blue-700 transition"
            >
              Quay lại danh sách đơn
            </Link>
          </div>
        ) : (
          <>
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-600 border-t-transparent" />
            <p className="text-sm font-bold text-gray-500">Đang khởi tạo mã thanh toán VietQR...</p>
          </>
        )}
      </div>
    );
  }

  // Main QR Checkout Screen
  return (
    <div className="mx-auto max-w-4xl px-6 py-10 space-y-8">
      <div className="text-center lg:text-left">
        <h1 className="text-3xl font-black text-gray-900">Thanh toán cọc & Phí thuê</h1>
        <p className="text-sm text-gray-500 font-medium">
          Quét mã VietQR bên dưới bằng ứng dụng ngân hàng của bạn để hoàn tất đơn thuê
        </p>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Left Column: QR Code Box */}
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white p-8 shadow-sm space-y-6">
          <div className="relative overflow-hidden rounded-xl border border-gray-100 p-4 bg-gray-50 shadow-inner">
            <img
              src={activePayment.qrImageUrl}
              alt="Mã thanh toán VietQR"
              className="h-64 w-64 object-contain"
            />
            {/* Countdown Overlay if expired */}
            {timeLeft === 0 && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/95 text-sm font-black text-red-600">
                Mã QR đã hết hạn
              </div>
            )}
          </div>

          <div className="w-full max-w-xs space-y-1.5 text-center">
            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Thời gian thanh toán còn lại</div>
            <div className="text-2xl font-black text-violet-600 tabular-nums">
              {formatTime(timeLeft)}
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full bg-violet-600 transition-all duration-1000"
                style={{ width: `${(timeLeft / 900) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary details */}
        <div className="w-full shrink-0 lg:w-96 space-y-6">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-6">
            <h2 className="text-lg font-black text-gray-900 border-b border-gray-100 pb-3">
              Chi tiết thanh toán
            </h2>

            <div className="space-y-4 text-sm font-medium text-gray-600">
              <div className="flex justify-between">
                <span>Mã đơn thuê:</span>
                <span className="font-bold text-gray-900">{rentalId.substring(0, 8).toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span>Dịch vụ liên kết:</span>
                <span className="font-bold text-gray-900">VietQR Escrow</span>
              </div>
              
              <hr className="border-gray-100" />

              <div className="flex justify-between text-base font-black text-gray-900 pt-2">
                <span>Tổng cộng cần trả:</span>
                <span className="text-xl text-emerald-600">
                  {activePayment.amount.toLocaleString("vi-VN")}đ
                </span>
              </div>
            </div>
          </div>

          {/* Integration Testing Simulator Widget */}
          <div className="rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/50 p-6 space-y-4">
            <div className="space-y-1">
              <h3 className="text-sm font-black text-indigo-900">Công cụ Mô phỏng (Simulator)</h3>
              <p className="text-xs text-indigo-700 leading-relaxed font-medium">
                Sử dụng nút dưới đây để giả lập tín hiệu ngân hàng gửi webhook thanh toán thành công về Backend. Thao tác này giúp kiểm tra luồng hoàn tất đơn thuê ngay lập tức.
              </p>
            </div>
            <button
              onClick={handleSimulateSuccess}
              disabled={isSimulating}
              className="w-full rounded-lg bg-indigo-600 py-3 text-xs font-bold text-white transition hover:bg-indigo-700 disabled:opacity-50 shadow-md shadow-indigo-600/10 active:scale-95"
            >
              {isSimulating ? "Đang xử lý..." : "Mô phỏng Thanh toán Thành công"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

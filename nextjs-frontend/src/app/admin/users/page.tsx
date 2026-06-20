"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { listUsers, updateUserBanStatus } from "@/services/admin.service";
import { useAuthStore } from "@/store/auth.store";
import { ROUTES } from "@/constants/routes.constant";
import type { User } from "@/types/user.type";

export default function AdminUsersPage() {
  const router = useRouter();
  const { user: currentUser } = useAuthStore();
  
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    if (!currentUser || currentUser.role !== "ADMIN") {
      router.push(ROUTES.home);
    }
  }, [currentUser, router]);

  const fetchUsers = async () => {
    if (!currentUser || currentUser.role !== "ADMIN") return;
    setLoading(true);
    try {
      const res = await listUsers(page, 10);
      setUsers(res.items);
      setTotalPages(res.totalPages);
    } catch (err) {
      console.error("Lỗi khi tải danh sách users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page, currentUser]);

  const handleBanToggle = async (userId: string, currentlyBanned: boolean) => {
    try {
      await updateUserBanStatus(userId, { banned: !currentlyBanned });
      fetchUsers(); // Refresh list
    } catch (err: any) {
      alert(err.response?.data?.message || "Không thể cập nhật trạng thái khóa người dùng.");
    }
  };

  if (!currentUser || currentUser.role !== "ADMIN") return null;

  return (
    <div className="mx-auto max-w-5xl px-6 py-12 space-y-6">
      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-gray-900">Quản lý người dùng</h1>
          <p className="text-xs text-gray-500 font-medium">Danh sách thành viên đăng ký trên hệ thống</p>
        </div>
        <button
          onClick={() => router.push(ROUTES.admin)}
          className="text-xs font-bold text-gray-500 hover:text-blue-600 transition"
        >
          ← Quay lại
        </button>
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : (
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
          {users.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider">
                    <th className="pb-3 pr-4">Họ tên</th>
                    <th className="pb-3 pr-4">Email</th>
                    <th className="pb-3 pr-4">Điện thoại</th>
                    <th className="pb-3 pr-4">Vai trò</th>
                    <th className="pb-3 pr-4">Trạng thái</th>
                    <th className="pb-3 text-right">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((userItem) => (
                    <tr key={userItem.id} className="border-b border-gray-50 last:border-0">
                      <td className="py-4 pr-4 font-bold text-gray-800">{userItem.name}</td>
                      <td className="py-4 pr-4 text-gray-500 font-medium">{userItem.email}</td>
                      <td className="py-4 pr-4 text-gray-500 font-medium">{userItem.phone || "-"}</td>
                      <td className="py-4 pr-4 font-bold">
                        <span className={`rounded-full px-2.5 py-0.5 text-[9px] uppercase tracking-wider ${
                          userItem.role === "ADMIN" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"
                        }`}>
                          {userItem.role}
                        </span>
                      </td>
                      <td className="py-4 pr-4">
                        <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                          userItem.banned ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
                        }`}>
                          {userItem.banned ? "Bị khóa" : "Hoạt động"}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        {userItem.id !== currentUser.id ? (
                          <button
                            onClick={() => handleBanToggle(userItem.id, userItem.banned)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                              userItem.banned
                                ? "border border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                                : "border border-red-200 text-red-600 hover:bg-red-50"
                            }`}
                          >
                            {userItem.banned ? "Mở khóa" : "Khóa tài khoản"}
                          </button>
                        ) : (
                          <span className="text-[10px] text-gray-400 font-medium italic">Tài khoản của bạn</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center text-xs text-gray-400 py-6 font-medium">Chưa có người dùng nào đăng ký.</p>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4 border-t border-gray-50">
              <button
                disabled={page === 0}
                onClick={() => setPage(page - 1)}
                className="rounded-lg border border-gray-200 bg-white p-2 text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Trước
              </button>
              <span className="text-xs font-bold text-gray-600">
                Trang {page + 1} / {totalPages}
              </span>
              <button
                disabled={page >= totalPages - 1}
                onClick={() => setPage(page + 1)}
                className="rounded-lg border border-gray-200 bg-white p-2 text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Sau
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

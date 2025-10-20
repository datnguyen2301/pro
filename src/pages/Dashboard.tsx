import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../hooks/useApp";
import { useActivity } from "../hooks/useActivity";
import { useAuth } from "../hooks/useAuth";
import QuickAddEmployeeModal from "../components/QuickAddEmployeeModal";
import QuickAddBenefitModal from "../components/QuickAddBenefitModal";
import QuickAddUsageModal from "../components/QuickAddUsageModal";
import {
  UsersIcon,
  GiftIcon,
  ClipboardDocumentListIcon,
  CurrencyDollarIcon,
  ChevronRightIcon,
  UserPlusIcon,
  DocumentTextIcon,
  Cog6ToothIcon,
  ClockIcon,
  BellIcon,
  ArrowTrendingUpIcon,
} from "@heroicons/react/24/outline";

export default function Dashboard() {
  const navigate = useNavigate();
  const { employees, benefitPackages, benefitUsages } = useApp();
  const { getRecentActivities, addActivity } = useActivity();
  const { user } = useAuth();
  const [modals, setModals] = useState({
    employee: false,
    benefit: false,
    usage: false,
  });

  // Memoize callbacks để tránh re-render không cần thiết
  const openModal = useCallback((type: keyof typeof modals) => {
    setModals((prev) => ({ ...prev, [type]: true }));
  }, []);

  const closeModal = useCallback((type: keyof typeof modals) => {
    setModals((prev) => ({ ...prev, [type]: false }));
  }, []);

  // Memoize stats calculations
  const stats = useMemo(() => ({
    totalEmployees: employees.length,
    activeEmployees: employees.filter((emp) => emp.status === "active").length,
    totalBenefitPackages: benefitPackages.length,
    activeBenefitPackages: benefitPackages.filter((pkg) => pkg.isActive).length,
    pendingRequests: benefitUsages.filter((usage) => usage.status === "pending")
      .length,
    totalCost: benefitUsages
      .filter((usage) => usage.status === "approved")
      .reduce((sum, usage) => sum + usage.amount, 0),
  }), [employees, benefitPackages, benefitUsages]);

  // Memoize recent activities
  const recentActivities = useMemo(() => {
    const getActivityIcon = (type: string) => {
      switch (type) {
        case "employee_added":
        case "employee_updated":
          return UserPlusIcon;
        case "benefit_added":
        case "benefit_updated":
        case "benefit_used":
          return GiftIcon;
        case "login":
        case "logout":
          return BellIcon;
        case "settings_updated":
          return Cog6ToothIcon;
        default:
          return ClipboardDocumentListIcon;
      }
    };

    const getActivityColor = (type: string) => {
      switch (type) {
        case "employee_added":
        case "employee_updated":
          return "bg-gradient-to-r from-blue-500 to-blue-600";
        case "benefit_added":
        case "benefit_updated":
        case "benefit_used":
          return "bg-gradient-to-r from-green-500 to-green-600";
        case "login":
        case "logout":
          return "bg-gradient-to-r from-purple-500 to-purple-600";
        case "settings_updated":
          return "bg-gradient-to-r from-orange-500 to-orange-600";
        default:
          return "bg-gradient-to-r from-gray-500 to-gray-600";
      }
    };

    const formatTimeAgo = (timestamp: string) => {
      const now = new Date();
      const activityTime = new Date(timestamp);
      const diffMs = now.getTime() - activityTime.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMins < 1) return "Vừa xong";
      if (diffMins < 60) return `${diffMins} phút trước`;
      if (diffHours < 24) return `${diffHours} giờ trước`;
      return `${diffDays} ngày trước`;
    };

    return getRecentActivities(5).map((activity) => ({
      title: activity.title,
      description: activity.description,
      time: formatTimeAgo(activity.timestamp),
      icon: getActivityIcon(activity.type),
      color: getActivityColor(activity.type),
    }));
  }, [getRecentActivities]);

  useEffect(() => {
    if (getRecentActivities().length === 0 && user) {
      addActivity({
        type: "login",
        title: "Đăng nhập hệ thống",
        description: `${user.fullName} đã đăng nhập vào hệ thống`,
        userId: user.id,
        userName: user.fullName,
      });
    }
  }, [user, getRecentActivities, addActivity]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 shadow-2xl">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20"></div>
        <div className="relative max-w-7xl mx-auto px-6 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
              Dashboard Quản lý Phúc lợi
            </h1>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
              Tổng quan toàn diện về tình hình phúc lợi nhân viên và hoạt động
              công ty
            </p>
            <div className="mt-8 flex justify-center space-x-4">
              <div className="bg-white bg-opacity-20 backdrop-blur-sm px-6 py-3 rounded-full border border-white border-opacity-20">
                <span className="text-white font-semibold">
                  Cập nhật: {new Date().toLocaleDateString("vi-VN")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white bg-opacity-10 rounded-full"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white bg-opacity-5 rounded-full"></div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 -mt-8 relative z-10">
        {}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl border-0 p-8 transition-all duration-300 hover:-translate-y-2 bg-gradient-to-br from-blue-50 to-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Tổng nhân viên
                </p>
                <p className="text-4xl font-bold text-gray-900 mb-1">
                  {stats.totalEmployees}
                </p>
                <p className="text-sm text-green-600 font-medium flex items-center">
                  <span className="inline-block w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                  {stats.activeEmployees} đang hoạt động
                </p>
              </div>
              <div className="p-4 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110">
                <UsersIcon className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>

          <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl border-0 p-8 transition-all duration-300 hover:-translate-y-2 bg-gradient-to-br from-green-50 to-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Gói phúc lợi
                </p>
                <p className="text-4xl font-bold text-gray-900 mb-1">
                  {stats.totalBenefitPackages}
                </p>
                <p className="text-sm text-blue-600 font-medium flex items-center">
                  <span className="inline-block w-2 h-2 bg-blue-500 rounded-full mr-2 animate-pulse"></span>
                  {stats.activeBenefitPackages} đang áp dụng
                </p>
              </div>
              <div className="p-4 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110">
                <GiftIcon className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>

          <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl border-0 p-8 transition-all duration-300 hover:-translate-y-2 bg-gradient-to-br from-yellow-50 to-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Chờ duyệt
                </p>
                <p className="text-4xl font-bold text-gray-900 mb-1">
                  {stats.pendingRequests}
                </p>
                <p className="text-sm text-orange-600 font-medium flex items-center">
                  <ClockIcon className="h-4 w-4 mr-2" />
                  Yêu cầu mới
                </p>
              </div>
              <div className="p-4 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110">
                <BellIcon className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>

          <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl border-0 p-8 transition-all duration-300 hover:-translate-y-2 bg-gradient-to-br from-purple-50 to-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Chi phí tháng
                </p>
                <p className="text-3xl font-bold text-gray-900 mb-1">
                  {Math.round(stats.totalCost / 1000000)}M
                </p>
                <p className="text-sm text-purple-600 font-medium flex items-center">
                  <ArrowTrendingUpIcon className="h-4 w-4 mr-2" />
                  VNĐ / tháng
                </p>
              </div>
              <div className="p-4 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110">
                <CurrencyDollarIcon className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>
        </div>

        {}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-xl border-0 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Hoạt động gần đây
              </h2>
              <p className="text-gray-600">
                Theo dõi các thay đổi và cập nhật mới nhất
              </p>
            </div>
            <div className="p-8">
              {recentActivities.length === 0 ? (
                <div className="text-center py-12">
                  <div className="mx-auto w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mb-4">
                    <ClipboardDocumentListIcon className="h-12 w-12 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Chưa có hoạt động nào
                  </h3>
                  <p className="text-gray-500">
                    Các hoạt động mới sẽ hiển thị tại đây
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {recentActivities.map((activity, index) => (
                    <div
                      key={index}
                      className="group flex items-start space-x-4 p-4 rounded-xl hover:bg-gray-50 transition-all duration-200"
                    >
                      <div
                        className={`p-3 rounded-xl shadow-lg ${activity.color} group-hover:scale-110 transition-transform duration-200`}
                      >
                        <activity.icon className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-lg font-semibold text-gray-900 mb-1">
                          {activity.title}
                        </p>
                        <p className="text-gray-600 leading-relaxed">
                          {activity.description}
                        </p>
                        <div className="flex items-center mt-2">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {activity.time}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-8 text-center">
                <button className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-1">
                  Xem tất cả hoạt động
                  <ChevronRightIcon className="ml-2 h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          {}
          <div className="bg-white rounded-2xl shadow-xl border-0 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-50 to-pink-50 px-6 py-6 border-b border-gray-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Thao tác nhanh
              </h2>
              <p className="text-gray-600">Các chức năng thường dùng</p>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <button
                  onClick={() => openModal("employee")}
                  className="group w-full flex items-center justify-between p-5 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-1"
                >
                  <div className="flex items-center space-x-4">
                    <UserPlusIcon className="h-7 w-7" />
                    <span className="font-semibold text-lg">
                      Thêm nhân viên
                    </span>
                  </div>
                  <ChevronRightIcon className="h-6 w-6 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => openModal("benefit")}
                  className="group w-full flex items-center justify-between p-5 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-1"
                >
                  <div className="flex items-center space-x-4">
                    <GiftIcon className="h-7 w-7" />
                    <span className="font-semibold text-lg">Gói phúc lợi</span>
                  </div>
                  <ChevronRightIcon className="h-6 w-6 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => navigate("/reports")}
                  className="group w-full flex items-center justify-between p-5 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-1"
                >
                  <div className="flex items-center space-x-4">
                    <DocumentTextIcon className="h-7 w-7" />
                    <span className="font-semibold text-lg">Báo cáo</span>
                  </div>
                  <ChevronRightIcon className="h-6 w-6 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => navigate("/settings")}
                  className="group w-full flex items-center justify-between p-5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-1"
                >
                  <div className="flex items-center space-x-4">
                    <Cog6ToothIcon className="h-7 w-7" />
                    <span className="font-semibold text-lg">Cài đặt</span>
                  </div>
                  <ChevronRightIcon className="h-6 w-6 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              {}
              <div className="mt-8 p-6 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-100">
                <div className="flex items-start space-x-4">
                  <div className="p-2 bg-indigo-100 rounded-lg">
                    <span className="text-2xl">💡</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 mb-2">
                      Mẹo hữu ích
                    </p>
                    <p className="text-sm text-gray-600 mb-3">
                      Sử dụng phím tắt Ctrl+K để tìm kiếm nhanh trong hệ thống
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <span className="inline-flex items-center px-2 py-1 bg-white rounded-md text-xs font-mono text-gray-700 border">
                        Ctrl + K
                      </span>
                      <span className="text-xs text-gray-500">Tìm kiếm</span>
                    </div>
                  </div>
                </div>
              </div>

              {}
              <div className="mt-6 p-4 bg-green-50 rounded-xl border border-green-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-green-800">
                      Hệ thống hoạt động bình thường
                    </span>
                  </div>
                  <span className="text-xs text-green-600">99.9% uptime</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {}
        <div className="h-12"></div>
      </div>

      {}
      <QuickAddEmployeeModal
        isOpen={modals.employee}
        onClose={() => closeModal("employee")}
      />

      <QuickAddBenefitModal
        isOpen={modals.benefit}
        onClose={() => closeModal("benefit")}
      />

      <QuickAddUsageModal
        isOpen={modals.usage}
        onClose={() => closeModal("usage")}
      />
    </div>
  );
}

import { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useAdminNotification } from "../../hooks/useAdminNotification";
import GlobalSearchBar from "../GlobalSearchBar";
import {
  HomeIcon,
  UsersIcon,
  GiftIcon,
  ClipboardDocumentListIcon,
  ChartBarIcon,
  MagnifyingGlassIcon,
  Bars3Icon,
  XMarkIcon,
  BellIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
  CheckCircleIcon,
  ClockIcon,
  Cog6ToothIcon,
} from "@heroicons/react/24/outline";

const navigation = [
  { name: "Dashboard", href: "/", icon: HomeIcon },
  { name: "Quản lý nhân viên", href: "/employees", icon: UsersIcon },
  { name: "Quản lý gói phúc lợi", href: "/benefit-packages", icon: GiftIcon },
  {
    name: "Danh sách sử dụng",
    href: "/benefit-usage",
    icon: ClipboardDocumentListIcon,
  },
  {
    name: "Phê duyệt đăng ký",
    href: "/benefit-requests",
    icon: CheckCircleIcon,
  },
  { name: "Báo cáo & Thống kê", href: "/reports", icon: ChartBarIcon },
  { name: "Tìm kiếm", href: "/search", icon: MagnifyingGlassIcon },
  { name: "Cài đặt", href: "/settings", icon: Cog6ToothIcon },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const {
    notifications: adminNotifications,
    unreadCount,
    markAsRead,
    clearNotification,
  } = useAdminNotification();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div
        className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? "" : "hidden"}`}
      >
        <div
          className="fixed inset-0 bg-black bg-opacity-50"
          onClick={() => setSidebarOpen(false)}
        />
        <div className="fixed left-0 top-0 h-full w-64 bg-white shadow-2xl">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <GiftIcon className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Benefits Pro
                </h2>
                <p className="text-xs text-gray-500">Quản lý phúc lợi</p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>
          <nav className="px-4 py-6 space-y-2">
            {navigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                      : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                  }`
                }
              >
                <item.icon className="mr-3 h-6 w-6 flex-shrink-0" />
                {item.name}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      <div className="hidden lg:fixed lg:left-0 lg:top-0 lg:h-full lg:w-72 lg:bg-white lg:shadow-xl lg:flex lg:flex-col">
        <div className="flex items-center space-x-4 p-8 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
            <GiftIcon className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Benefits Pro</h1>
            <p className="text-sm text-gray-600">Quản lý phúc lợi nhân viên</p>
          </div>
        </div>

        <nav className="flex-1 px-6 py-8 space-y-3">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) =>
                `group flex items-center px-4 py-4 text-base font-medium rounded-xl transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg transform scale-105"
                    : "text-gray-700 hover:bg-blue-50 hover:text-blue-600 hover:transform hover:scale-105"
                }`
              }
            >
              <item.icon className="mr-4 h-6 w-6 flex-shrink-0" />
              {item.name}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="lg:ml-72">
        <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Bars3Icon className="h-6 w-6" />
                </button>
                <div className="hidden lg:block">
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Hệ thống Quản lý Phúc lợi
                  </h1>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="hidden md:flex items-center space-x-3">
                  <GlobalSearchBar />
                </div>

                <div className="relative">
                  <button
                    onClick={() => setNotificationsOpen(!notificationsOpen)}
                    className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <BellIcon className="h-6 w-6" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs text-white flex items-center justify-center font-semibold">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {notificationsOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setNotificationsOpen(false)}
                      ></div>
                      <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-xl shadow-2xl border border-gray-100 z-20">
                        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                          <h3 className="text-lg font-semibold text-gray-900">
                            Thông báo ({unreadCount} chưa đọc)
                          </h3>
                          {adminNotifications.length > 0 && (
                            <button
                              onClick={() => {
                                adminNotifications.forEach((n) => {
                                  if (!n.isRead) markAsRead(n.id);
                                });
                              }}
                              className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                            >
                              Đánh dấu tất cả đã đọc
                            </button>
                          )}
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                          {adminNotifications.length === 0 ? (
                            <div className="p-6 text-center">
                              <BellIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                              <p className="text-gray-500">
                                Không có thông báo mới
                              </p>
                            </div>
                          ) : (
                            adminNotifications.map((notification) => {
                              const getNotificationIcon = () => {
                                switch (notification.type) {
                                  case "benefit_request":
                                    return ClockIcon;
                                  case "approval":
                                    return CheckCircleIcon;
                                  case "employee_update":
                                    return UsersIcon;
                                  default:
                                    return BellIcon;
                                }
                              };
                              const Icon = getNotificationIcon();
                              const iconColorClass =
                                notification.type === "benefit_request"
                                  ? "bg-yellow-100 text-yellow-600"
                                  : notification.type === "approval"
                                    ? "bg-green-100 text-green-600"
                                    : "bg-blue-100 text-blue-600";

                              return (
                                <div
                                  key={notification.id}
                                  className={`p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer ${!notification.isRead ? "bg-blue-50" : ""}`}
                                  onClick={() => {
                                    markAsRead(notification.id);
                                    if (notification.relatedUrl) {
                                      navigate(notification.relatedUrl);
                                      setNotificationsOpen(false);
                                    }
                                  }}
                                >
                                  <div className="flex items-start space-x-3">
                                    <div
                                      className={`w-10 h-10 ${iconColorClass} rounded-full flex items-center justify-center flex-shrink-0`}
                                    >
                                      <Icon className="h-5 w-5" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-start justify-between">
                                        <p className="text-sm font-semibold text-gray-900">
                                          {notification.title}
                                        </p>
                                        {!notification.isRead && (
                                          <span className="ml-2 w-2 h-2 bg-blue-600 rounded-full flex-shrink-0"></span>
                                        )}
                                      </div>
                                      <p className="text-sm text-gray-600 mt-1">
                                        {notification.message}
                                      </p>
                                      <div className="flex items-center justify-between mt-2">
                                        <p className="text-xs text-gray-400">
                                          {new Date(
                                            notification.createdAt,
                                          ).toLocaleString("vi-VN")}
                                        </p>
                                        <div className="flex items-center gap-2">
                                          {notification.relatedUrl && (
                                            <span className="text-xs text-blue-600 font-medium">
                                              Click để xem
                                            </span>
                                          )}
                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              clearNotification(
                                                notification.id,
                                              );
                                            }}
                                            className="text-xs text-red-600 hover:text-red-800"
                                          >
                                            Xóa
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="flex items-center space-x-3 pl-3 border-l border-gray-300">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <UserCircleIcon className="h-5 w-5 text-white" />
                  </div>
                  <div className="hidden lg:block">
                    <p className="text-sm font-medium text-gray-900">
                      {user?.fullName || "User"}
                    </p>
                    <p className="text-xs text-gray-500">
                      {user?.role || "Trực tuyến"}
                    </p>
                  </div>
                  <button
                    onClick={logout}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                    title="Đăng xuất"
                  >
                    <ArrowRightOnRectangleIcon className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <main className="min-h-screen">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

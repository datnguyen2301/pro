import { Link, useLocation, Outlet, useNavigate } from "react-router-dom";
import {
  HomeIcon,
  UserIcon,
  BriefcaseIcon,
  PlusCircleIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  BellIcon,
} from "@heroicons/react/24/outline";
import { useAuth } from "../../hooks/useAuth";
import { useState, useEffect } from "react";
import { useEmployeeNotification } from "../../hooks/useEmployeeNotification";

const navigation = [
  { name: "Dashboard", href: "/employee", icon: HomeIcon },
  { name: "Hồ sơ của tôi", href: "/employee/profile", icon: UserIcon },
  {
    name: "Phúc lợi của tôi",
    href: "/employee/my-benefits",
    icon: BriefcaseIcon,
  },
  {
    name: "Đăng ký phúc lợi",
    href: "/employee/register-benefit",
    icon: PlusCircleIcon,
  },
  { name: "Cài đặt", href: "/employee/settings", icon: Cog6ToothIcon },
];

export default function EmployeeLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { unreadCount, notifications, markAsRead, markAllAsRead } =
    useEmployeeNotification();
  const [showNotifications, setShowNotifications] = useState(false);
  const [profileData, setProfileData] = useState({
    fullName: user?.fullName || "",
    email: user?.email || "",
    avatar: "",
  });

  useEffect(() => {
    const storedProfile = localStorage.getItem(
      `employee_profile_${user?.id}`,
    );
    if (storedProfile) {
      const profile = JSON.parse(storedProfile);
      setProfileData({
        fullName: profile.fullName || user?.fullName || "",
        email: profile.email || user?.email || "",
        avatar: profile.avatar || "",
      });
    }
  }, [user, location]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Sidebar - giống Admin Layout */}
      <div className="hidden lg:fixed lg:left-0 lg:top-0 lg:h-full lg:w-72 lg:bg-white lg:shadow-xl lg:flex lg:flex-col">
        {/* Logo Header - giống Admin */}
        <div className="flex items-center space-x-4 p-8 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
            <UserIcon className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Benefits Pro</h1>
            <p className="text-sm text-gray-600">Employee Portal</p>
          </div>
        </div>

        {/* Navigation - giống Admin */}
        <nav className="flex-1 px-6 py-8 space-y-3">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`group flex items-center px-4 py-4 text-base font-medium rounded-xl transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg transform scale-105"
                    : "text-gray-700 hover:bg-blue-50 hover:text-blue-600 hover:transform hover:scale-105"
                }`}
              >
                <item.icon className="mr-4 h-6 w-6 flex-shrink-0" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="lg:ml-72">
        {/* Header - giống Admin Layout */}
        <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="hidden lg:block">
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {navigation.find((item) => item.href === location.pathname)
                      ?.name || "Employee Portal"}
                  </h1>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                {/* Notification Button */}
                <div className="relative">
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <BellIcon className="h-6 w-6" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs text-white flex items-center justify-center font-semibold">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {showNotifications && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setShowNotifications(false)}
                      ></div>
                      <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-xl shadow-2xl border border-gray-100 z-20">
                        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                          <h3 className="text-lg font-semibold text-gray-900">
                            Thông báo ({unreadCount} chưa đọc)
                          </h3>
                          {notifications.length > 0 && (
                            <button
                              onClick={markAllAsRead}
                              className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                            >
                              Đánh dấu tất cả đã đọc
                            </button>
                          )}
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                          {notifications.length === 0 ? (
                            <div className="p-6 text-center">
                              <BellIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                              <p className="text-gray-500">
                                Không có thông báo mới
                              </p>
                            </div>
                          ) : (
                            notifications.map((notification) => (
                              <div
                                key={notification.id}
                                onClick={() => {
                                  markAsRead(notification.id);
                                  if (notification.actionUrl) {
                                    navigate(notification.actionUrl);
                                    setShowNotifications(false);
                                  }
                                }}
                                className={`p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer ${!notification.read ? "bg-blue-50" : ""}`}
                              >
                                <div className="flex items-start space-x-3">
                                  <div
                                    className={`w-2 h-2 mt-2 rounded-full flex-shrink-0 ${
                                      !notification.read
                                        ? "bg-blue-600"
                                        : "bg-gray-300"
                                    }`}
                                  ></div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between">
                                      <p className="text-sm font-semibold text-gray-900">
                                        {notification.title}
                                      </p>
                                      {!notification.read && (
                                        <span className="ml-2 w-2 h-2 bg-blue-600 rounded-full flex-shrink-0"></span>
                                      )}
                                    </div>
                                    <p className="text-sm text-gray-600 mt-1">
                                      {notification.message}
                                    </p>
                                    <div className="flex items-center justify-between mt-2">
                                      <p className="text-xs text-gray-400">
                                        {new Date(
                                          notification.timestamp,
                                        ).toLocaleString("vi-VN")}
                                      </p>
                                      {notification.actionUrl && (
                                        <span className="text-xs text-blue-600 font-medium">
                                          Click để xem
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* User Info - giống Admin */}
                <div className="flex items-center space-x-3 pl-3 border-l border-gray-300">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center overflow-hidden">
                    {profileData.avatar ? (
                      <img
                        src={profileData.avatar}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <UserIcon className="h-5 w-5 text-white" />
                    )}
                  </div>
                  <div className="hidden lg:block">
                    <p className="text-sm font-medium text-gray-900">
                      {profileData.fullName}
                    </p>
                    <p className="text-xs text-gray-500">
                      {user?.department || "Employee"}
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

        {/* Main Content */}
        <main className="min-h-screen">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

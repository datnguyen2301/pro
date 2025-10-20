import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useActivity } from "../hooks/useActivity";
import { useUI } from "../hooks/useUI";
import {
  UserCircleIcon,
  BellIcon,
  ShieldCheckIcon,
  PaintBrushIcon,
  CogIcon,
  KeyIcon,
} from "@heroicons/react/24/outline";

interface TabButtonProps {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  isActive: boolean;
  onClick: (id: string) => void;
  isDarkMode?: boolean;
}

const TabButton: React.FC<TabButtonProps> = ({
  id,
  label,
  icon: Icon,
  isActive,
  onClick,
  isDarkMode,
}) => (
  <button
    onClick={() => onClick(id)}
    className={`flex items-center space-x-3 w-full p-4 rounded-xl transition-all duration-200 ${
      isActive
        ? "bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg"
        : isDarkMode
          ? "text-gray-300 hover:bg-gray-700 hover:text-white"
          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
    }`}
  >
    <Icon className="h-5 w-5" />
    <span className="font-medium">{label}</span>
  </button>
);

export default function Settings() {
  const { user, logout } = useAuth();
  const { addActivity } = useActivity();
  const {
    settings: uiSettings,
    setTheme,
    setLanguage,
    setFontSize,
    setAnimations,
    isDarkMode,
  } = useUI();
  const [activeTab, setActiveTab] = useState("appearance");

  const handleLogout = () => {
    addActivity({
      type: "logout",
      title: "Đăng xuất",
      description: "Người dùng đã đăng xuất khỏi hệ thống",
      userId: user?.id || "current-user",
      userName: user?.fullName || "Người dùng",
    });
    logout();
  };

  const tabs = [
    { id: "profile", label: "Hồ sơ", icon: UserCircleIcon },
    { id: "notifications", label: "Thông báo", icon: BellIcon },
    { id: "appearance", label: "Giao diện", icon: PaintBrushIcon },
    { id: "privacy", label: "Bảo mật", icon: ShieldCheckIcon },
  ];

  return (
    <div
      className={`min-h-screen transition-colors ${isDarkMode ? "bg-gray-900" : "bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-100"}`}
    >
      {}
      <div
        className={`relative overflow-hidden shadow-2xl transition-colors ${isDarkMode ? "bg-gradient-to-r from-gray-800 via-gray-900 to-black" : "bg-gradient-to-r from-slate-600 via-gray-600 to-zinc-700"}`}
      >
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-6 py-16">
          <div className="text-center">
            <div className="mx-auto h-16 w-16 bg-white bg-opacity-20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-6">
              <CogIcon className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
              Cài đặt hệ thống
            </h1>
            <p className="text-xl text-gray-100 max-w-3xl mx-auto leading-relaxed">
              Tùy chỉnh trải nghiệm và quản lý tài khoản của bạn
            </p>
          </div>
        </div>
      </div>

      {}
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {}
          <div
            className={`lg:col-span-1 rounded-2xl shadow-xl p-6 h-fit transition-colors ${isDarkMode ? "bg-gray-800 border border-gray-700" : "bg-white"}`}
          >
            <div className="space-y-2">
              {tabs.map((tab) => (
                <TabButton
                  key={tab.id}
                  id={tab.id}
                  label={tab.label}
                  icon={tab.icon}
                  isActive={activeTab === tab.id}
                  onClick={setActiveTab}
                  isDarkMode={isDarkMode}
                />
              ))}

              <div
                className={`pt-6 mt-6 border-t transition-colors ${isDarkMode ? "border-gray-600" : "border-gray-200"}`}
              >
                <button
                  onClick={handleLogout}
                  className={`flex items-center space-x-3 w-full p-4 rounded-xl transition-all duration-200 ${
                    isDarkMode
                      ? "text-red-400 hover:bg-red-900/20"
                      : "text-red-600 hover:bg-red-50"
                  }`}
                >
                  <KeyIcon className="h-5 w-5" />
                  <span className="font-medium">Đăng xuất</span>
                </button>
              </div>
            </div>
          </div>

          {}
          <div className="lg:col-span-3 space-y-8">
            {}
            {activeTab === "appearance" && (
              <div
                className={`rounded-2xl shadow-xl border-0 p-8 transition-colors ${isDarkMode ? "bg-gray-800 border border-gray-700" : "bg-white"}`}
              >
                <div className="flex items-center space-x-4 mb-8">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center">
                    <PaintBrushIcon className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <h2
                      className={`text-2xl font-bold transition-colors ${isDarkMode ? "text-white" : "text-gray-900"}`}
                    >
                      Giao diện
                    </h2>
                    <p
                      className={`transition-colors ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}
                    >
                      Tùy chỉnh giao diện và ngôn ngữ hiển thị
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <label
                      className={`block text-sm font-medium mb-4 transition-colors ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}
                    >
                      Chủ đề giao diện
                    </label>
                    <div className="space-y-3">
                      {(["light", "dark", "auto"] as const).map(
                        (themeOption) => (
                          <label
                            key={themeOption}
                            className={`flex items-center p-3 border rounded-xl cursor-pointer transition-colors ${
                              isDarkMode
                                ? "border-gray-600 hover:bg-gray-700"
                                : "border-gray-200 hover:bg-gray-50"
                            } ${uiSettings.theme === themeOption ? (isDarkMode ? "bg-gray-700 border-purple-500" : "bg-purple-50 border-purple-500") : ""}`}
                          >
                            <input
                              type="radio"
                              name="theme"
                              value={themeOption}
                              checked={uiSettings.theme === themeOption}
                              onChange={(e) => {
                                const newTheme = e.target.value as
                                  | "light"
                                  | "dark"
                                  | "auto";
                                setTheme(newTheme);
                                addActivity({
                                  type: "settings_updated",
                                  title: "Thay đổi chủ đề",
                                  description: `Đã thay đổi chủ đề thành ${newTheme === "light" ? "Sáng" : newTheme === "dark" ? "Tối" : "Tự động"}`,
                                  userId: "current-user",
                                  userName: "Người dùng",
                                });
                              }}
                              className="mr-3 text-purple-600 focus:ring-purple-500"
                            />
                            <div className="flex items-center space-x-3">
                              <div
                                className={`w-6 h-6 rounded-full ${themeOption === "light" ? "bg-yellow-400" : themeOption === "dark" ? "bg-gray-800" : "bg-gradient-to-r from-yellow-400 to-gray-800"}`}
                              ></div>
                              <span
                                className={`font-medium transition-colors ${isDarkMode ? "text-white" : "text-gray-900"}`}
                              >
                                {themeOption === "light"
                                  ? "Sáng"
                                  : themeOption === "dark"
                                    ? "Tối"
                                    : "Tự động"}
                              </span>
                            </div>
                          </label>
                        ),
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      className={`block text-sm font-medium mb-4 transition-colors ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}
                    >
                      Ngôn ngữ
                    </label>
                    <div className="space-y-3">
                      {[
                        { value: "vi", label: "Tiếng Việt", flag: "🇻🇳" },
                        { value: "en", label: "English", flag: "🇺🇸" },
                        { value: "ja", label: "日本語", flag: "🇯🇵" },
                      ].map((lang) => (
                        <label
                          key={lang.value}
                          className={`flex items-center p-3 border rounded-xl cursor-pointer transition-colors ${
                            isDarkMode
                              ? "border-gray-600 hover:bg-gray-700"
                              : "border-gray-200 hover:bg-gray-50"
                          } ${uiSettings.language === lang.value ? (isDarkMode ? "bg-gray-700 border-purple-500" : "bg-purple-50 border-purple-500") : ""}`}
                        >
                          <input
                            type="radio"
                            name="language"
                            value={lang.value}
                            checked={uiSettings.language === lang.value}
                            onChange={(e) => {
                              const newLanguage = e.target.value as
                                | "vi"
                                | "en"
                                | "ja";
                              setLanguage(newLanguage);
                              addActivity({
                                type: "settings_updated",
                                title: "Thay đổi ngôn ngữ",
                                description: `Đã thay đổi ngôn ngữ thành ${lang.label}`,
                                userId: "current-user",
                                userName: "Người dùng",
                              });
                            }}
                            className="mr-3 text-purple-600 focus:ring-purple-500"
                          />
                          <div className="flex items-center space-x-3">
                            <span className="text-xl">{lang.flag}</span>
                            <span
                              className={`font-medium transition-colors ${isDarkMode ? "text-white" : "text-gray-900"}`}
                            >
                              {lang.label}
                            </span>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
                  <div>
                    <label
                      className={`block text-sm font-medium mb-4 transition-colors ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}
                    >
                      Cỡ chữ
                    </label>
                    <div className="space-y-3">
                      {[
                        { value: "small", label: "Nhỏ" },
                        { value: "medium", label: "Trung bình" },
                        { value: "large", label: "Lớn" },
                      ].map((size) => (
                        <label
                          key={size.value}
                          className={`flex items-center p-3 border rounded-xl cursor-pointer transition-colors ${
                            isDarkMode
                              ? "border-gray-600 hover:bg-gray-700"
                              : "border-gray-200 hover:bg-gray-50"
                          } ${uiSettings.fontSize === size.value ? (isDarkMode ? "bg-gray-700 border-purple-500" : "bg-purple-50 border-purple-500") : ""}`}
                        >
                          <input
                            type="radio"
                            name="fontSize"
                            value={size.value}
                            checked={uiSettings.fontSize === size.value}
                            onChange={(e) => {
                              const newSize = e.target.value as
                                | "small"
                                | "medium"
                                | "large";
                              setFontSize(newSize);
                              addActivity({
                                type: "settings_updated",
                                title: "Thay đổi cỡ chữ",
                                description: `Đã thay đổi cỡ chữ thành ${size.label}`,
                                userId: "current-user",
                                userName: "Người dùng",
                              });
                            }}
                            className="mr-3 text-purple-600 focus:ring-purple-500"
                          />
                          <span
                            className={`font-medium transition-colors ${isDarkMode ? "text-white" : "text-gray-900"}`}
                            style={{
                              fontSize:
                                size.value === "small"
                                  ? "14px"
                                  : size.value === "large"
                                    ? "18px"
                                    : "16px",
                            }}
                          >
                            {size.label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      className={`block text-sm font-medium mb-4 transition-colors ${isDarkMode ? "text-gray-300" : "text-gray-700"}`}
                    >
                      Hiệu ứng giao diện
                    </label>
                    <div
                      className={`p-4 border rounded-xl transition-colors ${isDarkMode ? "border-gray-600 bg-gray-700" : "border-gray-200 bg-gray-50"}`}
                    >
                      <label className="flex items-center justify-between cursor-pointer">
                        <div>
                          <span
                            className={`font-medium transition-colors ${isDarkMode ? "text-white" : "text-gray-900"}`}
                          >
                            Hiệu ứng chuyển động
                          </span>
                          <p
                            className={`text-sm transition-colors ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}
                          >
                            Bật/tắt hiệu ứng chuyển động
                          </p>
                        </div>
                        <div className="relative">
                          <input
                            type="checkbox"
                            checked={uiSettings.animations}
                            onChange={(e) => {
                              setAnimations(e.target.checked);
                              addActivity({
                                type: "settings_updated",
                                title: "Thay đổi hiệu ứng",
                                description: `Đã ${e.target.checked ? "bật" : "tắt"} hiệu ứng chuyển động`,
                                userId: "current-user",
                                userName: "Người dùng",
                              });
                            }}
                            className="sr-only"
                          />
                          <div
                            className={`w-11 h-6 rounded-full transition-colors ${uiSettings.animations ? "bg-gradient-to-r from-purple-500 to-pink-600" : isDarkMode ? "bg-gray-600" : "bg-gray-300"}`}
                          >
                            <div
                              className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform m-1 ${uiSettings.animations ? "translate-x-5" : "translate-x-0"}`}
                            ></div>
                          </div>
                        </div>
                      </label>
                    </div>

                    {}
                    <div
                      className={`mt-4 p-4 border rounded-xl transition-colors ${isDarkMode ? "border-gray-600 bg-gray-700" : "border-gray-200 bg-gray-50"}`}
                    >
                      <h3
                        className={`font-medium mb-2 transition-colors ${isDarkMode ? "text-white" : "text-gray-900"}`}
                      >
                        Preview
                      </h3>
                      <p
                        className={`text-sm transition-colors ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}
                      >
                        Theme:{" "}
                        <span className="font-medium">
                          {uiSettings.theme === "light"
                            ? "Sáng"
                            : uiSettings.theme === "dark"
                              ? "Tối"
                              : "Tự động"}
                        </span>
                      </p>
                      <p
                        className={`text-sm transition-colors ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}
                      >
                        Language:{" "}
                        <span className="font-medium">
                          {uiSettings.language === "vi"
                            ? "Tiếng Việt"
                            : uiSettings.language === "en"
                              ? "English"
                              : "日本語"}
                        </span>
                      </p>
                      <p
                        className={`text-sm transition-colors ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}
                      >
                        Font Size:{" "}
                        <span className="font-medium">
                          {uiSettings.fontSize === "small"
                            ? "Nhỏ"
                            : uiSettings.fontSize === "large"
                              ? "Lớn"
                              : "Trung bình"}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {}
            {activeTab === "profile" && (
              <div
                className={`rounded-2xl shadow-xl border-0 p-8 transition-colors ${isDarkMode ? "bg-gray-800 border border-gray-700" : "bg-white"}`}
              >
                <div className="flex items-center space-x-4 mb-8">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                    <UserCircleIcon className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <h2
                      className={`text-2xl font-bold transition-colors ${isDarkMode ? "text-white" : "text-gray-900"}`}
                    >
                      Hồ sơ cá nhân
                    </h2>
                    <p
                      className={`transition-colors ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}
                    >
                      Cập nhật thông tin cá nhân
                    </p>
                  </div>
                </div>

                <div className="text-center py-12">
                  <p
                    className={`text-lg ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}
                  >
                    Tính năng hồ sơ cá nhân đang được phát triển...
                  </p>
                </div>
              </div>
            )}

            {}
            {activeTab === "notifications" && (
              <div
                className={`rounded-2xl shadow-xl border-0 p-8 transition-colors ${isDarkMode ? "bg-gray-800 border border-gray-700" : "bg-white"}`}
              >
                <div className="flex items-center space-x-4 mb-8">
                  <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-2xl flex items-center justify-center">
                    <BellIcon className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <h2
                      className={`text-2xl font-bold transition-colors ${isDarkMode ? "text-white" : "text-gray-900"}`}
                    >
                      Thông báo
                    </h2>
                    <p
                      className={`transition-colors ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}
                    >
                      Quản lý cách bạn nhận thông báo
                    </p>
                  </div>
                </div>

                <div className="text-center py-12">
                  <p
                    className={`text-lg ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}
                  >
                    Tính năng thông báo đang được phát triển...
                  </p>
                </div>
              </div>
            )}

            {}
            {activeTab === "privacy" && (
              <div
                className={`rounded-2xl shadow-xl border-0 p-8 transition-colors ${isDarkMode ? "bg-gray-800 border border-gray-700" : "bg-white"}`}
              >
                <div className="flex items-center space-x-4 mb-8">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center">
                    <ShieldCheckIcon className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <h2
                      className={`text-2xl font-bold transition-colors ${isDarkMode ? "text-white" : "text-gray-900"}`}
                    >
                      Quyền riêng tư
                    </h2>
                    <p
                      className={`transition-colors ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}
                    >
                      Kiểm soát quyền riêng tư và chia sẻ dữ liệu
                    </p>
                  </div>
                </div>

                <div className="text-center py-12">
                  <p
                    className={`text-lg ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}
                  >
                    Tính năng bảo mật đang được phát triển...
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

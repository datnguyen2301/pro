import { useState, useEffect, useMemo } from "react";
import {
  ChartBarIcon,
  DocumentArrowDownIcon,
  CalendarDaysIcon,
  UsersIcon,
  CurrencyDollarIcon,
  ArrowTrendingUpIcon,
  ShareIcon,
  PrinterIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import { useApp } from "../hooks/useApp";
import { benefitProgramService, type BenefitRegistration } from "../utils/benefitProgramService";
import type { BenefitPackage } from "../types";

export default function Reports() {
  const { employees } = useApp();
  const [selectedPeriod, setSelectedPeriod] = useState("month");
  const [selectedReport, setSelectedReport] = useState("overview");
  const [allRegistrations, setAllRegistrations] = useState<BenefitRegistration[]>([]);
  const [allPrograms, setAllPrograms] = useState<BenefitPackage[]>([]);

  useEffect(() => {
    const loadData = () => {
      const registrations = benefitProgramService.getAllRegistrations();
      const programs = benefitProgramService.getAllPrograms();
      setAllRegistrations(registrations);
      setAllPrograms(programs);
    };

    loadData();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "employee_benefit_registrations" || e.key === "benefit_programs_database") {
        loadData();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    const interval = setInterval(loadData, 2000);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const statistics = useMemo(() => {
    const totalEmployees = employees.length;
    const totalPrograms = allPrograms.length;
    const totalRegistrations = allRegistrations.length;
    
    const approvedRegistrations = allRegistrations.filter(reg => reg.status === "approved");
    const totalValue = approvedRegistrations.reduce((sum, reg) => sum + reg.amount, 0);
    
    // Calculate pending, approved, rejected
    const pendingCount = allRegistrations.filter(reg => reg.status === "pending").length;
    const approvedCount = approvedRegistrations.length;
    const rejectedCount = allRegistrations.filter(reg => reg.status === "rejected").length;

    return {
      totalEmployees,
      totalPrograms,
      totalRegistrations,
      totalValue,
      pendingCount,
      approvedCount,
      rejectedCount,
    };
  }, [employees, allPrograms, allRegistrations]);

  const reportTypes = [
    {
      id: "overview",
      name: "Tổng quan",
      icon: ChartBarIcon,
      color: "from-blue-500 to-purple-600",
    },
    {
      id: "employee",
      name: "Nhân viên",
      icon: UsersIcon,
      color: "from-green-500 to-emerald-600",
    },
    {
      id: "benefits",
      name: "Phúc lợi",
      icon: CurrencyDollarIcon,
      color: "from-yellow-500 to-orange-600",
    },
    {
      id: "usage",
      name: "Sử dụng",
      icon: ArrowTrendingUpIcon,
      color: "from-purple-500 to-pink-600",
    },
  ];

  const timeOptions = [
    { value: "week", label: "7 ngày qua" },
    { value: "month", label: "30 ngày qua" },
    { value: "quarter", label: "3 tháng qua" },
    { value: "year", label: "1 năm qua" },
  ];

  const handleExportReport = () => {
    alert("Chức năng xuất báo cáo đang được phát triển");
  };

  const handlePrintReport = () => {
    window.print();
  };

  const handleShareReport = () => {
    alert("Chức năng chia sẻ báo cáo đang được phát triển");
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-100">
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 shadow-2xl">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-6 py-16">
          <div className="text-center">
            <div className="mx-auto h-16 w-16 bg-white bg-opacity-20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-6">
              <ChartBarIcon className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
              Báo cáo & Thống kê
            </h1>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
              Phân tích dữ liệu phúc lợi nhân viên và hiệu quả sử dụng
            </p>
          </div>
        </div>

        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white bg-opacity-10 rounded-full"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white bg-opacity-5 rounded-full"></div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 -mt-8 relative z-10">
        <div className="bg-white rounded-2xl shadow-xl border-0 p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <div className="flex items-center space-x-4">
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {timeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <div className="flex items-center space-x-2">
                <CalendarDaysIcon className="h-5 w-5 text-gray-500" />
                <span className="text-sm text-gray-600">Thời gian báo cáo</span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleExportReport}
                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <DocumentArrowDownIcon className="h-4 w-4" />
                <span className="text-sm">PDF</span>
              </button>
              <button
                onClick={handleExportReport}
                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <DocumentArrowDownIcon className="h-4 w-4" />
                <span className="text-sm">Excel</span>
              </button>
              <button
                onClick={handlePrintReport}
                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl hover:from-gray-600 hover:to-gray-700 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <PrinterIcon className="h-4 w-4" />
                <span className="text-sm">In</span>
              </button>
              <button
                onClick={handleShareReport}
                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <ShareIcon className="h-4 w-4" />
                <span className="text-sm">Chia sẻ</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {reportTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => setSelectedReport(type.id)}
              className={`p-6 rounded-2xl transition-all duration-200 ${
                selectedReport === type.id
                  ? `bg-gradient-to-r ${type.color} text-white shadow-xl`
                  : "bg-white text-gray-700 hover:bg-gray-50 shadow-lg hover:shadow-xl"
              }`}
            >
              <div className="flex flex-col items-center space-y-3">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    selectedReport === type.id
                      ? "bg-white bg-opacity-20"
                      : `bg-gradient-to-r ${type.color}`
                  }`}
                >
                  <type.icon
                    className={`h-6 w-6 ${
                      selectedReport === type.id ? "text-white" : "text-white"
                    }`}
                  />
                </div>
                <span className="font-semibold">{type.name}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-xl border-0 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Tổng nhân viên
                </p>
                <p className="text-3xl font-bold text-gray-900">{statistics.totalEmployees}</p>
                <div className="flex items-center space-x-1 mt-2">
                  {statistics.totalEmployees > 0 ? (
                    <span className="text-sm text-green-600">
                      ✓ Đang hoạt động
                    </span>
                  ) : (
                    <span className="text-sm text-gray-400">
                      Không có dữ liệu
                    </span>
                  )}
                </div>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center">
                <UsersIcon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl border-0 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Gói phúc lợi
                </p>
                <p className="text-3xl font-bold text-gray-900">{statistics.totalPrograms}</p>
                <div className="flex items-center space-x-1 mt-2">
                  {statistics.totalPrograms > 0 ? (
                    <span className="text-sm text-green-600">
                      {allPrograms.filter(p => p.isActive).length} đang hoạt động
                    </span>
                  ) : (
                    <span className="text-sm text-gray-400">
                      Không có dữ liệu
                    </span>
                  )}
                </div>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center">
                <CurrencyDollarIcon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl border-0 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Lượt đăng ký
                </p>
                <p className="text-3xl font-bold text-gray-900">{statistics.totalRegistrations}</p>
                <div className="flex items-center space-x-1 mt-2">
                  {statistics.totalRegistrations > 0 ? (
                    <span className="text-sm text-blue-600">
                      {statistics.approvedCount} đã duyệt, {statistics.pendingCount} chờ duyệt
                    </span>
                  ) : (
                    <span className="text-sm text-gray-400">
                      Không có dữ liệu
                    </span>
                  )}
                </div>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-2xl flex items-center justify-center">
                <ArrowTrendingUpIcon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl border-0 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Tổng giá trị
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {statistics.totalValue > 0 ? formatCurrency(statistics.totalValue) : "0₫"}
                </p>
                <div className="flex items-center space-x-1 mt-2">
                  {statistics.totalValue > 0 ? (
                    <span className="text-sm text-green-600">
                      Đã phê duyệt
                    </span>
                  ) : (
                    <span className="text-sm text-gray-400">
                      Không có dữ liệu
                    </span>
                  )}
                </div>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center">
                <CurrencyDollarIcon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {statistics.totalEmployees === 0 && statistics.totalPrograms === 0 && statistics.totalRegistrations === 0 && (
          <div className="bg-white rounded-2xl shadow-xl border-0 p-12 mb-8">
            <div className="text-center">
              <div className="mx-auto h-24 w-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                <ExclamationTriangleIcon className="h-12 w-12 text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Không có dữ liệu báo cáo
              </h3>
              <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
                Hiện tại chưa có dữ liệu để hiển thị báo cáo. Vui lòng thêm nhân
                viên, gói phúc lợi và hoạt động sử dụng để xem thống kê chi tiết.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
                <div className="p-6 bg-gray-50 rounded-xl">
                  <UsersIcon className="h-8 w-8 text-gray-400 mx-auto mb-3" />
                  <h4 className="font-semibold text-gray-900 mb-2">
                    Thêm nhân viên
                  </h4>
                  <p className="text-sm text-gray-600">
                    Bắt đầu bằng việc thêm nhân viên vào hệ thống
                  </p>
                </div>
                <div className="p-6 bg-gray-50 rounded-xl">
                  <CurrencyDollarIcon className="h-8 w-8 text-gray-400 mx-auto mb-3" />
                  <h4 className="font-semibold text-gray-900 mb-2">
                    Tạo gói phúc lợi
                  </h4>
                  <p className="text-sm text-gray-600">
                    Thiết lập các gói phúc lợi cho nhân viên
                  </p>
                </div>
                <div className="p-6 bg-gray-50 rounded-xl">
                  <ArrowTrendingUpIcon className="h-8 w-8 text-gray-400 mx-auto mb-3" />
                  <h4 className="font-semibold text-gray-900 mb-2">
                    Theo dõi sử dụng
                  </h4>
                  <p className="text-sm text-gray-600">
                    Ghi nhận việc sử dụng phúc lợi của nhân viên
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="h-12"></div>
      </div>
    </div>
  );
}

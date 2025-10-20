import { useState, useMemo } from "react";
import { useApp } from "../hooks/useApp";
import {
  ChartBarIcon,
  UsersIcon,
  GiftIcon,
  CurrencyDollarIcon,
  DocumentArrowDownIcon,
  CalendarIcon,
  ArrowTrendingUpIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";

export default function ReportsManagement() {
  const { employees, benefitPackages, benefitUsages } = useApp();

  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1)
      .toISOString()
      .split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
  });
  const [selectedReport, setSelectedReport] = useState<
    "overview" | "employees" | "benefits" | "costs"
  >("overview");

  const filteredUsages = useMemo(() => {
    return benefitUsages.filter((usage) => {
      const usageDate = new Date(usage.usageDate);
      const start = new Date(dateRange.startDate);
      const end = new Date(dateRange.endDate);
      return usageDate >= start && usageDate <= end;
    });
  }, [benefitUsages, dateRange]);

  const stats = useMemo(() => {
    const totalEmployees = employees.length;
    const activeEmployees = employees.filter(
      (emp) => emp.status === "active",
    ).length;
    const totalBenefitPackages = benefitPackages.length;
    const activeBenefitPackages = benefitPackages.filter(
      (pkg) => pkg.isActive,
    ).length;

    const totalUsages = filteredUsages.length;
    const approvedUsages = filteredUsages.filter(
      (usage) => usage.status === "approved",
    );
    const totalApprovedAmount = approvedUsages.reduce(
      (sum, usage) => sum + usage.amount,
      0,
    );
    const averageUsageAmount =
      approvedUsages.length > 0
        ? totalApprovedAmount / approvedUsages.length
        : 0;

    const usageByStatus = {
      pending: filteredUsages.filter((usage) => usage.status === "pending")
        .length,
      approved: filteredUsages.filter((usage) => usage.status === "approved")
        .length,
      rejected: filteredUsages.filter((usage) => usage.status === "rejected")
        .length,
    };

    const employeeUsage = employees
      .map((employee) => {
        const employeeUsages = approvedUsages.filter(
          (usage) => usage.employeeId === employee.id,
        );
        const totalAmount = employeeUsages.reduce(
          (sum, usage) => sum + usage.amount,
          0,
        );
        return {
          employee,
          usageCount: employeeUsages.length,
          totalAmount,
        };
      })
      .filter((item) => item.usageCount > 0)
      .sort((a, b) => b.totalAmount - a.totalAmount)
      .slice(0, 10);

    const packageUsage = benefitPackages
      .map((pkg) => {
        const pkgUsages = approvedUsages.filter(
          (usage) => usage.benefitPackageId === pkg.id,
        );
        const totalAmount = pkgUsages.reduce(
          (sum, usage) => sum + usage.amount,
          0,
        );
        return {
          package: pkg,
          usageCount: pkgUsages.length,
          totalAmount,
        };
      })
      .filter((item) => item.usageCount > 0)
      .sort((a, b) => b.totalAmount - a.totalAmount)
      .slice(0, 10);

    const monthlyUsage = Array.from({ length: 12 }, (_, index) => {
      const month = index + 1;
      const monthUsages = approvedUsages.filter((usage) => {
        const usageMonth = new Date(usage.usageDate).getMonth() + 1;
        return usageMonth === month;
      });
      const totalAmount = monthUsages.reduce(
        (sum, usage) => sum + usage.amount,
        0,
      );
      return {
        month: new Date(0, index).toLocaleDateString("vi-VN", {
          month: "short",
        }),
        amount: totalAmount,
        count: monthUsages.length,
      };
    });

    return {
      totalEmployees,
      activeEmployees,
      totalBenefitPackages,
      activeBenefitPackages,
      totalUsages,
      totalApprovedAmount,
      averageUsageAmount,
      usageByStatus,
      employeeUsage,
      packageUsage,
      monthlyUsage,
    };
  }, [employees, benefitPackages, filteredUsages]);

  const exportToCSV = (
    data: Record<string, string | number>[],
    filename: string,
  ) => {
    if (data.length === 0) return;

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(","),
      ...data.map((row) =>
        headers.map((header) => `"${row[header] || ""}"`).join(","),
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportOverviewReport = () => {
    const reportData = [
      { "Chỉ số": "Tổng số nhân viên", "Giá trị": stats.totalEmployees },
      { "Chỉ số": "Nhân viên đang làm việc", "Giá trị": stats.activeEmployees },
      { "Chỉ số": "Tổng gói phúc lợi", "Giá trị": stats.totalBenefitPackages },
      {
        "Chỉ số": "Gói phúc lợi đang hoạt động",
        "Giá trị": stats.activeBenefitPackages,
      },
      { "Chỉ số": "Tổng yêu cầu sử dụng", "Giá trị": stats.totalUsages },
      {
        "Chỉ số": "Tổng chi phí đã duyệt",
        "Giá trị": `${stats.totalApprovedAmount.toLocaleString("vi-VN")} VNĐ`,
      },
      {
        "Chỉ số": "Chi phí trung bình mỗi yêu cầu",
        "Giá trị": `${Math.round(stats.averageUsageAmount).toLocaleString("vi-VN")} VNĐ`,
      },
    ];
    exportToCSV(reportData, "bao-cao-tong-quan");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-emerald-100">
      {}
      <div className="relative overflow-hidden bg-gradient-to-r from-emerald-600 via-green-600 to-teal-700 shadow-2xl">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-6 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
              Báo cáo & Thống kê
            </h1>
            <p className="text-xl text-green-100 max-w-3xl mx-auto leading-relaxed">
              Phân tích dữ liệu và thống kê chi tiết về việc sử dụng phúc lợi
            </p>
            <div className="mt-8 flex justify-center space-x-4">
              <div className="bg-white bg-opacity-20 backdrop-blur-sm px-6 py-3 rounded-full border border-white border-opacity-20">
                <span className="text-white font-semibold">
                  Kỳ báo cáo:{" "}
                  {new Date(dateRange.startDate).toLocaleDateString("vi-VN")} -{" "}
                  {new Date(dateRange.endDate).toLocaleDateString("vi-VN")}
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
        <div className="bg-white rounded-2xl shadow-xl border-0 p-6 mb-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <CalendarIcon className="h-6 w-6 text-gray-500" />
              <span className="text-lg font-medium text-gray-900">
                Khoảng thời gian:
              </span>
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) =>
                  setDateRange((prev) => ({
                    ...prev,
                    startDate: e.target.value,
                  }))
                }
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
              <span className="text-gray-500">đến</span>
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) =>
                  setDateRange((prev) => ({ ...prev, endDate: e.target.value }))
                }
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => {
                  setDateRange({
                    startDate: new Date(
                      new Date().getFullYear(),
                      new Date().getMonth(),
                      1,
                    )
                      .toISOString()
                      .split("T")[0],
                    endDate: new Date().toISOString().split("T")[0],
                  });
                }}
                className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Tháng này
              </button>
              <button
                onClick={() => {
                  setDateRange({
                    startDate: new Date(new Date().getFullYear(), 0, 1)
                      .toISOString()
                      .split("T")[0],
                    endDate: new Date().toISOString().split("T")[0],
                  });
                }}
                className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Năm này
              </button>
            </div>
          </div>
        </div>

        {}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl border-0 p-8 transition-all duration-300 hover:-translate-y-2 bg-gradient-to-br from-blue-50 to-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Tổng yêu cầu
                </p>
                <p className="text-4xl font-bold text-gray-900 mb-1">
                  {stats.totalUsages}
                </p>
                <p className="text-sm text-blue-600 font-medium flex items-center">
                  <ArrowTrendingUpIcon className="h-4 w-4 mr-1" />
                  Trong kỳ báo cáo
                </p>
              </div>
              <div className="p-4 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg">
                <ChartBarIcon className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>

          <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl border-0 p-8 transition-all duration-300 hover:-translate-y-2 bg-gradient-to-br from-green-50 to-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Tổng chi phí
                </p>
                <p className="text-3xl font-bold text-gray-900 mb-1">
                  {Math.round(stats.totalApprovedAmount / 1000000)}M
                </p>
                <p className="text-sm text-green-600 font-medium flex items-center">
                  <CurrencyDollarIcon className="h-4 w-4 mr-1" />
                  VNĐ đã duyệt
                </p>
              </div>
              <div className="p-4 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl shadow-lg">
                <CurrencyDollarIcon className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>

          <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl border-0 p-8 transition-all duration-300 hover:-translate-y-2 bg-gradient-to-br from-orange-50 to-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  TB mỗi yêu cầu
                </p>
                <p className="text-2xl font-bold text-gray-900 mb-1">
                  {Math.round(stats.averageUsageAmount / 1000)}K
                </p>
                <p className="text-sm text-orange-600 font-medium flex items-center">
                  <ArrowPathIcon className="h-4 w-4 mr-1" />
                  VNĐ / yêu cầu
                </p>
              </div>
              <div className="p-4 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl shadow-lg">
                <ArrowTrendingUpIcon className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>

          <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl border-0 p-8 transition-all duration-300 hover:-translate-y-2 bg-gradient-to-br from-purple-50 to-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Tỷ lệ duyệt
                </p>
                <p className="text-3xl font-bold text-gray-900 mb-1">
                  {stats.totalUsages > 0
                    ? Math.round(
                        (stats.usageByStatus.approved / stats.totalUsages) *
                          100,
                      )
                    : 0}
                  %
                </p>
                <p className="text-sm text-purple-600 font-medium flex items-center">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  Đã được duyệt
                </p>
              </div>
              <div className="p-4 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-lg">
                <ChartBarIcon className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>
        </div>

        {}
        <div className="bg-white rounded-2xl shadow-xl border-0 mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-8">
              {[
                { key: "overview", name: "Tổng quan", icon: ChartBarIcon },
                { key: "employees", name: "Theo nhân viên", icon: UsersIcon },
                { key: "benefits", name: "Theo gói phúc lợi", icon: GiftIcon },
                {
                  key: "costs",
                  name: "Phân tích chi phí",
                  icon: CurrencyDollarIcon,
                },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() =>
                    setSelectedReport(
                      tab.key as
                        | "overview"
                        | "employees"
                        | "benefits"
                        | "costs",
                    )
                  }
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    selectedReport === tab.key
                      ? "border-green-500 text-green-600"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  <tab.icon className="h-5 w-5" />
                  <span>{tab.name}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="p-8">
            {selectedReport === "overview" && (
              <div className="space-y-8">
                <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-bold text-gray-900">
                    Báo cáo tổng quan
                  </h3>
                  <button
                    onClick={exportOverviewReport}
                    className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    <DocumentArrowDownIcon className="h-5 w-5" />
                    <span>Xuất báo cáo</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {}
                  <div className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-xl p-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">
                      Phân bổ trạng thái yêu cầu
                    </h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
                          <span className="text-gray-700">Chờ duyệt</span>
                        </div>
                        <span className="font-bold text-gray-900">
                          {stats.usageByStatus.pending}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                          <span className="text-gray-700">Đã duyệt</span>
                        </div>
                        <span className="font-bold text-gray-900">
                          {stats.usageByStatus.approved}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                          <span className="text-gray-700">Từ chối</span>
                        </div>
                        <span className="font-bold text-gray-900">
                          {stats.usageByStatus.rejected}
                        </span>
                      </div>
                    </div>
                  </div>

                  {}
                  <div className="bg-gradient-to-br from-gray-50 to-green-50 rounded-xl p-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">
                      Xu hướng theo tháng
                    </h4>
                    <div className="space-y-2">
                      {stats.monthlyUsage.slice(0, 6).map((month) => (
                        <div
                          key={month.month}
                          className="flex items-center justify-between"
                        >
                          <span className="text-sm text-gray-600">
                            {month.month}
                          </span>
                          <div className="flex items-center space-x-2">
                            <div
                              className="bg-green-500 h-2 rounded"
                              style={{
                                width: `${Math.max((month.amount / Math.max(...stats.monthlyUsage.map((m) => m.amount))) * 100, 5)}px`,
                              }}
                            ></div>
                            <span className="text-sm font-medium text-gray-900 w-16 text-right">
                              {Math.round(month.amount / 1000000)}M
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {selectedReport === "employees" && (
              <div className="space-y-8">
                <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-bold text-gray-900">
                    Báo cáo theo nhân viên
                  </h3>
                  <button
                    onClick={() =>
                      exportToCSV(
                        stats.employeeUsage.map((item) => ({
                          "Tên nhân viên": item.employee.fullName,
                          "Vị trí": item.employee.position,
                          "Phòng ban": item.employee.department,
                          "Số lần sử dụng": item.usageCount,
                          "Tổng tiền": `${item.totalAmount.toLocaleString("vi-VN")} VNĐ`,
                        })),
                        "bao-cao-theo-nhan-vien",
                      )
                    }
                    className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    <DocumentArrowDownIcon className="h-5 w-5" />
                    <span>Xuất báo cáo</span>
                  </button>
                </div>

                <div className="overflow-hidden bg-white rounded-xl border">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Nhân viên
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Số lần sử dụng
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Tổng tiền
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Trung bình/lần
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {stats.employeeUsage.map((item, index) => (
                        <tr
                          key={item.employee.id}
                          className={
                            index % 2 === 0 ? "bg-white" : "bg-gray-50"
                          }
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                <UsersIcon className="h-5 w-5 text-white" />
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  {item.employee.fullName}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {item.employee.position} -{" "}
                                  {item.employee.department}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm font-medium text-gray-900">
                              {item.usageCount}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm font-bold text-green-600">
                              {item.totalAmount.toLocaleString("vi-VN")} VNĐ
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm text-gray-900">
                              {Math.round(
                                item.totalAmount / item.usageCount,
                              ).toLocaleString("vi-VN")}{" "}
                              VNĐ
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {selectedReport === "benefits" && (
              <div className="space-y-8">
                <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-bold text-gray-900">
                    Báo cáo theo gói phúc lợi
                  </h3>
                  <button
                    onClick={() =>
                      exportToCSV(
                        stats.packageUsage.map((item) => ({
                          "Tên gói": item.package.name,
                          Loại: item.package.type,
                          "Số lần sử dụng": item.usageCount,
                          "Tổng tiền": `${item.totalAmount.toLocaleString("vi-VN")} VNĐ`,
                          "Mức tối đa": `${item.package.maxAmount.toLocaleString("vi-VN")} VNĐ`,
                        })),
                        "bao-cao-theo-goi-phuc-loi",
                      )
                    }
                    className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    <DocumentArrowDownIcon className="h-5 w-5" />
                    <span>Xuất báo cáo</span>
                  </button>
                </div>

                <div className="overflow-hidden bg-white rounded-xl border">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Gói phúc lợi
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Số lần sử dụng
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Tổng tiền sử dụng
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Mức tối đa
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Tỷ lệ sử dụng
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {stats.packageUsage.map((item, index) => (
                        <tr
                          key={item.package.id}
                          className={
                            index % 2 === 0 ? "bg-white" : "bg-gray-50"
                          }
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                                <GiftIcon className="h-5 w-5 text-white" />
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  {item.package.name}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {item.package.type}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm font-medium text-gray-900">
                              {item.usageCount}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm font-bold text-green-600">
                              {item.totalAmount.toLocaleString("vi-VN")} VNĐ
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm text-gray-900">
                              {item.package.maxAmount.toLocaleString("vi-VN")}{" "}
                              VNĐ
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                                <div
                                  className="bg-green-600 h-2 rounded-full"
                                  style={{
                                    width: `${Math.min((item.totalAmount / item.package.maxAmount) * 100, 100)}%`,
                                  }}
                                ></div>
                              </div>
                              <span className="text-sm text-gray-900">
                                {Math.round(
                                  (item.totalAmount / item.package.maxAmount) *
                                    100,
                                )}
                                %
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {selectedReport === "costs" && (
              <div className="space-y-8">
                <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-bold text-gray-900">
                    Phân tích chi phí
                  </h3>
                  <button
                    onClick={() =>
                      exportToCSV(
                        [
                          {
                            "Chỉ số": "Tổng chi phí",
                            "Giá trị": `${stats.totalApprovedAmount.toLocaleString("vi-VN")} VNĐ`,
                          },
                          {
                            "Chỉ số": "Chi phí trung bình/nhân viên",
                            "Giá trị": `${Math.round(stats.totalApprovedAmount / stats.activeEmployees).toLocaleString("vi-VN")} VNĐ`,
                          },
                          {
                            "Chỉ số": "Chi phí trung bình/yêu cầu",
                            "Giá trị": `${Math.round(stats.averageUsageAmount).toLocaleString("vi-VN")} VNĐ`,
                          },
                        ],
                        "phan-tich-chi-phi",
                      )
                    }
                    className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    <DocumentArrowDownIcon className="h-5 w-5" />
                    <span>Xuất báo cáo</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">
                      Chi phí theo tháng
                    </h4>
                    <div className="space-y-3">
                      {stats.monthlyUsage
                        .filter((month) => month.amount > 0)
                        .slice(0, 6)
                        .map((month) => (
                          <div
                            key={month.month}
                            className="flex justify-between items-center"
                          >
                            <span className="text-sm text-gray-600">
                              {month.month}
                            </span>
                            <span className="text-sm font-medium text-blue-600">
                              {Math.round(month.amount / 1000000)}M VNĐ
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">
                      Chi phí trung bình
                    </h4>
                    <div className="space-y-4">
                      <div>
                        <div className="text-2xl font-bold text-green-600">
                          {Math.round(
                            stats.totalApprovedAmount / stats.activeEmployees,
                          ).toLocaleString("vi-VN")}{" "}
                          VNĐ
                        </div>
                        <div className="text-sm text-gray-600">
                          Trung bình/nhân viên
                        </div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-green-600">
                          {Math.round(stats.averageUsageAmount).toLocaleString(
                            "vi-VN",
                          )}{" "}
                          VNĐ
                        </div>
                        <div className="text-sm text-gray-600">
                          Trung bình/yêu cầu
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">
                      Hiệu quả sử dụng
                    </h4>
                    <div className="space-y-4">
                      <div>
                        <div className="text-2xl font-bold text-purple-600">
                          {Math.round(
                            (stats.usageByStatus.approved /
                              Math.max(stats.totalUsages, 1)) *
                              100,
                          )}
                          %
                        </div>
                        <div className="text-sm text-gray-600">
                          Tỷ lệ duyệt yêu cầu
                        </div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-purple-600">
                          {Math.round(
                            (filteredUsages.filter((u) => u.employeeId).length /
                              Math.max(stats.activeEmployees, 1)) *
                              100,
                          )}
                          %
                        </div>
                        <div className="text-sm text-gray-600">
                          Nhân viên có sử dụng
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {}
        <div className="h-12"></div>
      </div>
    </div>
  );
}

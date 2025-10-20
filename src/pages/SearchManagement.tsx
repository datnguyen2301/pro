import { useState, useMemo } from "react";
import { useApp } from "../hooks/useApp";
import {
  MagnifyingGlassIcon,
  UserIcon,
  GiftIcon,
  DocumentTextIcon,
  FunnelIcon,
  XMarkIcon,
  UsersIcon,
  CurrencyDollarIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  BuildingOfficeIcon,
  BriefcaseIcon,
} from "@heroicons/react/24/outline";
import type { Employee, BenefitPackage, BenefitUsage } from "../types";

type SearchFilter = {
  category: "all" | "employees" | "benefits" | "usages";
  status: "all" | "active" | "inactive" | "pending" | "approved" | "rejected";
  dateRange: {
    startDate: string;
    endDate: string;
  };
};

type SearchResult = {
  type: "employee" | "benefit" | "usage";
  data: Employee | BenefitPackage | BenefitUsage;
  relevance: number;
  matchedFields: string[];
};

export default function SearchManagement() {
  const { employees, benefitPackages, benefitUsages } = useApp();

  const [searchQuery, setSearchQuery] = useState("");
  const [isAdvancedSearch, setIsAdvancedSearch] = useState(false);
  const [filters, setFilters] = useState<SearchFilter>({
    category: "all",
    status: "all",
    dateRange: {
      startDate: "",
      endDate: "",
    },
  });

  const searchResults = useMemo(() => {
    if (
      !searchQuery.trim() &&
      filters.category === "all" &&
      filters.status === "all"
    ) {
      return [];
    }

    const results: SearchResult[] = [];
    const query = searchQuery.toLowerCase();

    if (filters.category === "all" || filters.category === "employees") {
      employees.forEach((employee) => {
        const matchedFields: string[] = [];
        let relevance = 0;

        if (employee.fullName.toLowerCase().includes(query)) {
          matchedFields.push("Tên");
          relevance += employee.fullName.toLowerCase() === query ? 10 : 5;
        }
        if (employee.email.toLowerCase().includes(query)) {
          matchedFields.push("Email");
          relevance += 3;
        }
        if (employee.phone.includes(query)) {
          matchedFields.push("Số điện thoại");
          relevance += 3;
        }
        if (employee.employeeCode.toLowerCase().includes(query)) {
          matchedFields.push("Mã nhân viên");
          relevance += 4;
        }
        if (employee.position.toLowerCase().includes(query)) {
          matchedFields.push("Vị trí");
          relevance += 2;
        }
        if (employee.department.toLowerCase().includes(query)) {
          matchedFields.push("Phòng ban");
          relevance += 2;
        }

        const statusMatch =
          filters.status === "all" ||
          (filters.status === "active" && employee.status === "active") ||
          (filters.status === "inactive" && employee.status === "inactive");

        if ((matchedFields.length > 0 || !query) && statusMatch) {
          results.push({
            type: "employee",
            data: employee,
            relevance,
            matchedFields,
          });
        }
      });
    }

    if (filters.category === "all" || filters.category === "benefits") {
      benefitPackages.forEach((pkg) => {
        const matchedFields: string[] = [];
        let relevance = 0;

        if (pkg.name.toLowerCase().includes(query)) {
          matchedFields.push("Tên gói");
          relevance += pkg.name.toLowerCase() === query ? 10 : 5;
        }
        if (pkg.description.toLowerCase().includes(query)) {
          matchedFields.push("Mô tả");
          relevance += 2;
        }
        if (pkg.type.toLowerCase().includes(query)) {
          matchedFields.push("Loại phúc lợi");
          relevance += 3;
        }
        if (pkg.description.toLowerCase().includes(query)) {
          matchedFields.push("Mô tả");
          relevance += 2;
        }

        const statusMatch =
          filters.status === "all" ||
          (filters.status === "active" && pkg.isActive) ||
          (filters.status === "inactive" && !pkg.isActive);

        if ((matchedFields.length > 0 || !query) && statusMatch) {
          results.push({
            type: "benefit",
            data: pkg,
            relevance,
            matchedFields,
          });
        }
      });
    }

    if (filters.category === "all" || filters.category === "usages") {
      benefitUsages.forEach((usage) => {
        const employee = employees.find((emp) => emp.id === usage.employeeId);
        const benefitPkg = benefitPackages.find(
          (pkg) => pkg.id === usage.benefitPackageId,
        );

        const matchedFields: string[] = [];
        let relevance = 0;

        if (usage.description.toLowerCase().includes(query)) {
          matchedFields.push("Mô tả");
          relevance += 3;
        }
        if (employee && employee.fullName.toLowerCase().includes(query)) {
          matchedFields.push("Nhân viên");
          relevance += 4;
        }
        if (benefitPkg && benefitPkg.name.toLowerCase().includes(query)) {
          matchedFields.push("Gói phúc lợi");
          relevance += 4;
        }
        if (usage.amount.toString().includes(query)) {
          matchedFields.push("Số tiền");
          relevance += 2;
        }
        if (usage.notes && usage.notes.toLowerCase().includes(query)) {
          matchedFields.push("Ghi chú");
          relevance += 1;
        }

        const statusMatch =
          filters.status === "all" ||
          (filters.status === "pending" && usage.status === "pending") ||
          (filters.status === "approved" && usage.status === "approved") ||
          (filters.status === "rejected" && usage.status === "rejected");

        const dateMatch =
          !filters.dateRange.startDate ||
          !filters.dateRange.endDate ||
          (new Date(usage.usageDate) >= new Date(filters.dateRange.startDate) &&
            new Date(usage.usageDate) <= new Date(filters.dateRange.endDate));

        if ((matchedFields.length > 0 || !query) && statusMatch && dateMatch) {
          results.push({
            type: "usage",
            data: usage,
            relevance,
            matchedFields,
          });
        }
      });
    }

    return results.sort((a, b) => b.relevance - a.relevance);
  }, [searchQuery, filters, employees, benefitPackages, benefitUsages]);

  const clearFilters = () => {
    setFilters({
      category: "all",
      status: "all",
      dateRange: {
        startDate: "",
        endDate: "",
      },
    });
    setSearchQuery("");
  };

  const getStatusBadge = (
    type: string,
    data: Employee | BenefitPackage | BenefitUsage,
  ) => {
    if (type === "employee") {
      const employee = data as Employee;
      return employee.status === "active" ? (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <CheckCircleIcon className="h-3 w-3 mr-1" />
          Đang làm việc
        </span>
      ) : (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
          <XCircleIcon className="h-3 w-3 mr-1" />
          Đã nghỉ việc
        </span>
      );
    }

    if (type === "benefit") {
      const benefit = data as BenefitPackage;
      return benefit.isActive ? (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <CheckCircleIcon className="h-3 w-3 mr-1" />
          Hoạt động
        </span>
      ) : (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
          <XCircleIcon className="h-3 w-3 mr-1" />
          Ngưng hoạt động
        </span>
      );
    }

    if (type === "usage") {
      const usage = data as BenefitUsage;
      switch (usage.status) {
        case "pending":
          return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
              <ClockIcon className="h-3 w-3 mr-1" />
              Chờ duyệt
            </span>
          );
        case "approved":
          return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
              <CheckCircleIcon className="h-3 w-3 mr-1" />
              Đã duyệt
            </span>
          );
        case "rejected":
          return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
              <XCircleIcon className="h-3 w-3 mr-1" />
              Từ chối
            </span>
          );
        default:
          return null;
      }
    }
  };

  const getResultIcon = (type: string) => {
    switch (type) {
      case "employee":
        return <UserIcon className="h-8 w-8 text-blue-500" />;
      case "benefit":
        return <GiftIcon className="h-8 w-8 text-green-500" />;
      case "usage":
        return <DocumentTextIcon className="h-8 w-8 text-purple-500" />;
      default:
        return <MagnifyingGlassIcon className="h-8 w-8 text-gray-500" />;
    }
  };

  const renderResultContent = (result: SearchResult) => {
    const { type, data } = result;

    if (type === "employee") {
      const employee = data as Employee;
      return (
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-gray-900">
              {employee.fullName}
            </h3>
            {getStatusBadge(type, employee)}
          </div>
          <div className="space-y-1 text-sm text-gray-600">
            <div className="flex items-center space-x-4">
              <span className="flex items-center">
                <BriefcaseIcon className="h-4 w-4 mr-1" />
                {employee.position}
              </span>
              <span className="flex items-center">
                <BuildingOfficeIcon className="h-4 w-4 mr-1" />
                {employee.department}
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <span>📧 {employee.email}</span>
              <span>📱 {employee.phone}</span>
            </div>
            <div className="text-xs text-gray-500">
              Mã NV: {employee.employeeCode} • Ngày tuyển dụng:{" "}
              {new Date(employee.hireDate).toLocaleDateString("vi-VN")}
            </div>
          </div>
          {result.matchedFields.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {result.matchedFields.map((field, index) => (
                <span
                  key={index}
                  className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-md"
                >
                  {field}
                </span>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (type === "benefit") {
      const benefit = data as BenefitPackage;
      return (
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-gray-900">
              {benefit.name}
            </h3>
            {getStatusBadge(type, benefit)}
          </div>
          <div className="space-y-1 text-sm text-gray-600">
            <div className="flex items-center space-x-4">
              <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium">
                {benefit.type}
              </span>
              <span className="flex items-center">
                <CurrencyDollarIcon className="h-4 w-4 mr-1" />
                Tối đa: {benefit.maxAmount.toLocaleString("vi-VN")} VNĐ
              </span>
            </div>
            <p className="text-gray-700">{benefit.description}</p>
            <div className="text-xs text-gray-500">
              Ngày tạo:{" "}
              {new Date(benefit.createdDate).toLocaleDateString("vi-VN")}
            </div>
          </div>
          {result.matchedFields.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {result.matchedFields.map((field, index) => (
                <span
                  key={index}
                  className="inline-block px-2 py-1 text-xs bg-green-100 text-green-700 rounded-md"
                >
                  {field}
                </span>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (type === "usage") {
      const usage = data as BenefitUsage;
      const employee = employees.find((emp) => emp.id === usage.employeeId);
      const benefit = benefitPackages.find(
        (pkg) => pkg.id === usage.benefitPackageId,
      );

      return (
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-gray-900">
              Yêu cầu sử dụng phúc lợi
            </h3>
            {getStatusBadge(type, usage)}
          </div>
          <div className="space-y-1 text-sm text-gray-600">
            <div className="flex items-center space-x-4">
              <span className="flex items-center">
                <UsersIcon className="h-4 w-4 mr-1" />
                {employee ? employee.fullName : "N/A"}
              </span>
              <span className="flex items-center">
                <GiftIcon className="h-4 w-4 mr-1" />
                {benefit ? benefit.name : "N/A"}
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="flex items-center font-semibold text-purple-600">
                <CurrencyDollarIcon className="h-4 w-4 mr-1" />
                {usage.amount.toLocaleString("vi-VN")} VNĐ
              </span>
              <span className="flex items-center">
                <CalendarIcon className="h-4 w-4 mr-1" />
                {new Date(usage.usageDate).toLocaleDateString("vi-VN")}
              </span>
            </div>
            <p className="text-gray-700">{usage.description}</p>
            {usage.notes && (
              <p className="text-sm text-gray-500 italic">
                Ghi chú: {usage.notes}
              </p>
            )}
          </div>
          {result.matchedFields.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {result.matchedFields.map((field, index) => (
                <span
                  key={index}
                  className="inline-block px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded-md"
                >
                  {field}
                </span>
              ))}
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {}
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-600 via-blue-600 to-purple-700 shadow-2xl">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-6 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
              Tìm kiếm & Lọc dữ liệu
            </h1>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
              Tìm kiếm thông minh qua tất cả dữ liệu nhân viên, gói phúc lợi và
              lịch sử sử dụng
            </p>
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
        <div className="bg-white rounded-2xl shadow-xl border-0 p-8 mb-8">
          {}
          <div className="relative mb-6">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-6 w-6 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm nhân viên, gói phúc lợi, yêu cầu sử dụng..."
              className="block w-full pl-12 pr-4 py-4 text-lg border border-gray-300 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gray-50 focus:bg-white transition-colors"
            />
          </div>

          {}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => setIsAdvancedSearch(!isAdvancedSearch)}
              className="flex items-center space-x-2 px-4 py-2 text-sm text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-lg transition-colors"
            >
              <FunnelIcon className="h-4 w-4" />
              <span>
                {isAdvancedSearch
                  ? "Ẩn bộ lọc nâng cao"
                  : "Hiện bộ lọc nâng cao"}
              </span>
            </button>

            {(filters.category !== "all" ||
              filters.status !== "all" ||
              filters.dateRange.startDate ||
              filters.dateRange.endDate ||
              searchQuery) && (
              <button
                onClick={clearFilters}
                className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <XMarkIcon className="h-4 w-4" />
                <span>Xóa tất cả</span>
              </button>
            )}
          </div>

          {}
          {isAdvancedSearch && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 bg-gray-50 rounded-xl">
              {}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Loại dữ liệu
                </label>
                <select
                  value={filters.category}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      category: e.target.value as SearchFilter["category"],
                    }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="all">Tất cả</option>
                  <option value="employees">Nhân viên</option>
                  <option value="benefits">Gói phúc lợi</option>
                  <option value="usages">Yêu cầu sử dụng</option>
                </select>
              </div>

              {}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Trạng thái
                </label>
                <select
                  value={filters.status}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      status: e.target.value as SearchFilter["status"],
                    }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="all">Tất cả</option>
                  <option value="active">Hoạt động</option>
                  <option value="inactive">Không hoạt động</option>
                  <option value="pending">Chờ duyệt</option>
                  <option value="approved">Đã duyệt</option>
                  <option value="rejected">Từ chối</option>
                </select>
              </div>

              {}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Khoảng thời gian
                </label>
                <div className="flex space-x-2">
                  <input
                    type="date"
                    value={filters.dateRange.startDate}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        dateRange: {
                          ...prev.dateRange,
                          startDate: e.target.value,
                        },
                      }))
                    }
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  />
                  <input
                    type="date"
                    value={filters.dateRange.endDate}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        dateRange: {
                          ...prev.dateRange,
                          endDate: e.target.value,
                        },
                      }))
                    }
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {}
        <div className="space-y-6">
          {searchResults.length === 0 &&
          (searchQuery ||
            filters.category !== "all" ||
            filters.status !== "all") ? (
            <div className="bg-white rounded-2xl shadow-lg border-0 p-12 text-center">
              <MagnifyingGlassIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-medium text-gray-900 mb-2">
                Không tìm thấy kết quả
              </h3>
              <p className="text-gray-600 mb-6">
                Thử thay đổi từ khóa tìm kiếm hoặc điều chỉnh bộ lọc
              </p>
              <button
                onClick={clearFilters}
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Xóa tất cả bộ lọc
              </button>
            </div>
          ) : searchResults.length > 0 ? (
            <>
              <div className="bg-white rounded-xl border-0 p-4 shadow-sm">
                <p className="text-sm text-gray-600">
                  Tìm thấy{" "}
                  <span className="font-semibold text-indigo-600">
                    {searchResults.length}
                  </span>{" "}
                  kết quả
                  {searchQuery && (
                    <span>
                      {" "}
                      cho "<span className="font-medium">{searchQuery}</span>"
                    </span>
                  )}
                </p>
              </div>

              <div className="space-y-4">
                {searchResults.map((result, index) => (
                  <div
                    key={`${result.type}-${result.data.id}-${index}`}
                    className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl border-0 p-6 transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="flex items-start space-x-4">
                      <div className="flex-shrink-0 p-2 bg-gray-50 rounded-xl group-hover:bg-gray-100 transition-colors">
                        {getResultIcon(result.type)}
                      </div>
                      {renderResultContent(result)}
                      {result.relevance > 0 && (
                        <div className="flex-shrink-0 text-right">
                          <div className="text-xs text-gray-500 mb-1">
                            Độ liên quan
                          </div>
                          <div className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs font-medium rounded-full">
                            {result.relevance}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl shadow-lg border-0 p-12 text-center">
              <MagnifyingGlassIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-medium text-gray-900 mb-2">
                Bắt đầu tìm kiếm
              </h3>
              <p className="text-gray-600">
                Nhập từ khóa để tìm kiếm trong tất cả dữ liệu hệ thống
              </p>
            </div>
          )}
        </div>

        {}
        <div className="h-12"></div>
      </div>
    </div>
  );
}

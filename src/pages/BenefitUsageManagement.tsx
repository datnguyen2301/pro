import { useState, useMemo } from "react";
import { useApp } from "../hooks/useApp";
import type { BenefitUsage } from "../types";
import {
  MagnifyingGlassIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  CurrencyDollarIcon,
  CalendarIcon,
  UserIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";

const STATUS_CONFIG = {
  pending: {
    name: "Chờ duyệt",
    color: "bg-yellow-500",
    textColor: "text-yellow-800",
    bgColor: "bg-yellow-100",
  },
  approved: {
    name: "Đã duyệt",
    color: "bg-green-500",
    textColor: "text-green-800",
    bgColor: "bg-green-100",
  },
  rejected: {
    name: "Từ chối",
    color: "bg-red-500",
    textColor: "text-red-800",
    bgColor: "bg-red-100",
  },
} as const;

export default function BenefitUsageManagement() {
  const {
    employees,
    benefitPackages,
    benefitUsages,
    addBenefitUsage,
    updateBenefitUsage,
    deleteBenefitUsage,
  } = useApp();

  const [showModal, setShowModal] = useState(false);
  const [editingUsage, setEditingUsage] = useState<BenefitUsage | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(
    null,
  );
  const [showDetailModal, setShowDetailModal] = useState<BenefitUsage | null>(
    null,
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "approved" | "rejected"
  >("all");
  const [employeeFilter, setEmployeeFilter] = useState<string>("all");
  const [packageFilter, setPackageFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<
    "all" | "today" | "week" | "month"
  >("all");

  const [formData, setFormData] = useState<Omit<BenefitUsage, "id">>({
    employeeId: "",
    benefitPackageId: "",
    amount: 0,
    usageDate: new Date().toISOString().split("T")[0],
    description: "",
    status: "pending",
    approvedBy: "",
    approvedDate: "",
    notes: "",
  });

  const filteredUsages = useMemo(() => {
    return benefitUsages.filter((usage) => {
      const employee = employees.find((emp) => emp.id === usage.employeeId);
      const benefitPackage = benefitPackages.find(
        (pkg) => pkg.id === usage.benefitPackageId,
      );

      const matchesSearch =
        employee?.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        benefitPackage?.name
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        usage.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        usage.amount.toString().includes(searchQuery);

      const matchesStatus =
        statusFilter === "all" || usage.status === statusFilter;
      const matchesEmployee =
        employeeFilter === "all" || usage.employeeId === employeeFilter;
      const matchesPackage =
        packageFilter === "all" || usage.benefitPackageId === packageFilter;

      let matchesDate = true;
      if (dateFilter !== "all") {
        const usageDate = new Date(usage.usageDate);
        const today = new Date();
        const diffTime = Math.abs(today.getTime() - usageDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        switch (dateFilter) {
          case "today":
            matchesDate = diffDays <= 1;
            break;
          case "week":
            matchesDate = diffDays <= 7;
            break;
          case "month":
            matchesDate = diffDays <= 30;
            break;
        }
      }

      return (
        matchesSearch &&
        matchesStatus &&
        matchesEmployee &&
        matchesPackage &&
        matchesDate
      );
    });
  }, [
    benefitUsages,
    employees,
    benefitPackages,
    searchQuery,
    statusFilter,
    employeeFilter,
    packageFilter,
    dateFilter,
  ]);

  const stats = useMemo(() => {
    const total = benefitUsages.length;
    const pending = benefitUsages.filter(
      (usage) => usage.status === "pending",
    ).length;
    const approved = benefitUsages.filter(
      (usage) => usage.status === "approved",
    ).length;
    const rejected = benefitUsages.filter(
      (usage) => usage.status === "rejected",
    ).length;
    const totalAmount = benefitUsages
      .filter((usage) => usage.status === "approved")
      .reduce((sum, usage) => sum + usage.amount, 0);

    return { total, pending, approved, rejected, totalAmount };
  }, [benefitUsages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingUsage) {
      updateBenefitUsage({ ...formData, id: editingUsage.id });
    } else {
      addBenefitUsage(formData);
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({
      employeeId: "",
      benefitPackageId: "",
      amount: 0,
      usageDate: new Date().toISOString().split("T")[0],
      description: "",
      status: "pending",
      approvedBy: "",
      approvedDate: "",
      notes: "",
    });
    setEditingUsage(null);
    setShowModal(false);
  };

  const handleEdit = (usage: BenefitUsage) => {
    setFormData(usage);
    setEditingUsage(usage);
    setShowModal(true);
  };

  const handleDelete = (id: string) => {
    deleteBenefitUsage(id);
    setShowDeleteConfirm(null);
  };

  const handleStatusChange = (
    usage: BenefitUsage,
    newStatus: "approved" | "rejected",
  ) => {
    updateBenefitUsage({
      ...usage,
      status: newStatus,
      approvedBy: "Admin User",
      approvedDate: new Date().toISOString().split("T")[0],
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {}
      <div className="relative overflow-hidden bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-700 shadow-2xl">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-6 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
              Quản lý Sử dụng Phúc lợi
            </h1>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
              Theo dõi và duyệt các yêu cầu sử dụng phúc lợi từ nhân viên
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
          <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl border-0 p-6 transition-all duration-300 hover:-translate-y-2">
            <div className="flex items-center">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
                <DocumentTextIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                  Tổng yêu cầu
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.total}
                </p>
              </div>
            </div>
          </div>

          <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl border-0 p-6 transition-all duration-300 hover:-translate-y-2">
            <div className="flex items-center">
              <div className="p-3 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl shadow-lg">
                <ClockIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                  Chờ duyệt
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.pending}
                </p>
              </div>
            </div>
          </div>

          <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl border-0 p-6 transition-all duration-300 hover:-translate-y-2">
            <div className="flex items-center">
              <div className="p-3 bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg">
                <CheckCircleIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                  Đã duyệt
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.approved}
                </p>
              </div>
            </div>
          </div>

          <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl border-0 p-6 transition-all duration-300 hover:-translate-y-2">
            <div className="flex items-center">
              <div className="p-3 bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-lg">
                <XCircleIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                  Từ chối
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.rejected}
                </p>
              </div>
            </div>
          </div>

          <div className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl border-0 p-6 transition-all duration-300 hover:-translate-y-2">
            <div className="flex items-center">
              <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg">
                <CurrencyDollarIcon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                  Tổng chi
                </p>
                <p className="text-xl font-bold text-gray-900">
                  {Math.round(stats.totalAmount / 1000000)}M
                </p>
              </div>
            </div>
          </div>
        </div>

        {}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Danh sách sử dụng phúc lợi
            </h2>
            <p className="text-gray-600 mt-1">
              Quản lý các yêu cầu và quy trình duyệt
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:from-purple-700 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl hover:-translate-y-1"
          >
            <PlusIcon className="h-5 w-5" />
            Tạo yêu cầu mới
          </button>
        </div>

        {}
        <div className="bg-white rounded-2xl shadow-xl border-0 p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {}
            <div className="lg:col-span-2 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Tìm kiếm theo nhân viên, gói phúc lợi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              />
            </div>

            {}
            <div>
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as typeof statusFilter)
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="pending">Chờ duyệt</option>
                <option value="approved">Đã duyệt</option>
                <option value="rejected">Từ chối</option>
              </select>
            </div>

            {}
            <div>
              <select
                value={employeeFilter}
                onChange={(e) => setEmployeeFilter(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              >
                <option value="all">Tất cả nhân viên</option>
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.fullName}
                  </option>
                ))}
              </select>
            </div>

            {}
            <div>
              <select
                value={packageFilter}
                onChange={(e) => setPackageFilter(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              >
                <option value="all">Tất cả gói phúc lợi</option>
                {benefitPackages.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.name}
                  </option>
                ))}
              </select>
            </div>

            {}
            <div>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                  setEmployeeFilter("all");
                  setPackageFilter("all");
                  setDateFilter("all");
                }}
                className="w-full px-4 py-3 text-gray-600 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
              >
                Xóa bộ lọc
              </button>
            </div>
          </div>

          {}
          <div className="mt-4 text-sm text-gray-600">
            Hiển thị {filteredUsages.length} / {benefitUsages.length} yêu cầu
          </div>
        </div>

        {}
        <div className="bg-white rounded-2xl shadow-xl border-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gradient-to-r from-gray-50 to-blue-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nhân viên
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Gói phúc lợi
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Số tiền
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ngày sử dụng
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredUsages.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                      <h3 className="text-sm font-medium text-gray-900 mb-2">
                        Không tìm thấy yêu cầu nào
                      </h3>
                      <p className="text-sm text-gray-500">
                        {benefitUsages.length === 0
                          ? "Chưa có yêu cầu sử dụng phúc lợi nào."
                          : "Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm."}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredUsages.map((usage) => {
                    const employee = employees.find(
                      (emp) => emp.id === usage.employeeId,
                    );
                    const benefitPackage = benefitPackages.find(
                      (pkg) => pkg.id === usage.benefitPackageId,
                    );
                    const statusConfig = STATUS_CONFIG[usage.status];

                    return (
                      <tr
                        key={usage.id}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                              <UserIcon className="h-5 w-5 text-white" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {employee?.fullName || "N/A"}
                              </div>
                              <div className="text-sm text-gray-500">
                                {employee?.position || "N/A"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">
                            {benefitPackage?.name || "N/A"}
                          </div>
                          <div className="text-sm text-gray-500">
                            {benefitPackage?.type || "N/A"}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-purple-600">
                            {usage.amount.toLocaleString("vi-VN")} VNĐ
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center text-sm text-gray-900">
                            <CalendarIcon className="h-4 w-4 mr-2 text-gray-400" />
                            {new Date(usage.usageDate).toLocaleDateString(
                              "vi-VN",
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            <span
                              className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusConfig.bgColor} ${statusConfig.textColor}`}
                            >
                              {statusConfig.name}
                            </span>
                            {usage.status === "pending" && (
                              <div className="flex items-center space-x-1">
                                <button
                                  onClick={() =>
                                    handleStatusChange(usage, "approved")
                                  }
                                  className="p-1 text-green-600 hover:bg-green-100 rounded-full transition-colors"
                                  title="Duyệt"
                                >
                                  <CheckCircleIcon className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() =>
                                    handleStatusChange(usage, "rejected")
                                  }
                                  className="p-1 text-red-600 hover:bg-red-100 rounded-full transition-colors"
                                  title="Từ chối"
                                >
                                  <XCircleIcon className="h-4 w-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end space-x-2">
                            <button
                              onClick={() => setShowDetailModal(usage)}
                              className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
                              title="Xem chi tiết"
                            >
                              <EyeIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleEdit(usage)}
                              className="text-gray-600 hover:text-blue-600 p-1 rounded hover:bg-blue-50 transition-colors"
                              title="Chỉnh sửa"
                            >
                              <PencilIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => setShowDeleteConfirm(usage.id)}
                              className="text-gray-600 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors"
                              title="Xóa"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {}
        <div className="h-12"></div>
      </div>

      {}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingUsage ? "Chỉnh sửa yêu cầu" : "Tạo yêu cầu mới"}
                </h2>
                <button
                  onClick={resetForm}
                  className="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-100"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nhân viên *
                    </label>
                    <select
                      required
                      value={formData.employeeId}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          employeeId: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    >
                      <option value="">Chọn nhân viên</option>
                      {employees.map((employee) => (
                        <option key={employee.id} value={employee.id}>
                          {employee.fullName} - {employee.position}
                        </option>
                      ))}
                    </select>
                  </div>

                  {}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Gói phúc lợi *
                    </label>
                    <select
                      required
                      value={formData.benefitPackageId}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          benefitPackageId: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    >
                      <option value="">Chọn gói phúc lợi</option>
                      {benefitPackages
                        .filter((pkg) => pkg.isActive)
                        .map((pkg) => (
                          <option key={pkg.id} value={pkg.id}>
                            {pkg.name} - Tối đa:{" "}
                            {pkg.maxAmount.toLocaleString("vi-VN")} VNĐ
                          </option>
                        ))}
                    </select>
                  </div>

                  {}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Số tiền sử dụng (VNĐ) *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.amount}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          amount: Number(e.target.value),
                        }))
                      }
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                      placeholder="0"
                    />
                  </div>

                  {}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ngày sử dụng *
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.usageDate}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          usageDate: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    />
                  </div>
                </div>

                {}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mô tả chi tiết
                  </label>
                  <textarea
                    rows={4}
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="Mô tả chi tiết về việc sử dụng phúc lợi..."
                  />
                </div>

                {}
                {editingUsage && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Trạng thái
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          status: e.target.value as
                            | "pending"
                            | "approved"
                            | "rejected",
                        }))
                      }
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    >
                      <option value="pending">Chờ duyệt</option>
                      <option value="approved">Đã duyệt</option>
                      <option value="rejected">Từ chối</option>
                    </select>
                  </div>
                )}

                {}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ghi chú
                  </label>
                  <textarea
                    rows={3}
                    value={formData.notes}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        notes: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="Ghi chú thêm..."
                  />
                </div>

                {}
                <div className="flex gap-4 pt-6">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:from-purple-700 hover:to-blue-700 font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    {editingUsage ? "Cập nhật" : "Tạo yêu cầu"}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex-1 px-6 py-3 bg-gray-300 text-gray-700 rounded-xl hover:bg-gray-400 font-medium transition-colors"
                  >
                    Hủy
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {}
      {showDetailModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Chi tiết yêu cầu
                </h2>
                <button
                  onClick={() => setShowDetailModal(null)}
                  className="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-100"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <div className="space-y-6">
                {}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">
                      Nhân viên
                    </h4>
                    <p className="text-gray-600">
                      {employees.find(
                        (emp) => emp.id === showDetailModal.employeeId,
                      )?.fullName || "N/A"}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">
                      Gói phúc lợi
                    </h4>
                    <p className="text-gray-600">
                      {benefitPackages.find(
                        (pkg) => pkg.id === showDetailModal.benefitPackageId,
                      )?.name || "N/A"}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Số tiền</h4>
                    <p className="text-2xl font-bold text-purple-600">
                      {showDetailModal.amount.toLocaleString("vi-VN")} VNĐ
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">
                      Trạng thái
                    </h4>
                    <span
                      className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${STATUS_CONFIG[showDetailModal.status].bgColor} ${STATUS_CONFIG[showDetailModal.status].textColor}`}
                    >
                      {STATUS_CONFIG[showDetailModal.status].name}
                    </span>
                  </div>
                </div>

                {}
                {showDetailModal.description && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Mô tả</h4>
                    <p className="text-gray-600 whitespace-pre-wrap">
                      {showDetailModal.description}
                    </p>
                  </div>
                )}

                {}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">
                      Ngày sử dụng
                    </h4>
                    <p className="text-gray-600">
                      {new Date(showDetailModal.usageDate).toLocaleDateString(
                        "vi-VN",
                      )}
                    </p>
                  </div>
                  {showDetailModal.approvedDate && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">
                        Ngày duyệt
                      </h4>
                      <p className="text-gray-600">
                        {new Date(
                          showDetailModal.approvedDate,
                        ).toLocaleDateString("vi-VN")}
                      </p>
                    </div>
                  )}
                </div>

                {}
                {showDetailModal.approvedBy && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">
                      Người duyệt
                    </h4>
                    <p className="text-gray-600">
                      {showDetailModal.approvedBy}
                    </p>
                  </div>
                )}

                {}
                {showDetailModal.notes && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Ghi chú</h4>
                    <p className="text-gray-600 whitespace-pre-wrap">
                      {showDetailModal.notes}
                    </p>
                  </div>
                )}

                {}
                <div className="flex gap-4 pt-6">
                  <button
                    onClick={() => {
                      setShowDetailModal(null);
                      handleEdit(showDetailModal);
                    }}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:from-purple-700 hover:to-blue-700 font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    Chỉnh sửa
                  </button>
                  <button
                    onClick={() => setShowDetailModal(null)}
                    className="flex-1 px-6 py-3 bg-gray-300 text-gray-700 rounded-xl hover:bg-gray-400 font-medium transition-colors"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-8">
            <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
              <ExclamationTriangleIcon className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 text-center mb-2">
              Xác nhận xóa yêu cầu
            </h3>
            <p className="text-sm text-gray-500 text-center mb-6">
              Bạn có chắc chắn muốn xóa yêu cầu này? Hành động này không thể
              hoàn tác.
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => handleDelete(showDeleteConfirm)}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 font-medium transition-colors"
              >
                Xóa
              </button>
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-xl hover:bg-gray-400 font-medium transition-colors"
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

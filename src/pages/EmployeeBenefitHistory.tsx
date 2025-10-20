import { useState, useEffect } from "react";
import {
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  MagnifyingGlassIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";
import { useAuth } from "../hooks/useAuth";
import {
  benefitProgramService,
  type BenefitRegistration,
} from "../utils/benefitProgramService";

export default function EmployeeBenefitHistory() {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState<BenefitRegistration[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "approved" | "rejected"
  >("all");

  const loadRegistrations = () => {
    if (user) {
      const regs = benefitProgramService.getEmployeeRegistrations(user.id);
      setRegistrations(regs.sort((a, b) => 
        new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime()
      ));
    }
  };

  useEffect(() => {
    loadRegistrations();

    const interval = setInterval(loadRegistrations, 2000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const filteredRegistrations = registrations.filter((reg) => {
    const matchesSearch = reg.description
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || reg.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusConfig = (status: BenefitRegistration["status"]) => {
    switch (status) {
      case "pending":
        return {
          icon: ClockIcon,
          label: "Chờ duyệt",
          color: "bg-yellow-100 text-yellow-800",
          iconColor: "text-yellow-600",
        };
      case "approved":
        return {
          icon: CheckCircleIcon,
          label: "Đã duyệt",
          color: "bg-green-100 text-green-800",
          iconColor: "text-green-600",
        };
      case "rejected":
        return {
          icon: XCircleIcon,
          label: "Từ chối",
          color: "bg-red-100 text-red-800",
          iconColor: "text-red-600",
        };
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const stats = {
    total: registrations.length,
    pending: registrations.filter((r) => r.status === "pending").length,
    approved: registrations.filter((r) => r.status === "approved").length,
    rejected: registrations.filter((r) => r.status === "rejected").length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Lịch sử đăng ký phúc lợi
        </h1>
        <p className="text-gray-600 mt-1">
          Theo dõi trạng thái các yêu cầu đăng ký phúc lợi của bạn
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-6 border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Tổng số yêu cầu</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <DocumentTextIcon className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Chờ duyệt</p>
              <p className="text-2xl font-bold text-yellow-600">
                {stats.pending}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg">
              <ClockIcon className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Đã duyệt</p>
              <p className="text-2xl font-bold text-green-600">
                {stats.approved}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <CheckCircleIcon className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Từ chối</p>
              <p className="text-2xl font-bold text-red-600">
                {stats.rejected}
              </p>
            </div>
            <div className="p-3 bg-red-100 rounded-lg">
              <XCircleIcon className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Tìm kiếm theo mô tả..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value as "all" | "pending" | "approved" | "rejected",
              )
            }
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="pending">Chờ duyệt</option>
            <option value="approved">Đã duyệt</option>
            <option value="rejected">Từ chối</option>
          </select>
        </div>

        {filteredRegistrations.length === 0 ? (
          <div className="text-center py-12">
            <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              Chưa có đăng ký nào
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {registrations.length === 0
                ? "Bạn chưa đăng ký gói phúc lợi nào"
                : "Không tìm thấy kết quả phù hợp"}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRegistrations.map((reg) => {
              const statusConfig = getStatusConfig(reg.status);
              const StatusIcon = statusConfig.icon;
              const benefit = benefitProgramService.getProgramById(
                reg.benefitId,
              );

              return (
                <div
                  key={reg.id}
                  className="border border-gray-200 rounded-xl p-6 hover:border-blue-300 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-gray-900">
                          {benefit?.name || "Gói phúc lợi đã xóa"}
                        </h3>
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full ${statusConfig.color}`}
                        >
                          <StatusIcon className="w-4 h-4" />
                          {statusConfig.label}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">
                        Mã đăng ký: {reg.id}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <CurrencyDollarIcon className="w-5 h-5 text-gray-400" />
                      <span className="text-gray-600">Số tiền:</span>
                      <span className="font-semibold text-gray-900">
                        {formatCurrency(reg.amount)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <CalendarIcon className="w-5 h-5 text-gray-400" />
                      <span className="text-gray-600">Ngày đăng ký:</span>
                      <span className="font-semibold text-gray-900">
                        {formatDate(reg.requestDate)}
                      </span>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-1">Mô tả:</p>
                    <p className="text-sm text-gray-900">{reg.description}</p>
                  </div>

                  {reg.documents.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm text-gray-600 mb-2">
                        Tài liệu đính kèm:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {reg.documents.map((doc, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-lg"
                          >
                            <DocumentTextIcon className="w-4 h-4" />
                            {doc}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {reg.status === "approved" && reg.responseDate && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-start gap-2">
                        <CheckCircleIcon className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-green-900">
                            Đã phê duyệt
                          </p>
                          <p className="text-xs text-green-700 mt-1">
                            Phê duyệt lúc: {formatDate(reg.responseDate)}
                          </p>
                          {reg.responseNote && (
                            <p className="text-sm text-green-800 mt-2">
                              {reg.responseNote}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {reg.status === "rejected" && reg.responseDate && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <div className="flex items-start gap-2">
                        <XCircleIcon className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-red-900">
                            Đã từ chối
                          </p>
                          <p className="text-xs text-red-700 mt-1">
                            Từ chối lúc: {formatDate(reg.responseDate)}
                          </p>
                          {reg.responseNote && (
                            <p className="text-sm text-red-800 mt-2">
                              Lý do: {reg.responseNote}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import {
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  MagnifyingGlassIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";
import {
  benefitProgramService,
  type BenefitRegistration,
} from "../utils/benefitProgramService";
import { employeeSyncService } from "../utils/employeeSync";
import { notificationService } from "../services/notificationService";

export default function BenefitRequestManagement() {
  const [registrations, setRegistrations] = useState<BenefitRegistration[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "approved" | "rejected"
  >("all");
  const [selectedRequest, setSelectedRequest] =
    useState<BenefitRegistration | null>(null);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [approvalNote, setApprovalNote] = useState("");
  const [approvalAction, setApprovalAction] = useState<
    "approve" | "reject" | null
  >(null);

  const loadRegistrations = () => {
    const regs = benefitProgramService.getAllRegistrations();
    setRegistrations(
      regs.sort(
        (a, b) =>
          new Date(b.requestDate).getTime() -
          new Date(a.requestDate).getTime(),
      ),
    );
  };

  useEffect(() => {
    loadRegistrations();

    const interval = setInterval(loadRegistrations, 2000);
    return () => clearInterval(interval);
  }, []);

  const filteredRegistrations = registrations.filter((reg) => {
    const benefit = benefitProgramService.getProgramById(reg.benefitId);
    const employee = employeeSyncService.getAllEmployees().find(
      (emp) => emp.id === reg.employeeId,
    );

    const matchesSearch =
      benefit?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      employee?.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      reg.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "all" || reg.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleApproval = (
    request: BenefitRegistration,
    action: "approve" | "reject",
  ) => {
    setSelectedRequest(request);
    setApprovalAction(action);
    setShowApprovalModal(true);
  };

  const submitApproval = () => {
    if (!selectedRequest || !approvalAction) return;

    const status = approvalAction === "approve" ? "approved" : "rejected";
    benefitProgramService.updateRegistrationStatus(
      selectedRequest.id,
      status,
      approvalNote,
    );

    const employee = employeeSyncService
      .getAllEmployees()
      .find((emp) => emp.id === selectedRequest.employeeId);
    const benefit = benefitProgramService.getProgramById(
      selectedRequest.benefitId,
    );

    const notificationTitle =
      approvalAction === "approve"
        ? "Đăng ký phúc lợi được phê duyệt"
        : "Đăng ký phúc lợi bị từ chối";
    const notificationMessage =
      approvalAction === "approve"
        ? `Yêu cầu đăng ký gói "${benefit?.name}" đã được phê duyệt`
        : `Yêu cầu đăng ký gói "${benefit?.name}" đã bị từ chối. Lý do: ${approvalNote}`;

    // Lưu vào pending queue cho employee cụ thể
    notificationService.addPendingNotification({
      title: notificationTitle,
      message: notificationMessage,
      type: approvalAction === "approve" ? "success" : "error",
      employeeId: selectedRequest.employeeId,
      actionUrl: "/employee/history",
    });

    // Vẫn dispatch event cho employee nếu đang online
    const employeeNotifEvent = new CustomEvent("employee-notification", {
      detail: {
        title: notificationTitle,
        message: notificationMessage,
        type: approvalAction === "approve" ? "success" : "error",
        employeeId: selectedRequest.employeeId,
        relatedId: selectedRequest.id,
        actionUrl: "/employee/history",
      },
    });
    window.dispatchEvent(employeeNotifEvent);

    loadRegistrations();
    setShowApprovalModal(false);
    setApprovalNote("");
    setSelectedRequest(null);
    setApprovalAction(null);

    alert(
      `Đã ${approvalAction === "approve" ? "phê duyệt" : "từ chối"} yêu cầu của ${employee?.fullName}`,
    );
  };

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
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          Quản lý đăng ký phúc lợi
        </h1>
        <p className="mt-2 text-gray-600">
          Xem xét và phê duyệt các yêu cầu đăng ký phúc lợi từ nhân viên
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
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

      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Tìm kiếm theo tên nhân viên, gói phúc lợi..."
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
                ? "Chưa có nhân viên nào đăng ký phúc lợi"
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
              const employee = employeeSyncService
                .getAllEmployees()
                .find((emp) => emp.id === reg.employeeId);

              return (
                <div
                  key={reg.id}
                  className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-all"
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
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <UserCircleIcon className="w-4 h-4" />
                        <span className="font-medium">
                          {employee?.fullName || "Nhân viên không tồn tại"}
                        </span>
                        <span>•</span>
                        <span>Mã: {reg.id}</span>
                      </div>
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

                  {reg.status === "pending" && (
                    <div className="flex gap-3 pt-4 border-t">
                      <button
                        onClick={() => handleApproval(reg, "approve")}
                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors flex items-center justify-center gap-2"
                      >
                        <CheckCircleIcon className="w-5 h-5" />
                        Phê duyệt
                      </button>
                      <button
                        onClick={() => handleApproval(reg, "reject")}
                        className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium transition-colors flex items-center justify-center gap-2"
                      >
                        <XCircleIcon className="w-5 h-5" />
                        Từ chối
                      </button>
                    </div>
                  )}

                  {reg.status !== "pending" && reg.responseDate && (
                    <div
                      className={`mt-4 p-4 rounded-lg ${reg.status === "approved" ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"}`}
                    >
                      <div className="flex items-start gap-2">
                        <StatusIcon
                          className={`w-5 h-5 ${reg.status === "approved" ? "text-green-600" : "text-red-600"} flex-shrink-0 mt-0.5`}
                        />
                        <div>
                          <p
                            className={`text-sm font-semibold ${reg.status === "approved" ? "text-green-900" : "text-red-900"}`}
                          >
                            {reg.status === "approved"
                              ? "Đã phê duyệt"
                              : "Đã từ chối"}
                          </p>
                          <p
                            className={`text-xs ${reg.status === "approved" ? "text-green-700" : "text-red-700"} mt-1`}
                          >
                            {formatDate(reg.responseDate)}
                          </p>
                          {reg.responseNote && (
                            <p
                              className={`text-sm ${reg.status === "approved" ? "text-green-800" : "text-red-800"} mt-2`}
                            >
                              {reg.status === "approved" ? "Ghi chú" : "Lý do"}:{" "}
                              {reg.responseNote}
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

      {showApprovalModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">
                {approvalAction === "approve" ? "Phê duyệt" : "Từ chối"} yêu
                cầu
              </h2>
            </div>

            <div className="p-6">
              <div className="mb-4">
                <p className="text-sm text-gray-600">
                  Bạn có chắc chắn muốn{" "}
                  {approvalAction === "approve" ? "phê duyệt" : "từ chối"} yêu
                  cầu này?
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {approvalAction === "approve" ? "Ghi chú" : "Lý do từ chối"}{" "}
                  {approvalAction === "reject" && (
                    <span className="text-red-500">*</span>
                  )}
                </label>
                <textarea
                  value={approvalNote}
                  onChange={(e) => setApprovalNote(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={
                    approvalAction === "approve"
                      ? "Thêm ghi chú (không bắt buộc)..."
                      : "Nhập lý do từ chối..."
                  }
                  required={approvalAction === "reject"}
                />
              </div>

              <div className="flex space-x-4 pt-6">
                <button
                  onClick={() => {
                    setShowApprovalModal(false);
                    setApprovalNote("");
                  }}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Hủy
                </button>
                <button
                  onClick={submitApproval}
                  disabled={
                    approvalAction === "reject" && approvalNote.trim() === ""
                  }
                  className={`flex-1 px-6 py-3 rounded-lg transition-colors ${
                    approvalAction === "approve"
                      ? "bg-green-600 hover:bg-green-700 text-white"
                      : "bg-red-600 hover:bg-red-700 text-white"
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  Xác nhận
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

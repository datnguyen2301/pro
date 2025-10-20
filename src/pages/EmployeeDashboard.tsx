import {
  UserIcon,
  BriefcaseIcon,
  ClockIcon,
  ChartBarIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon as PendingIcon,
} from "@heroicons/react/24/outline";
import { useAuth } from "../hooks/useAuth";
import { useState, useEffect, useCallback } from "react";
import { useEmployeeNotification } from "../hooks/useEmployeeNotification";
import { benefitProgramService, type BenefitRegistration } from "../utils/benefitProgramService";

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const { addNotification } = useEmployeeNotification();
  const [profileData, setProfileData] = useState({
    fullName: user?.fullName || "",
    email: user?.email || "",
    department: user?.department || "",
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
        department: user?.department || "",
        avatar: profile.avatar || "",
      });
    }
  }, [user]);

  useEffect(() => {
    const hasShownWelcome = sessionStorage.getItem(`welcome_shown_${user?.id}`);
    
    if (!hasShownWelcome) {
      const timer = setTimeout(() => {
        addNotification({
          type: "benefit",
          title: "Chào mừng bạn!",
          message: "Chào mừng bạn đến với hệ thống quản lý phúc lợi nhân viên",
        });
        sessionStorage.setItem(`welcome_shown_${user?.id}`, "true");
      }, 2000);

      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [registrations, setRegistrations] = useState<BenefitRegistration[]>([]);
  const [myBenefits, setMyBenefits] = useState<Array<{
    id: string;
    name: string;
    type: string;
    status: string;
    maxAmount: number;
    usedAmount: number;
    expiryDate: string;
  }>>([]);

  const loadBenefitsData = useCallback(() => {
    if (user) {
      const allRegs = benefitProgramService.getAllRegistrations();
      
      const myRegs = allRegs
        .filter((reg) => reg.employeeId === user.id)
        .sort((a, b) => new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime())
        .slice(0, 5);
      setRegistrations(myRegs);

      const approvedRegs = allRegs.filter(
        (reg) => reg.employeeId === user.id && reg.status === "approved"
      );

      const allPrograms = benefitProgramService.getAllPrograms();
      const benefits = approvedRegs
        .map((reg) => {
          const program = allPrograms.find((p) => p.id === reg.benefitId);
          if (!program) return null;

          return {
            id: reg.id,
            name: program.name,
            type: program.type,
            status: "active",
            maxAmount: reg.amount,
            usedAmount: 0,
            expiryDate: new Date(
              new Date(reg.responseDate || reg.requestDate).getTime() + 365 * 24 * 60 * 60 * 1000
            ).toLocaleDateString("vi-VN"),
          };
        })
        .filter((b): b is NonNullable<typeof b> => b !== null);

      setMyBenefits(benefits);
    }
  }, [user]);

  useEffect(() => {
    loadBenefitsData();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "employee_benefit_registrations" || e.key === "benefit_programs_database") {
        loadBenefitsData();
      }
    };

    window.addEventListener("storage", handleStorageChange);

    const interval = setInterval(() => {
      loadBenefitsData();
    }, 2000);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(interval);
    };
  }, [loadBenefitsData]);

  const myUsageHistory = registrations.map((reg) => {
    const benefit = benefitProgramService.getProgramById(reg.benefitId);
    return {
      id: reg.id,
      benefitName: benefit?.name || "Gói phúc lợi",
      amount: reg.amount,
      date: new Date(reg.requestDate).toLocaleDateString("vi-VN"),
      status: reg.status,
      description: reg.description || "Đăng ký phúc lợi",
    };
  });

  const stats = [
    {
      name: "Tổng phúc lợi",
      value: myBenefits.length,
      icon: BriefcaseIcon,
      color: "from-blue-500 to-blue-600",
    },
    {
      name: "Đã sử dụng",
      value: "0%",
      icon: ChartBarIcon,
      color: "from-green-500 to-green-600",
    },
    {
      name: "Chờ duyệt",
      value: myUsageHistory.filter((h) => h.status === "pending").length,
      icon: ClockIcon,
      color: "from-yellow-500 to-yellow-600",
    },
    {
      name: "Đã phê duyệt",
      value: myUsageHistory.filter((h) => h.status === "approved").length,
      icon: CheckCircleIcon,
      color: "from-purple-500 to-purple-600",
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircleIcon className="w-4 h-4 mr-1" />
            Đã duyệt
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <PendingIcon className="w-4 h-4 mr-1" />
            Chờ duyệt
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <XCircleIcon className="w-4 h-4 mr-1" />
            Từ chối
          </span>
        );
      default:
        return null;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
        <div className="flex items-center space-x-4">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm overflow-hidden">
            {profileData.avatar ? (
              <img
                src={profileData.avatar}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <UserIcon className="w-10 h-10" />
            )}
          </div>
          <div>
            <h1 className="text-3xl font-bold">
              Xin chào, {profileData.fullName}!
            </h1>
            <p className="text-blue-100 mt-1">
              Mã NV: {user?.id} • {profileData.department} •{" "}
              {profileData.email}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
          >
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {stat.name}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {stat.value}
                  </p>
                </div>
                <div
                  className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center`}
                >
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">
              Gói phúc lợi của tôi
            </h2>
            {myBenefits.length > 0 && (
              <span className="text-sm text-blue-600 font-medium">
                {myBenefits.length} gói
              </span>
            )}
          </div>
          {myBenefits.length === 0 ? (
            <div className="text-center py-8">
              <BriefcaseIcon className="mx-auto h-10 w-10 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                Chưa có phúc lợi
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Bạn chưa đăng ký gói phúc lợi nào
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {myBenefits.slice(0, 3).map((benefit) => (
              <div
                key={benefit.id}
                className="border border-gray-200 rounded-lg p-3 hover:border-blue-300 transition-colors"
              >
                <div className="flex justify-between items-center">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 text-sm">
                      {benefit.name}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Hạn mức: {formatCurrency(benefit.maxAmount)}
                    </p>
                  </div>
                  <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full ml-2">
                    Hoạt động
                  </span>
                </div>
              </div>
            ))}
            {myBenefits.length > 3 && (
              <p className="text-center text-sm text-gray-500 pt-2">
                và {myBenefits.length - 3} gói khác...
              </p>
            )}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">
              Lịch sử sử dụng gần đây
            </h2>
            {myUsageHistory.length > 0 && (
              <span className="text-sm text-gray-600">
                {myUsageHistory.length} đơn
              </span>
            )}
          </div>
          {myUsageHistory.length === 0 ? (
            <div className="text-center py-8">
              <ClockIcon className="mx-auto h-10 w-10 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                Chưa có lịch sử
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Bạn chưa có lịch sử sử dụng phúc lợi
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {myUsageHistory.map((history) => (
              <div
                key={history.id}
                className="border border-gray-200 rounded-lg p-3 hover:border-blue-300 transition-colors"
              >
                <div className="flex justify-between items-center">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 text-sm">
                      {history.benefitName}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-500">{history.date}</span>
                      {getStatusBadge(history.status)}
                    </div>
                  </div>
                  <span className="font-semibold text-blue-600 text-sm ml-2">
                    {formatCurrency(history.amount)}
                  </span>
                </div>
              </div>
            ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

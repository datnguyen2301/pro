import { useState, useEffect, useCallback } from "react";
import {
  GiftIcon,
  CheckCircleIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/outline";
import { useAuth } from "../hooks/useAuth";
import {
  benefitProgramService,
} from "../utils/benefitProgramService";
import type { BenefitType } from "../types";

type MyBenefit = {
  id: string;
  name: string;
  category: string;
  type: BenefitType;
  status: string;
  maxAmount: number;
  usedAmount: number;
  remainingAmount: number;
  startDate: string;
  expiryDate: string;
  description: string;
  coverage?: string[];
  icon: string;
};

export default function EmployeeBenefits() {
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [myBenefits, setMyBenefits] = useState<MyBenefit[]>([]);

  const loadMyBenefits = useCallback(() => {
    if (!user) return;

    const allRegistrations = benefitProgramService.getAllRegistrations();
    const allPrograms = benefitProgramService.getAllPrograms();

    const approvedRegistrations = allRegistrations.filter(
      (reg) => reg.employeeId === user.id && reg.status === "approved"
    );

    const benefits: MyBenefit[] = approvedRegistrations
      .map((reg) => {
        const program = allPrograms.find((p) => p.id === reg.benefitId);
        
        if (!program) {
          return null;
        }

        const categoryMap: Record<string, string> = {
          social_insurance: "Bảo hiểm xã hội",
          health_insurance: "Bảo hiểm y tế",
          life_insurance: "Bảo hiểm nhân thọ",
          education: "Học tập & Đào tạo",
          healthcare: "Chăm sóc sức khỏe",
        };

        const iconMap: Record<string, string> = {
          social_insurance: "🏥",
          health_insurance: "💊",
          life_insurance: "🛡️",
          education: "📚",
          healthcare: "⚕️",
        };

        return {
          id: reg.id,
          name: program.name,
          category: categoryMap[program.type] || program.type,
          type: program.type,
          status: "active",
          maxAmount: reg.amount,
          usedAmount: 0,
          remainingAmount: reg.amount,
          startDate: reg.responseDate || reg.requestDate,
          expiryDate: new Date(new Date(reg.responseDate || reg.requestDate).getTime() + 365 * 24 * 60 * 60 * 1000).toISOString(),
          description: program.description,
          icon: iconMap[program.type] || "🎁",
        };
      })
      .filter((benefit): benefit is MyBenefit => benefit !== null);

    setMyBenefits(benefits);
  }, [user]);

  useEffect(() => {
    loadMyBenefits();

    const handleStorageChange = (e: StorageEvent) => {
      if (
        e.key === "employee_benefit_registrations" || 
        e.key === "benefit_programs_database" ||
        e.key === "benefit_programs_update_trigger"
      ) {
        loadMyBenefits();
      }
    };

    const handleBenefitUpdate = () => {
      loadMyBenefits();
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("benefit-programs-updated", handleBenefitUpdate);

    const interval = setInterval(() => {
      loadMyBenefits();
    }, 2000);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("benefit-programs-updated", handleBenefitUpdate);
      clearInterval(interval);
    };
  }, [loadMyBenefits]);

  const categories = [
    "all",
    ...Array.from(new Set(myBenefits.map((b) => b.category))),
  ];

  const filteredBenefits =
    selectedCategory === "all"
      ? myBenefits
      : myBenefits.filter((b) => b.category === selectedCategory);

  const totalMaxAmount = myBenefits.reduce((sum, b) => sum + b.maxAmount, 0);
  const totalUsedAmount = myBenefits.reduce((sum, b) => sum + b.usedAmount, 0);
  const totalRemainingAmount = myBenefits.reduce(
    (sum, b) => sum + b.remainingAmount,
    0,
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  const calculatePercentage = (used: number, max: number) => {
    return ((used / max) * 100).toFixed(1);
  };

  const getProgressColor = (percentage: number) => {
    if (percentage < 50) return "bg-green-500";
    if (percentage < 80) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Phúc lợi của tôi
          </h1>
          <p className="text-gray-600 mt-1">
            Quản lý và theo dõi các gói phúc lợi của bạn
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">Mã nhân viên</p>
          <p className="text-lg font-semibold text-gray-900">{user?.id}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Tổng giá trị</p>
              <p className="text-2xl font-bold mt-1">
                {formatCurrency(totalMaxAmount)}
              </p>
            </div>
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <GiftIcon className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Còn lại</p>
              <p className="text-2xl font-bold mt-1">
                {formatCurrency(totalRemainingAmount)}
              </p>
            </div>
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <CurrencyDollarIcon className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Đã sử dụng</p>
              <p className="text-2xl font-bold mt-1">
                {formatCurrency(totalUsedAmount)}
              </p>
            </div>
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <ChartBarIcon className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-2 overflow-x-auto pb-2">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
              selectedCategory === category
                ? "bg-blue-600 text-white shadow-md"
                : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
            }`}
          >
            {category === "all" ? "Tất cả" : category}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredBenefits.map((benefit) => {
          const usagePercentage = parseFloat(
            calculatePercentage(benefit.usedAmount, benefit.maxAmount),
          );

          return (
            <div
              key={benefit.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start space-x-3">
                    <div className="text-4xl">{benefit.icon}</div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {benefit.name}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {benefit.category}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    <CheckCircleIcon className="w-3 h-3 mr-1" />
                    Đang hoạt động
                  </span>
                </div>

                <p className="text-sm text-gray-600 mb-4">
                  {benefit.description}
                </p>

                {benefit.coverage && (
                  <div className="mb-4">
                    <p className="text-xs font-medium text-gray-700 mb-2">
                      Bao gồm:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {benefit.coverage.map((item, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-1 rounded-md text-xs bg-blue-50 text-blue-700"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Đã sử dụng</span>
                    <span className="font-semibold text-gray-900">
                      {formatCurrency(benefit.usedAmount)}
                    </span>
                  </div>

                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${getProgressColor(usagePercentage)}`}
                      style={{ width: `${usagePercentage}%` }}
                    ></div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Còn lại</span>
                    <span className="font-semibold text-green-600">
                      {formatCurrency(benefit.remainingAmount)}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-gray-100">
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center">
                        <CalendarIcon className="w-4 h-4 mr-1" />
                        <span>
                          {new Date(benefit.startDate).toLocaleDateString(
                            "vi-VN",
                          )}{" "}
                          -{" "}
                          {new Date(benefit.expiryDate).toLocaleDateString(
                            "vi-VN",
                          )}
                        </span>
                      </div>
                      <span className="font-medium">
                        {usagePercentage}% đã dùng
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex space-x-2">
                  <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                    Sử dụng
                  </button>
                  <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium">
                    <InformationCircleIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredBenefits.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <GiftIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Không có phúc lợi nào
          </h3>
          <p className="text-gray-600">
            Không tìm thấy phúc lợi trong danh mục này
          </p>
        </div>
      )}
    </div>
  );
}

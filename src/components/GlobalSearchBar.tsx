import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../hooks/useApp";
import {
  MagnifyingGlassIcon,
  UserIcon,
  GiftIcon,
  DocumentTextIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import type { Employee, BenefitPackage, BenefitUsage } from "../types";

interface SearchResult {
  type: "employee" | "benefit" | "usage";
  data: Employee | BenefitPackage | BenefitUsage;
  displayText: string;
  subtitle: string;
}

export default function GlobalSearchBar() {
  const { employees, benefitPackages, benefitUsages } = useApp();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const navigate = useNavigate();
  const searchRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    const searchTerm = query.toLowerCase();
    const newResults: SearchResult[] = [];

    employees
      .filter(
        (emp) =>
          emp.fullName.toLowerCase().includes(searchTerm) ||
          emp.email.toLowerCase().includes(searchTerm) ||
          emp.employeeCode.toLowerCase().includes(searchTerm) ||
          emp.department.toLowerCase().includes(searchTerm),
      )
      .slice(0, 3)
      .forEach((emp) => {
        newResults.push({
          type: "employee",
          data: emp,
          displayText: emp.fullName,
          subtitle: `${emp.position} • ${emp.department}`,
        });
      });

    benefitPackages
      .filter(
        (pkg) =>
          pkg.name.toLowerCase().includes(searchTerm) ||
          pkg.description.toLowerCase().includes(searchTerm) ||
          pkg.type.toLowerCase().includes(searchTerm),
      )
      .slice(0, 3)
      .forEach((pkg) => {
        newResults.push({
          type: "benefit",
          data: pkg,
          displayText: pkg.name,
          subtitle: `${pkg.type} • ${pkg.maxAmount.toLocaleString("vi-VN")} VNĐ`,
        });
      });

    benefitUsages
      .filter((usage) => {
        const employee = employees.find((emp) => emp.id === usage.employeeId);
        const benefit = benefitPackages.find(
          (pkg) => pkg.id === usage.benefitPackageId,
        );
        return (
          usage.description.toLowerCase().includes(searchTerm) ||
          employee?.fullName.toLowerCase().includes(searchTerm) ||
          benefit?.name.toLowerCase().includes(searchTerm)
        );
      })
      .slice(0, 3)
      .forEach((usage) => {
        const employee = employees.find((emp) => emp.id === usage.employeeId);
        const benefit = benefitPackages.find(
          (pkg) => pkg.id === usage.benefitPackageId,
        );
        newResults.push({
          type: "usage",
          data: usage,
          displayText: usage.description,
          subtitle: `${employee?.fullName || "N/A"} • ${benefit?.name || "N/A"}`,
        });
      });

    setResults(newResults.slice(0, 10));
  }, [query, employees, benefitPackages, benefitUsages]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    setSelectedIndex(-1);
    setIsOpen(e.target.value.length >= 2);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, -1));
        break;
      case "Enter":
        e.preventDefault();
        if (selectedIndex >= 0 && results[selectedIndex]) {
          handleResultClick(results[selectedIndex]);
        } else if (query.trim()) {
          navigate(`/search?q=${encodeURIComponent(query)}`);
          setIsOpen(false);
        }
        break;
      case "Escape":
        setIsOpen(false);
        setSelectedIndex(-1);
        searchRef.current?.blur();
        break;
    }
  };

  const handleResultClick = (result: SearchResult) => {
    switch (result.type) {
      case "employee":
        navigate("/employees");
        break;
      case "benefit":
        navigate("/benefit-packages");
        break;
      case "usage":
        navigate("/benefit-usage");
        break;
    }
    setQuery("");
    setIsOpen(false);
    searchRef.current?.blur();
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "employee":
        return <UserIcon className="h-4 w-4 text-blue-500" />;
      case "benefit":
        return <GiftIcon className="h-4 w-4 text-green-500" />;
      case "usage":
        return <DocumentTextIcon className="h-4 w-4 text-purple-500" />;
      default:
        return <MagnifyingGlassIcon className="h-4 w-4 text-gray-500" />;
    }
  };

  const clearSearch = () => {
    setQuery("");
    setIsOpen(false);
    setSelectedIndex(-1);
    searchRef.current?.focus();
  };

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleGlobalKeyDown);
    return () => document.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="relative">
        <input
          ref={searchRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => query.length >= 2 && setIsOpen(true)}
          placeholder="Tìm kiếm... (Ctrl+K)"
          className="w-64 pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/90 backdrop-blur-sm transition-all duration-200"
        />
        <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />

        {query && (
          <button
            onClick={clearSearch}
            className="absolute right-3 top-2.5 p-0.5 rounded-full hover:bg-gray-200 transition-colors"
          >
            <XMarkIcon className="h-4 w-4 text-gray-400" />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden">
          {results.length > 0 ? (
            <>
              <div className="p-3 border-b border-gray-100">
                <p className="text-xs text-gray-500 font-medium">
                  {results.length} kết quả cho "{query}"
                </p>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {results.map((result, index) => (
                  <button
                    key={`${result.type}-${result.data.id}`}
                    onClick={() => handleResultClick(result)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors ${
                      index === selectedIndex
                        ? "bg-blue-50 border-r-2 border-blue-500"
                        : ""
                    }`}
                  >
                    <div className="flex-shrink-0">{getIcon(result.type)}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {result.displayText}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {result.subtitle}
                      </p>
                    </div>
                    <div className="flex-shrink-0">
                      <span className="text-xs text-gray-400 capitalize">
                        {result.type === "employee"
                          ? "Nhân viên"
                          : result.type === "benefit"
                            ? "Phúc lợi"
                            : "Yêu cầu"}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
              <div className="p-3 border-t border-gray-100 bg-gray-50">
                <button
                  onClick={() => {
                    navigate(`/search?q=${encodeURIComponent(query)}`);
                    setIsOpen(false);
                  }}
                  className="w-full text-left text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  Xem tất cả kết quả →
                </button>
              </div>
            </>
          ) : query.length >= 2 ? (
            <div className="p-6 text-center">
              <MagnifyingGlassIcon className="h-12 w-12 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">
                Không tìm thấy kết quả cho "{query}"
              </p>
              <button
                onClick={() => {
                  navigate(`/search?q=${encodeURIComponent(query)}`);
                  setIsOpen(false);
                }}
                className="mt-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Tìm kiếm nâng cao
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

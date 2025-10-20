import { Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import { AuthProvider } from "./contexts/AuthContext";
import { AppProvider } from "./contexts/AppContext";
import { NotificationProvider } from "./contexts/NotificationContext";
import { ActivityProvider } from "./contexts/ActivityContext";
import { UIProvider } from "./contexts/UIContext";
import { EmployeeNotificationProvider } from "./contexts/EmployeeNotificationContext";
import { AdminNotificationProvider } from "./contexts/AdminNotificationContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout/Layout";
import EmployeeLayout from "./components/Layout/EmployeeLayout";

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600 font-medium">Đang tải...</p>
      </div>
    </div>
  );
}

const retryImport = <T,>(importFn: () => Promise<T>) => {
  return importFn().catch(() => {
    return importFn();
  });
};

const Login = lazy(() => retryImport(() => import("./pages/Login")));
const Register = lazy(() => retryImport(() => import("./pages/Register")));

const Dashboard = lazy(() => retryImport(() => import("./pages/Dashboard")));
const EmployeeManagement = lazy(() => retryImport(() => import("./pages/EmployeeManagement")));
const BenefitPackageManagement = lazy(() => retryImport(() => import("./pages/BenefitPackageManagement")));
const BenefitUsageManagement = lazy(() => retryImport(() => import("./pages/BenefitUsageManagement")));
const BenefitRequestManagement = lazy(() => retryImport(() => import("./pages/BenefitRequestManagement")));
const Reports = lazy(() => retryImport(() => import("./pages/Reports")));
const Settings = lazy(() => retryImport(() => import("./pages/Settings")));
const SearchManagement = lazy(() => retryImport(() => import("./pages/SearchManagement")));

const EmployeeDashboard = lazy(() => retryImport(() => import("./pages/EmployeeDashboard")));
const EmployeeProfile = lazy(() => retryImport(() => import("./pages/EmployeeProfile")));
const EmployeeBenefits = lazy(() => retryImport(() => import("./pages/EmployeeBenefits")));
const EmployeeBenefitRegistration = lazy(() => retryImport(() => import("./pages/EmployeeBenefitRegistration")));
const EmployeeBenefitHistory = lazy(() => retryImport(() => import("./pages/EmployeeBenefitHistory")));
const EmployeeSettings = lazy(() => retryImport(() => import("./pages/EmployeeSettings")));

function App() {
  return (
    <UIProvider>
      <AuthProvider>
        <AppProvider>
          <NotificationProvider>
            <ActivityProvider>
              <AdminNotificationProvider>
                <EmployeeNotificationProvider>
                  <Suspense fallback={<PageLoader />}>
                    <Routes>
                      <Route path="/login" element={<Login />} />
                      <Route path="/register" element={<Register />} />

                      <Route
                        path="/"
                        element={
                          <ProtectedRoute allowedRoles={["admin", "hr"]}>
                            <Layout />
                          </ProtectedRoute>
                        }
                      >
                        <Route index element={<Dashboard />} />
                        <Route
                          path="employees"
                          element={<EmployeeManagement />}
                        />
                        <Route
                          path="benefit-packages"
                          element={<BenefitPackageManagement />}
                        />
                        <Route
                          path="benefit-usage"
                          element={<BenefitUsageManagement />}
                        />
                        <Route
                          path="benefit-requests"
                          element={<BenefitRequestManagement />}
                        />
                        <Route path="reports" element={<Reports />} />
                        <Route path="settings" element={<Settings />} />
                        <Route path="search" element={<SearchManagement />} />
                      </Route>

                      <Route
                        path="/employee"
                        element={
                          <ProtectedRoute allowedRoles={["employee"]}>
                            <EmployeeLayout />
                          </ProtectedRoute>
                        }
                      >
                        <Route index element={<EmployeeDashboard />} />
                        <Route path="profile" element={<EmployeeProfile />} />
                        <Route
                          path="my-benefits"
                          element={<EmployeeBenefits />}
                        />
                        <Route
                          path="register-benefit"
                          element={<EmployeeBenefitRegistration />}
                        />
                        <Route
                          path="history"
                          element={<EmployeeBenefitHistory />}
                        />
                        <Route path="settings" element={<EmployeeSettings />} />
                      </Route>
                    </Routes>
                  </Suspense>
                </EmployeeNotificationProvider>
              </AdminNotificationProvider>
            </ActivityProvider>
          </NotificationProvider>
        </AppProvider>
      </AuthProvider>
    </UIProvider>
  );
}

export default App;

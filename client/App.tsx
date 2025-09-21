import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import AmbulancesPage from "./pages/Ambulances";
import DoctorsPage from "./pages/Doctors";
import LoginPage from "./pages/Login";
import DashboardPage from "./pages/Dashboard";
import BookingsPage from "./pages/Bookings";
import Layout from "./components/app/Layout";
import { I18nProvider } from "./context/i18n";
import { AuthProvider, useAuth } from "./context/auth";
import { StateProvider } from "./context/state";

const queryClient = new QueryClient();

function ProtectedProviderRoute({ children }: { children: JSX.Element }) {
  const { auth } = useAuth();
  if (!auth.isAuthenticated || auth.role !== "provider") {
    return <Navigate to="/login" replace />;
  }
  return children;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <I18nProvider>
        <AuthProvider>
          <StateProvider>
            <BrowserRouter>
              <Layout>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/ambulances" element={<AmbulancesPage />} />
                  <Route path="/doctors" element={<DoctorsPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/bookings" element={<BookingsPage />} />
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedProviderRoute>
                        <DashboardPage />
                      </ProtectedProviderRoute>
                    }
                  />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Layout>
            </BrowserRouter>
          </StateProvider>
        </AuthProvider>
      </I18nProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

createRoot(document.getElementById("root")!).render(<App />);

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./store";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import CreatePage from "./pages/Create";
import PreviewPage from "./pages/Preview";
import { HelmetProvider } from "react-helmet-async";
import Profile from "./pages/Profile";
import Recent from "./pages/Recent";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import { AuthProvider } from "./components/auth/AuthProvider";
import { useAppSelector } from "./store/hooks";
import AppLayout from "./components/layout/AppLayout";
import Home from "./pages/Home";

const queryClient = new QueryClient();

const ProtectedRoute = () => {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const initialized = useAppSelector((state) => state.auth.initialized);

  // Wait for AuthProvider to finish its first getSession() call
  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
};

const RootRedirect = () => {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const initialized = useAppSelector((state) => state.auth.initialized);

  // Wait for AuthProvider to finish its first getSession() call
  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/home" replace />;
  }

  return <Index />;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const initialized = useAppSelector((state) => state.auth.initialized);

  // Wait for AuthProvider to finish its first getSession() call
  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/home" replace />;
  }

  return <>{children}</>;
};

const App = () => (
  <Provider store={store}>
    <AuthProvider>
      <QueryClientProvider client={queryClient}>
        <HelmetProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                {/* Public routes — no sidebar */}
                <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
                <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />

                {/* Protected routes — AppLayout applied once via ProtectedRoute */}
                <Route element={<ProtectedRoute />}>
                  <Route path="/create" element={<CreatePage />} />
                  <Route path="/preview" element={<PreviewPage />} />
                  <Route path="/preview/:id" element={<PreviewPage />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/recent" element={<Recent />} />
                  <Route path="/home" element={<Home />} />
                </Route>

                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="/" element={<RootRedirect />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </HelmetProvider>
      </QueryClientProvider>
    </AuthProvider>
  </Provider>
);

export default App;


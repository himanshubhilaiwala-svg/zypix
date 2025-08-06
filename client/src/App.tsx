import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/components/auth/auth-provider";
import Home from "@/pages/home";
import AuthPage from "@/pages/auth";
import CustomerDashboard from "@/pages/customer-dashboard";
import PhotographerDashboard from "@/pages/photographer-dashboard";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading Zypix...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      {/* Public routes */}
      <Route path="/auth" component={AuthPage} />
      
      {/* Protected routes */}
      {isAuthenticated ? (
        <>
          {user?.role === 'customer' ? (
            <>
              <Route path="/" component={CustomerDashboard} />
              <Route path="/dashboard" component={CustomerDashboard} />
            </>
          ) : user?.role === 'photographer' ? (
            <>
              <Route path="/" component={PhotographerDashboard} />
              <Route path="/dashboard" component={PhotographerDashboard} />
            </>
          ) : (
            <Route path="/" component={Home} />
          )}
        </>
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/login" component={AuthPage} />
          <Route path="/register" component={AuthPage} />
        </>
      )}
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Router />
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;

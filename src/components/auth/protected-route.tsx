import { Navigate } from "react-router";
import { useAuth } from "@/contexts";
import type { Actions, Subjects } from "@/casl/ability";

interface ProtectedRouteProps {
  children: React.ReactNode;
  action?: Actions;
  subject?: Subjects;
}

export function ProtectedRoute({ children, action, subject }: ProtectedRouteProps) {
  const { user, ability, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  if (action && subject && !ability.can(action, subject)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

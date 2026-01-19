import { useState, useEffect, useCallback } from "react";
import { storage, type User } from "@/lib/storage";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const checkAuth = useCallback(() => {
    const isAuth = storage.isAuthenticated();
    const storedUser = storage.getUser();
    
    setIsAuthenticated(isAuth);
    setUser(isAuth ? storedUser : null);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const logout = useCallback(() => {
    storage.logout();
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  const refreshUser = useCallback(() => {
    const storedUser = storage.getUser();
    setUser(storedUser);
  }, []);

  return {
    user,
    isLoading,
    isAuthenticated,
    logout,
    refreshUser,
    checkAuth,
  };
}

export default useAuth;

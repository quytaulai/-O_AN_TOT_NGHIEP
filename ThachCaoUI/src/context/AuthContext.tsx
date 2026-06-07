import React, { createContext, useContext, useState, ReactNode } from 'react';

type UserRole = 'homeowner' | 'worker' | null;
type UserInfo = { id: string; name: string; email: string; phone: string; avatar: string } | null;

interface AuthContextType {
  role: UserRole;
  user: UserInfo;
  token: string | null;
  isAuthenticated: boolean;
  login: (role: 'homeowner' | 'worker', userData: NonNullable<UserInfo>, token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  role: null, user: null, token: null, isAuthenticated: false,
  login: () => {}, logout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<UserRole>(null);
  const [user, setUser] = useState<UserInfo>(null);
  const [token, setToken] = useState<string | null>(null);

  const login = (r: 'homeowner' | 'worker', u: NonNullable<UserInfo>, t: string) => {
    setRole(r); setUser(u); setToken(t);
  };
  const logout = () => { setRole(null); setUser(null); setToken(null); };

  return (
    <AuthContext.Provider value={{ role, user, token, isAuthenticated: !!token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

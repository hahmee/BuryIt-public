'use client';

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo
} from 'react';
import { useQuery, gql } from '@urql/next';
import { useRouter } from 'next/navigation';

// GraphQL Query
const ME_QUERY = gql`
  query Me {
    me {
      id
      email
      nickname
      role
    }
  }
`;

export interface User {
  id: string;
  email?: string;
  nickname: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  logout: () => Promise<void>;
  refetch: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [loggedOut, setLoggedOut] = useState(false);

  const [{ data, fetching, error }, reexecuteQuery] = useQuery({
    query: ME_QUERY,
    requestPolicy: 'cache-and-network'
  });

  // 401 에러면 user는 null, 로그아웃 상태면 null
  const user: User | null = useMemo(() => {
    if (loggedOut) return null;
    if (error || !data?.me) return null;
    return data.me as User;
  }, [data, error, loggedOut]);

  const logout = useCallback(async () => {
    setIsLoggingOut(true);
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
      // 즉시 로그아웃 상태로 변경
      setLoggedOut(true);
      // 페이지 이동
      router.push('/');
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  }, [router]);

  const refetch = useCallback(() => {
    setLoggedOut(false); // refetch 시 로그아웃 상태 초기화
    reexecuteQuery({ requestPolicy: 'network-only' });
  }, [reexecuteQuery]);

  const value = useMemo(
    () => ({
      user,
      isLoading: fetching || isLoggingOut,
      isAuthenticated: !!user,
      logout,
      refetch
    }),
    [user, fetching, isLoggingOut, logout, refetch]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

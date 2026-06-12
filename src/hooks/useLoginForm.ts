import { useState, useCallback } from 'react';

export interface UseLoginFormReturn {
  identity: string;
  password: string;
  showPassword: boolean;
  rememberMe: boolean;
  isLoading: boolean;
  isSuccess: boolean;
  setIdentity: (v: string) => void;
  setPassword: (v: string) => void;
  setRememberMe: (v: boolean) => void;
  togglePassword: () => void;
  handleSubmit: (e: React.FormEvent) => void;
}

export function useLoginForm(onSuccess?: () => void): UseLoginFormReturn {
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const togglePassword = useCallback(() => setShowPassword((p) => !p), []);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        onSuccess?.();
      }, 1000);
    }, 2000);
  }, [onSuccess]);

  return {
    identity, password, showPassword, rememberMe,
    isLoading, isSuccess,
    setIdentity, setPassword, setRememberMe,
    togglePassword, handleSubmit,
  };
}

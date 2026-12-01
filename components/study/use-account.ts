"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ACCOUNT_EVENT,
  currentAccount,
  emptyProgress,
  loadProgress,
  logoutAccount,
  type Progress,
  type PublicAccount,
} from "@/lib/account";

export function useAccount() {
  const [ready, setReady] = useState(false);
  const [account, setAccount] = useState<PublicAccount | null>(null);
  const [progress, setProgress] = useState<Progress>(emptyProgress());

  const reload = useCallback(() => {
    const next = currentAccount();
    setAccount(next);
    setProgress(next ? loadProgress(next.id) : emptyProgress());
    setReady(true);
  }, []);

  useEffect(() => {
    reload();
    const onChange = () => reload();
    window.addEventListener(ACCOUNT_EVENT, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(ACCOUNT_EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, [reload]);

  const logout = useCallback(() => {
    logoutAccount();
    reload();
  }, [reload]);

  return { ready, account, progress, logout, reload };
}

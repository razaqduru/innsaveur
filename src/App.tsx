import { useEffect } from "react";
import AppRouter from "@/routes/AppRouter";
import { authService } from "@/services/auth/auth.service";
import { useAuthStore } from "@/store/auth.store";

export default function App() {
  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      const store = useAuthStore.getState();
      const token = localStorage.getItem("innsaveur-access-token");

      if (!token) {
        store.logout();
        return;
      }

      store.setLoading(true);

      try {
        const user = await authService.getCurrentUser();

        if (
          !cancelled &&
          localStorage.getItem("innsaveur-access-token") === token
        ) {
          useAuthStore.getState().setAuth(user, token);
        }
      } catch {
        if (!cancelled) {
          useAuthStore.getState().logout();
        }
      } finally {
        if (!cancelled) {
          useAuthStore.getState().setLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      cancelled = true;
    };
  }, []);

  return <AppRouter />;
}

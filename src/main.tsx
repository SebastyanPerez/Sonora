import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

import { AuthProvider } from "./contexts/AuthContext";
import { UiPreferencesProvider } from "./hooks/useLocalPreferences";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutos en caché (0ms al volver a una vista)
      gcTime: 15 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <UiPreferencesProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </UiPreferencesProvider>
  </QueryClientProvider>
);

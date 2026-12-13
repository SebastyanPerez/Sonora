import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

import { AuthProvider } from "./contexts/AuthContext";
import { UiPreferencesProvider } from "./hooks/useLocalPreferences";

createRoot(document.getElementById("root")!).render(
  <UiPreferencesProvider>
    <AuthProvider>
      <App />
    </AuthProvider>
  </UiPreferencesProvider>
);

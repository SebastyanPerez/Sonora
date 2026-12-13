import * as React from "react";
import { Toaster as Sonner, ToasterProps } from "sonner";
import { useLocalPreferences } from "../../hooks/useLocalPreferences";

const Toaster = ({ ...props }: ToasterProps) => {
  const { preferences } = useLocalPreferences();

  return (
    <Sonner
      theme={preferences.lightMode ? "light" : "dark"}
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };

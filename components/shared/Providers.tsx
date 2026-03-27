"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "react-hot-toast";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#1C3D2E",
            color: "#F8F5F0",
            borderRadius: "12px",
            fontSize: "14px",
          },
          success: {
            iconTheme: {
              primary: "#B8963E",
              secondary: "#1C3D2E",
            },
          },
          error: {
            style: {
              background: "#7f1d1d",
              color: "#fef2f2",
            },
          },
        }}
      />
    </SessionProvider>
  );
}

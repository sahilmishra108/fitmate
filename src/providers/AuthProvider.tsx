"use client";

import { ClerkProvider } from "@clerk/nextjs";

// Clerk sign-in and account screens, styled to match Fitmate.
const appearance = {
  variables: {
    colorPrimary: "#18cef2",
    colorTextOnPrimaryBackground: "#0a0c14",
    colorBackground: "#111827",
    colorInputBackground: "#0a0c14",
    colorInputText: "#f2f2f2",
    colorText: "#f2f2f2",
    colorTextSecondary: "#94a3b8",
    colorNeutral: "#f2f2f2",
    borderRadius: "0.75rem",
  },
};

function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY!}
      appearance={appearance}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
    >
      {children}
    </ClerkProvider>
  );
}

export default AuthProvider;

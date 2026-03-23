"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppDispatch } from "@/store/hooks";
import { fetchProfile } from "@/store/slices/authSlice";
import { getCurrentUser } from "@/lib/auth";
import { useToast } from "@/context/ToastProvider";
import { useSidebar } from "@/context/SidebarProvider";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const { showSuccess, showError } = useToast();
  const { closeAuthModal } = useSidebar();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    const handleCallback = async () => {
      if (!isMounted.current) return;

      try {
        // Backend redirects here after OAuth with query params
        const success = searchParams.get("success");
        const errorParam = searchParams.get("error");
        const newUser = searchParams.get("new_user");
        const emailBound = searchParams.get("email_bound");

        // Check for errors first
        if (errorParam) {
          const errorMessage = getErrorMessage(errorParam);
          setError(errorMessage);
          showError("Error", errorMessage);
          setLoading(false);

          // Redirect after a delay
          setTimeout(() => {
            if (isMounted.current) router.push("/");
          }, 3000);
          return;
        }

        // Check if authentication was successful
        if (success === "true") {
          // Backend has set HTTP-only cookie, fetch user profile
          try {
            // Fetch user from backend using cookie auth
            const user = await getCurrentUser();

            if (!isMounted.current) return;

            if (user) {
              // Fetch full profile via Redux (if needed)
              await dispatch(fetchProfile()).unwrap();

              if (!isMounted.current) return;

              // Show success message
              if (newUser === "true") {
                showSuccess(
                  "Welcome!",
                  "Account created successfully. Welcome to OK777!"
                );
              } else {
                showSuccess("Success", "Successfully logged in with Google!");
              }

              // Close auth modal explicitly
              closeAuthModal();

              // Small delay to ensure modal closes before redirect
              setTimeout(() => {
                if (isMounted.current) {
                  router.push("/");
                }
              }, 100);
            } else {
              throw new Error("User not found after authentication");
            }
          } catch (err) {
            if (!isMounted.current) return;
            console.error("Error fetching user after OAuth:", err);
            setError(
              "Failed to fetch user profile. Please try logging in again."
            );
            showError("Error", "Failed to fetch user profile");
            setLoading(false);
            setTimeout(() => {
              if (isMounted.current) router.push("/");
            }, 3000);
          }
        } else {
          // No success parameter - redirect to home
          if (!isMounted.current) return;
          setLoading(false);
          // If no OAuth params, just redirect to home
          const hasParams = searchParams.toString().length > 0;
          if (!hasParams) {
            router.push("/");
          }
        }
      } catch (err) {
        if (!isMounted.current) return;
        console.error("OAuth callback error:", err);
        const errorMessage =
          err instanceof Error ? err.message : "Authentication failed";
        setError(errorMessage);
        showError("Error", errorMessage);
        setLoading(false);
        setTimeout(() => {
          if (isMounted.current) router.push("/");
        }, 3000);
      }
    };

    handleCallback();
  }, [searchParams, dispatch, router, showSuccess, showError, closeAuthModal]);

  const getErrorMessage = (error: string): string => {
    switch (error) {
      case "oauth_failed":
        return "OAuth authentication failed. Please try again.";
      case "email_not_verified":
        return "Your Google email is not verified. Please verify your email and try again.";
      default:
        return "An error occurred during authentication. Please try again.";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-mirage">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-dodger-blue mx-auto mb-4"></div>
          <p className="text-white text-lg">Processing Google login...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-mirage flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-6 mb-4">
            <h2 className="text-red-400 text-xl font-bold mb-2">
              Authentication Failed
            </h2>
            <p className="text-red-300 mb-4">{error}</p>
            <button
              onClick={() => router.push("/")}
              className="bg-dodger-blue text-white px-6 py-2 rounded-lg hover:bg-dodger-blue/80 transition-colors"
            >
              Return to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-mirage flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-dodger-blue mx-auto mb-4"></div>
        <p className="text-white text-lg">Redirecting...</p>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useScrollLock } from "@/hooks/useScrollLock";
import { useMobileDetection } from "@/hooks/useMobileDetection";
import { throttle } from "@/lib/throttle-debounce";
import {
  signupUser,
  loginUser,
  fetchProfile,
  googleLogin,
  tonLogin,
  metamaskLogin,
  trustWalletLogin,
} from "@/store/slices/authSlice";
import { API_BASE_URL, SignupRequest } from "@/lib/api";
import { Eye, EyeOff, ChevronDown, Loader } from "lucide-react";
import { CloseButton } from "@/components/ui/button";
import { useSidebar } from "../../context/SidebarProvider";
import { cn } from "@/lib/utils";
import { useI18n } from "@/context/I18nProvider";
import { useToast } from "@/context/ToastProvider";
import {
  validateEmail,
  validatePassword,
  validateReferralCode,
} from "@/lib/validation";
import { metaMaskService } from "@/lib/metamask";
import { trustWalletService } from "@/lib/trustwallet";
import TelegramLogin from "../auth/TelegramLogin";
import { useTonAuth } from "@/hooks/useTonAuth";
import { TonAuthService } from "@/lib/tonAuthService";

import "./style.css";
import { TDButton } from "../ui";
import TonIcon from "../ui/icons/TONIcon";
import GoogleIcon from "../ui/icons/GoogleIcon";
import MetamaskIcon from "../ui/icons/MetamaskIcon";

interface SocialButtonProps {
  icon: React.ReactNode;
  onClick?: () => void;
}

const SocialButton = ({ icon, onClick }: SocialButtonProps) => (
  <div
    onClick={(e) => {
      e.preventDefault();
      e.stopPropagation();
      if (onClick) {
        onClick();
      }
    }}
    className="flex h-9 w-9 items-center justify-center text-casper rounded-lg bg-white-4 backdrop-blur-[32px] transition-colors hover:bg-white-8 cursor-pointer"
    style={{
      boxShadow: "0 1px 0 0 rgba(255, 255, 255, 0.16) inset",
    }}
  >
    <span>{icon}</span>
  </div>
);

const TrustWalletIcon = () => (
  <svg width="25" height="24" viewBox="0 0 16 16" fill="none">
    <path
      d="M7.5 14.5554C3.51622 12.6038 1.9815 9.29679 1.98145 7.51141V3.14716L7.5 1.35419V14.5554Z"
      fill="currentColor"
      stroke="currentColor"
      className="text-casper"
    />
    <g style={{ mixBlendMode: "luminosity" }}>
      <path
        d="M14.5184 2.78533L8 0.666687V15.3334C12.656 13.3776 14.5184 9.6295 14.5184 7.51131V2.78533Z"
        fill="url(#paint0_linear_trust)"
      />
    </g>
    <defs>
      <linearGradient
        id="paint0_linear_trust"
        x1="12.7869"
        y1="-0.360368"
        x2="7.86282"
        y2="15.133"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="var(--tw-color-border-light)" />
        <stop offset="1" stopColor="var(--tw-color-border-dark)" />
      </linearGradient>
    </defs>
  </svg>
);

const TelegramIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-.14.05-.22.08-1.01.66-2.74 1.86-3.82 2.51-.34.2-.65.3-.99.3-.33 0-.96-.2-1.43-.36-.58-.2-1.04-.31-1-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"
      fill="currentColor"
      className="text-casper"
    />
  </svg>
);

/**
 * Helper function to get and clear redirect path from sessionStorage
 */
function getAndClearRedirect(): string | null {
  if (typeof window === "undefined") return null;
  const redirectPath = sessionStorage.getItem("auth_redirect");
  if (redirectPath) {
    sessionStorage.removeItem("auth_redirect");
  }
  return redirectPath;
}

export default function AuthModal() {
  const {
    isAuthModalOpen,
    toggleAuthModal,
    closeAuthModal,
    authModalInitialTab,
  } = useSidebar();
  const { t } = useI18n();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { signupStatus, isAuthenticated } = useAppSelector(
    (state) => state.auth
  );
  const { showSuccess, showError, showWarning } = useToast();
  const tonAuth = useTonAuth();
  const [isLogin, setIsLogin] = useState(authModalInitialTab);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(true);
  const [agreedToNotifications, setAgreedToNotifications] = useState(true);
  const [showReferral, setShowReferral] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isMetaMaskLoading, setIsMetaMaskLoading] = useState(false);
  const [isTrustWalletLoading, setIsTrustWalletLoading] = useState(false);
  const [isTelegramLoading, setIsTelegramLoading] = useState(false);
  const [isTonLoading, setIsTonLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isMobileKeyboardOpen, setIsMobileKeyboardOpen] = useState(false);
  const isMobile = useMobileDetection();

  // 使用统一的滚动锁定管理 - PC端和移动端都需要锁定
  useScrollLock({
    isLocked: isAuthModalOpen,
    isMobile,
    useLayout: true, // 使用 useLayoutEffect 确保优先执行
  });

  // Update isLogin when authModalInitialTab changes
  useEffect(() => {
    setIsLogin(authModalInitialTab);
  }, [authModalInitialTab]);

  // Close modal when user becomes authenticated (e.g., after Google OAuth redirect)
  useEffect(() => {
    if (isAuthenticated && isAuthModalOpen) {
      closeAuthModal();
    }
  }, [isAuthenticated, isAuthModalOpen, closeAuthModal]);

  // Handle mobile keyboard detection
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleResize = () => {
      const initialViewportHeight =
        window.visualViewport?.height || window.innerHeight;
      const currentViewportHeight =
        window.visualViewport?.height || window.innerHeight;
      const heightDifference = initialViewportHeight - currentViewportHeight;

      // If viewport height decreased significantly, keyboard is likely open
      setIsMobileKeyboardOpen(heightDifference > 150);
    };

    const handleVisualViewportChange = () => {
      if (window.visualViewport) {
        const heightDifference =
          window.innerHeight - window.visualViewport.height;
        setIsMobileKeyboardOpen(heightDifference > 150);
      }
    };

    // 使用节流函数优化 resize 事件处理
    const throttledResize = throttle(handleResize, 200);

    // Listen for viewport changes
    if (window.visualViewport) {
      window.visualViewport.addEventListener(
        "resize",
        handleVisualViewportChange
      );
    }
    window.addEventListener("resize", throttledResize);

    return () => {
      if (window.visualViewport) {
        window.visualViewport.removeEventListener(
          "resize",
          handleVisualViewportChange
        );
      }
      window.removeEventListener("resize", throttledResize);
      throttledResize.cancel();
    };
  }, []);

  const login = async () => {
    // Clear previous errors
    setErrors({});

    // Validate form
    const emailValidation = validateEmail(email);
    const passwordValidation = validatePassword(password);

    if (!emailValidation.isValid || !passwordValidation.isValid) {
      const newErrors: Record<string, string> = {};
      if (!emailValidation.isValid) newErrors.email = emailValidation.message!;
      if (!passwordValidation.isValid)
        newErrors.password = passwordValidation.message!;
      setErrors(newErrors);
      return;
    }

    try {
      setIsSubmitting(true);
      const result = await dispatch(loginUser({ email, password })).unwrap();
      // After login, fetch current profile
      try {
        await dispatch(fetchProfile()).unwrap();
      } catch {}
      // Use backend response message if available, otherwise use fallback
      const successMessage = result?.message || "Login succeeded!";
      showSuccess("Success", successMessage);
      toggleAuthModal();

      // Check for redirect path from sessionStorage and navigate to the original destination
      const redirectPath = getAndClearRedirect();
      if (redirectPath) {
        // Small delay to ensure modal closes before redirect
        setTimeout(() => {
          router.push(redirectPath);
        }, 100);
      }
    } catch (err) {
      // Always try to extract the backend error message
      let errorMessage = "An error occurred";

      if (typeof err === "string") {
        errorMessage = err;
      } else if (err && typeof err === "object") {
        // Try to extract from various possible locations
        if ("message" in err && typeof err.message === "string") {
          errorMessage = err.message;
        } else if (
          "response" in err &&
          err.response &&
          typeof err.response === "object"
        ) {
          const response = err.response as any;
          if (response.data && response.data.message) {
            errorMessage = response.data.message;
          } else if (response.data && response.data.error) {
            errorMessage = response.data.error;
          }
        }
      }

      showError("Error", errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setIsGoogleLoading(true);

      // Backend-handled OAuth: Simply redirect to backend OAuth endpoint
      // The backend will handle the entire OAuth flow and redirect back
      const { loginWithGoogle } = await import("@/lib/auth");
      loginWithGoogle();

      // Note: setIsGoogleLoading(false) is not called here because we're redirecting
      // The loading state will be reset when the component unmounts
    } catch (err) {
      console.error("Google login failed:", err);
      const message =
        err instanceof Error ? err.message : "Google login failed";
      showError("Error", "Google login failed: " + message);
      setIsGoogleLoading(false);
    }
  };

  const handleMetaMaskLogin = async () => {
    try {
      setIsMetaMaskLoading(true);

      // Wait for MetaMask to be available (handles async injection)
      const isAvailable = await metaMaskService.waitForMetaMask(3000);

      if (!isAvailable) {
        // Final check - maybe it's available but didn't pass strict checks
        const isAvailableFinal = metaMaskService.isMetaMaskAvailable();

        if (!isAvailableFinal) {
          showError(
            "MetaMask Not Found",
            "MetaMask is not installed or not available. Please ensure MetaMask extension is enabled and refresh the page. Check the browser console for details."
          );
          setIsMetaMaskLoading(false);
          return;
        }
      }

      // Use Redux thunk for MetaMask login
      const result = await dispatch(metamaskLogin()).unwrap();

      // Small delay to ensure token is set in API service
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Fetch full profile after login
      try {
        await dispatch(fetchProfile()).unwrap();
      } catch (profileError) {
        console.warn(
          "Failed to fetch profile after MetaMask login, but login was successful:",
          profileError
        );
        // Don't throw - login was successful, profile fetch can fail
      }

      showSuccess("Success", "Successfully logged in with MetaMask!");

      // Close the auth modal
      toggleAuthModal();

      // Check for redirect path from sessionStorage and navigate to the original destination
      const redirectPath = getAndClearRedirect();
      if (redirectPath) {
        setTimeout(() => {
          router.push(redirectPath);
        }, 100);
      }
    } catch (err: any) {
      console.error("🦊 MetaMask login failed:", err);
      showError("Login Failed", err || "Failed to login with MetaMask");
    } finally {
      setIsMetaMaskLoading(false);
    }
  };

  const handleTrustWalletLogin = async () => {
    try {
      setIsTrustWalletLoading(true);

      // Wait for Trust Wallet to be available (handles async injection)
      const isAvailable = await trustWalletService.waitForTrustWallet();

      if (!isAvailable) {
        showError(
          "Error",
          "Trust Wallet is not installed or not available. Please install Trust Wallet extension. If you have multiple wallets installed, please ensure Trust Wallet is enabled."
        );
        setIsTrustWalletLoading(false);
        return;
      }

      // Dispatch Trust Wallet login thunk
      const result = await dispatch(trustWalletLogin()).unwrap();

      // Fetch user profile after successful login
      await dispatch(fetchProfile());

      showSuccess("Success", "Successfully logged in with Trust Wallet!");

      // Close the auth modal
      toggleAuthModal();

      // Check for redirect path from sessionStorage and navigate to the original destination
      const redirectPath = getAndClearRedirect();
      if (redirectPath) {
        setTimeout(() => {
          router.push(redirectPath);
        }, 100);
      }
    } catch (err: any) {
      console.error("🔷 Trust Wallet login failed:", err);
      showError("Login Failed", err || "Failed to login with Trust Wallet");
    } finally {
      setIsTrustWalletLoading(false);
    }
  };

  const handleTonLogin = async () => {
    try {
      setIsTonLoading(true);

      // Connect wallet if not connected
      // connect() now returns the wallet address directly, so we don't need to rely on state
      let walletAddress = tonAuth.address;

      if (!tonAuth.isConnected || !walletAddress) {
        // connect() returns the wallet address directly
        walletAddress = await tonAuth.connect();
      }

      // Request nonce from backend
      const nonce = await TonAuthService.requestNonce(walletAddress);

      // Create message to sign
      const message = `Sign this message to authenticate: ${nonce}`;

      // Sign message with TON wallet
      // Pass the wallet address to signMessage since state might not be updated yet
      const signResult = await tonAuth.signMessage(message, walletAddress);
      if (!signResult) {
        throw new Error("Failed to sign message");
      }

      // Use Redux thunk for TON authentication (this will update Redux state properly)
      const result = await dispatch(
        tonLogin({
          address: walletAddress,
          signature: signResult.signature,
          message: signResult.message || message,
          walletStateInit: signResult.walletStateInit,
        })
      ).unwrap();

      // Small delay to ensure token is set in API service
      await new Promise((resolve) => setTimeout(resolve, 100));

      // Fetch user profile after successful login
      try {
        await dispatch(fetchProfile()).unwrap();
      } catch (profileError) {
        console.warn(
          "Failed to fetch profile after TON login, but login was successful:",
          profileError
        );
        // Don't throw - login was successful, profile fetch can fail
      }

      showSuccess("Success", "Successfully logged in with TON wallet!");

      // Close the auth modal
      toggleAuthModal();

      // Check for redirect path from sessionStorage and navigate to the original destination
      const redirectPath = getAndClearRedirect();
      if (redirectPath) {
        setTimeout(() => {
          router.push(redirectPath);
        }, 100);
      }
    } catch (err: any) {
      console.error("💎 TON login failed:", err);
      showError(
        "Login Failed",
        err.message || "Failed to login with TON wallet"
      );
    } finally {
      setIsTonLoading(false);
    }
  };

  const handleTelegramLogin = () => {
    setIsTelegramLoading(true);

    // Redirect to Telegram login widget
    const telegramLoginUrl = `https://oauth.telegram.org/auth?bot_id=8335171732&origin=${encodeURIComponent(window.location.origin)}&return_to=${encodeURIComponent(`${process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://api.ok777.io"}/auth/telegram/callback`)}`;
    window.location.href = telegramLoginUrl;
  };

  const register = async () => {
    // Clear previous errors
    setErrors({});

    // Validate form
    const emailValidation = validateEmail(email);
    const passwordValidation = validatePassword(password);
    const referralValidation = validateReferralCode(referralCode);

    if (
      !emailValidation.isValid ||
      !passwordValidation.isValid ||
      !referralValidation.isValid
    ) {
      const newErrors: Record<string, string> = {};
      if (!emailValidation.isValid) newErrors.email = emailValidation.message!;
      if (!passwordValidation.isValid)
        newErrors.password = passwordValidation.message!;
      if (!referralValidation.isValid)
        newErrors.referralCode = referralValidation.message!;
      setErrors(newErrors);
      return;
    }

    if (!agreedToTerms) {
      showWarning("Warning", "Please agree to the User Agreement");
      return;
    }

    try {
      setIsSubmitting(true);
      const payload: SignupRequest = {
        email,
        password,
        referralCode: referralCode || undefined,
      };
      const result = await dispatch(signupUser(payload)).unwrap();
      // Fetch profile after signup to get complete user data
      try {
        await dispatch(fetchProfile()).unwrap();
      } catch (profileError) {
        console.warn(
          "Failed to fetch profile after signup (non-critical):",
          profileError
        );
        // Don't fail the signup if profile fetch fails - user is already authenticated
      }
      // Use backend response message if available, otherwise use fallback
      const successMessage =
        result?.message ||
        "Signup succeeded! Please check your email for verification code.";
      showSuccess("Success", successMessage);
      // Close modal after a short delay to allow state to update
      setTimeout(() => {
        toggleAuthModal();

        // Check for redirect path from sessionStorage and navigate to the original destination
        const redirectPath = getAndClearRedirect();
        if (redirectPath) {
          router.push(redirectPath);
        }
      }, 100);
    } catch (err) {
      // Always try to extract the backend error message
      let errorMessage = "An error occurred";

      if (typeof err === "string") {
        errorMessage = err;
      } else if (err && typeof err === "object") {
        // Try to extract from various possible locations
        if ("message" in err && typeof err.message === "string") {
          errorMessage = err.message;
        } else if (
          "response" in err &&
          err.response &&
          typeof err.response === "object"
        ) {
          const response = err.response as any;
          if (response.data && response.data.message) {
            errorMessage = response.data.message;
          } else if (response.data && response.data.error) {
            errorMessage = response.data.error;
          }
        }
      }

      showError("Error", errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (isAuthModalOpen) {
      setShouldRender(true);
      const timer = setTimeout(() => setIsVisible(true), 10);
      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
      const timer = setTimeout(() => setShouldRender(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isAuthModalOpen]);

  if (!shouldRender) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 z-[9999] flex justify-center overflow-hidden",
        isMobileKeyboardOpen ? "items-start pt-4" : "items-end sm:items-center"
      )}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-mirage-73" />

      {/* Modal */}
      <div
        className={cn(
          "relative w-full max-w-[740px] flex justify-center items-center modal-content-scroll transform transition-all duration-300 ease-out",
          // Mobile: adjust height and positioning when keyboard is open
          isMobileKeyboardOpen
            ? "h-auto max-h-[calc(100vh-2rem)]"
            : "h-full max-h-screen",
          isVisible ? "translate-y-0" : "translate-y-full sm:translate-y-8"
        )}
      >
        {/* Desktop Layout */}
        <div className="hidden md:flex w-full h-[670px] rounded-[14px] overflow-hidden bg-mirage-54 backdrop-blur-[32px]">
          {/* Left Side - Branding */}
          <div className="flex-1 relative">
            {/* Background Image with Gradient Overlay */}
            <div
              className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-mirage"
              style={{
                backgroundImage: "url('/images/auth/auth-back.png')",
                backgroundSize: "100% 100%",
                backgroundRepeat: "no-repeat",
                backgroundPosition: "center",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-mirage/90" />

            {/* Bull Character and Text */}
            <div className="relative z-10 flex flex-col items-center justify-between h-full p-8 pt-16">
              {/* Logo/3D Character placeholder */}
              <div className="w-[115px] h-14 rounded-lg flex items-center justify-center"></div>

              {/* Welcome Text */}
              <div className="text-center">
                <h1 className="font-black text-[32px] text-gallery leading-none mb-2">
                  WELCOME
                </h1>
                <h2 className="font-black text-[32px] text-gallery leading-none mb-2">
                  BONUS
                </h2>
                <h3 className="font-black text-[32px] text-gallery leading-none mb-4">
                  UP TO 590%
                </h3>
                <p className="text-casper text-base font-medium">
                  + 225 Free Spins
                </p>
              </div>
            </div>
          </div>

          {/* Right Side - Form */}
          <div className="flex-1 flex flex-col p-6 overflow-y-auto modal-content-scroll">
            <div className="flex justify-end mb-6">
              <CloseButton onClick={toggleAuthModal} />
            </div>

            {/* Tab Switcher */}
            <div className="flex rounded-xl p-1 mb-6">
              <div
                onClick={() => setIsLogin(true)}
                className={`flex-1 py-4 px-3 text-sm font-bold text-center transition-colors cursor-pointer ${
                  isLogin
                    ? "text-gallery border-b-2 border-dodger-blue"
                    : "text-casper"
                }`}
              >
                <span>{t("auth.login")}</span>
              </div>
              <div
                onClick={() => setIsLogin(false)}
                className={`flex-1 py-4 px-3 text-center text-sm font-bold transition-colors cursor-pointer ${
                  !isLogin
                    ? "text-gallery border-b-2 border-dodger-blue"
                    : "text-casper"
                }`}
              >
                <span>{t("auth.register")}</span>
              </div>
            </div>

            {/* Form */}
            <div className="flex-1 flex flex-col">
              {/* Email Input */}
              <div className="mb-4">
                <div className="relative">
                  <div className="absolute -top-2 left-2 z-10 px-1 bg-gradient-to-b from-mirage to-deep-blue">
                    <span className="text-xs text-polo-blue">
                      {t("auth.usernameEmail")}
                    </span>
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      // Clear error when user starts typing
                      if (errors.email) {
                        setErrors((prev) => ({ ...prev, email: "" }));
                      }
                    }}
                    placeholder={t("auth.userEmailPlaceholder")}
                    className={`w-full h-12 px-4 pt-2 bg-deep-blue border rounded-xl text-white placeholder-blue-bayoux text-sm focus:outline-none ${
                      errors.email
                        ? "border-red-500"
                        : "border-blue-bayoux focus:border-dodger-blue"
                    }`}
                  />
                  {errors.email && (
                    <p className="text-red-400 text-xs mt-1">{errors.email}</p>
                  )}
                </div>
              </div>

              {/* Password Input */}
              <div className="mb-4">
                <div className="relative">
                  <div className="absolute -top-2 left-2 z-10 px-1 bg-gradient-to-b from-mirage to-deep-blue">
                    <span className="text-xs text-polo-blue">
                      <span>{t("auth.password")}</span>
                    </span>
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      // Clear error when user starts typing
                      if (errors.password) {
                        setErrors((prev) => ({ ...prev, password: "" }));
                      }
                    }}
                    placeholder={
                      !isLogin && password
                        ? "✱ ✱ ✱ ✱ ✱ ✱ ✱ ✱"
                        : t("auth.passPlaceholder")
                    }
                    className={`w-full h-12 px-4 pt-2 pr-12 bg-deep-blue rounded-xl text-sm focus:outline-none ${
                      errors.password
                        ? "border-red-500 text-white"
                        : !isLogin && password
                          ? "border-2 border-dodger-blue text-white"
                          : "border border-blue-bayoux text-white placeholder-blue-bayoux"
                    }`}
                  />
                  <div
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer"
                  >
                    <span>
                      {showPassword ? (
                        <Eye size={20} className="text-blue-bayoux" />
                      ) : (
                        <EyeOff size={20} className="text-blue-bayoux" />
                      )}
                    </span>
                  </div>
                  {errors.password && (
                    <p className="text-red-400 text-xs mt-1">
                      {errors.password}
                    </p>
                  )}
                </div>
              </div>

              {/* Forgot Password / Referral Code */}
              {isLogin ? (
                <div className="mb-6">
                  <div className="text-dodger-blue text-sm font-bold cursor-pointer">
                    <span>{t("auth.forgotPassword")}</span>
                  </div>
                </div>
              ) : (
                <div className="mb-4">
                  <div
                    onClick={() => setShowReferral(!showReferral)}
                    className="flex items-center text-dodger-blue text-sm font-bold cursor-pointer"
                  >
                    <span>{t("auth.referralPlaceholder")}</span>
                    <ChevronDown size={20} className="ml-1" />
                  </div>
                  {showReferral && (
                    <div>
                      <input
                        type="text"
                        value={referralCode}
                        onChange={(e) => {
                          setReferralCode(e.target.value);
                          // Clear error when user starts typing
                          if (errors.referralCode) {
                            setErrors((prev) => ({
                              ...prev,
                              referralCode: "",
                            }));
                          }
                        }}
                        placeholder={t("auth.referralPlaceholder")}
                        className={`w-full h-12 px-4 mt-2 bg-deep-blue border rounded-xl text-white placeholder-blue-bayoux text-sm focus:outline-none ${
                          errors.referralCode
                            ? "border-red-500"
                            : "border-blue-bayoux focus:border-dodger-blue"
                        }`}
                      />
                      {errors.referralCode && (
                        <p className="text-red-400 text-xs mt-1">
                          {errors.referralCode}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Registration Checkboxes */}
              {!isLogin && (
                <div className="mb-6 space-y-2">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <div className="relative mt-0.5">
                      <input
                        type="checkbox"
                        checked={agreedToTerms}
                        onChange={(e) => setAgreedToTerms(e.target.checked)}
                        className="sr-only"
                      />
                      <div
                        className={`w-6 h-6 rounded border-2 flex items-center justify-center ${
                          agreedToTerms
                            ? "bg-dodger-blue border-dodger-blue"
                            : "border-blue-bayoux bg-transparent"
                        }`}
                      >
                        {agreedToTerms && (
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 12 12"
                            fill="none"
                          >
                            <path
                              d="M2 6L5 9L10 3"
                              stroke="white"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </div>
                    </div>
                    <span className="text-xs text-casper">
                      {t("auth.agreeUserAgreement")}
                    </span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer">
                    <div className="relative mt-0.5">
                      <input
                        type="checkbox"
                        checked={agreedToNotifications}
                        onChange={(e) =>
                          setAgreedToNotifications(e.target.checked)
                        }
                        className="sr-only"
                      />
                      <div
                        className={`w-6 h-6 rounded border-2 flex items-center justify-center ${
                          agreedToNotifications
                            ? "bg-dodger-blue border-dodger-blue"
                            : "border-blue-bayoux bg-transparent"
                        }`}
                      >
                        {agreedToNotifications && (
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 12 12"
                            fill="none"
                          >
                            <path
                              d="M2 6L5 9L10 3"
                              stroke="white"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </div>
                    </div>
                    <span className="text-xs text-casper">
                      {t("auth.agreePromotional")}{" "}
                      <span className="text-[#2283F6]">ok777.casino</span>
                    </span>
                  </label>
                </div>
              )}

              {/* Submit Button */}
              <TDButton
                onClick={isLogin ? login : register}
                type="red"
                disabled={!isLogin && !agreedToTerms}
                loading={isSubmitting}
                className="w-full h-11 text-[14px] font-bold text-white"
              >
                {isLogin ? t("auth.signIn") : t("auth.signUp")}
              </TDButton>

              {/* If authenticated, show quick logout button */}
              {/* {isAuthenticated && (
                <div className="mt-3">
                  <TDButton
                    onClick={logout}
                    type="blue"
                    className="w-full h-10 text-[13px] font-bold text-white"
                  >
                    {t('auth.logout')}
                  </TDButton>
                </div>
              )} */}

              {/* Spacer */}
              <div className="flex-1" />

              {/* Social Login */}
              <div className="space-y-4">
                <div className="flex items-center gap-3 cursor-pointer">
                  <div className="flex-1 h-px bg-[#3C485C]" />
                  <span className="text-sm text-[#A7B5CA]">
                    <span>{t("auth.logInUsing")}</span>
                  </span>
                  <div className="flex-1 h-px bg-[#3C485C]" />
                </div>

                <div className="flex flex-wrap justify-center gap-4">
                  <div
                    onClick={isGoogleLoading ? undefined : handleGoogleLogin}
                    className={`flex h-9 w-9 items-center justify-center text-casper rounded-lg bg-white-4 backdrop-blur-[32px] transition-colors ${
                      isGoogleLoading
                        ? "cursor-not-allowed opacity-50"
                        : "hover:bg-white-8 cursor-pointer"
                    }`}
                    style={{
                      boxShadow: "0 1px 0 0 rgba(255, 255, 255, 0.16) inset",
                    }}
                  >
                    <span>
                      {isGoogleLoading ? (
                        <Loader className="animate-spin h-4 w-4" />
                      ) : (
                        <GoogleIcon />
                      )}
                    </span>
                  </div>
                  <div
                    onClick={
                      isTelegramLoading ? undefined : handleTelegramLogin
                    }
                    className={`flex h-9 w-9 items-center justify-center text-casper rounded-lg bg-white-4 backdrop-blur-[32px] transition-colors ${
                      isTelegramLoading
                        ? "cursor-not-allowed opacity-50"
                        : "hover:bg-white-8 cursor-pointer"
                    }`}
                    style={{
                      boxShadow: "0 1px 0 0 rgba(255, 255, 255, 0.16) inset",
                    }}
                  >
                    <span>
                      {isTelegramLoading ? (
                        <Loader className="animate-spin h-4 w-4" />
                      ) : (
                        <TelegramIcon />
                      )}
                    </span>
                  </div>
                  <SocialButton
                    icon={<MetamaskIcon />}
                    onClick={handleMetaMaskLogin}
                  />
                  <SocialButton
                    icon={
                      isTonLoading ? (
                        <Loader className="animate-spin h-4 w-4" />
                      ) : (
                        <TonIcon />
                      )
                    }
                    onClick={handleTonLogin}
                  />

                  <div
                    onClick={() => {
                      if (!isTrustWalletLoading) {
                        handleTrustWalletLogin();
                      }
                    }}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg bg-white-4 backdrop-blur-[32px] text-[#A7B5CA] transition-all duration-200 ${
                      isTrustWalletLoading
                        ? "cursor-not-allowed opacity-50"
                        : "hover:bg-white-8 cursor-pointer"
                    }`}
                    style={{
                      boxShadow: "0 1px 0 0 rgba(255, 255, 255, 0.16) inset",
                    }}
                  >
                    {isTrustWalletLoading ? (
                      <Loader className="animate-spin h-4 w-4" />
                    ) : (
                      <TrustWalletIcon />
                    )}
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white-4 backdrop-blur-[32px] text-[#A7B5CA] text-xs font-bold cursor-pointer">
                    <span>+3</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Layout */}
        <div
          className={cn(
            "md:hidden animation-fade-in absolute top-0 w-full max-w-md mx-auto bg-[#111923] overflow-x-hidden overflow-y-auto modal-content-scroll",
            // Adjust height when keyboard is open
            isMobileKeyboardOpen ? "h-auto max-h-[calc(100vh-2rem)]" : "h-full"
          )}
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          {/* Blue Gradient Background - Hide when keyboard is open */}
          {!isMobileKeyboardOpen && (
            <div className="relative">
              <div
                className="w-full h-80 bg-gradient-to-b from-[#003A81] to-[#111923]"
                style={{
                  filter: "blur(175px)",
                  position: "absolute",
                  top: 0,
                  left: 0,
                  transform: "scale(1.5)",
                }}
              />

              {/* Hero Image */}
              <div className="relative h-[312.32px] overflow-hidden">
                <img
                  src="/images/auth/auth-charator.png"
                  alt="Casino"
                  className="w-full h-full object-fill"
                />

                <CloseButton
                  onClick={toggleAuthModal}
                  className="absolute top-4 right-4"
                />
              </div>
            </div>
          )}

          {isMobileKeyboardOpen && (
            <div className="flex justify-end p-4">
              <CloseButton onClick={toggleAuthModal} />
            </div>
          )}

          {/* Form Section */}
          <div
            className={cn(
              "px-4 space-y-6 relative flex flex-col bg-[#111923]",
              // Adjust padding when keyboard is open
              isMobileKeyboardOpen ? "pb-4" : "pb-12 justify-between"
            )}
          >
            <div className="flex flex-col gap-[24px]">
              {/* Tab Switcher */}
              <div className="flex rounded-xl p-1">
                <div
                  onClick={() => setIsLogin(true)}
                  className={`flex-1 py-4 px-3 text-sm font-bold transition-colors text-center cursor-pointer ${
                    isLogin
                      ? "text-[#EDEDED] border-b-2 border-[#2283F6]"
                      : "text-[#A7B5CA]"
                  }`}
                >
                  <span>{t("auth.login")}</span>
                </div>
                <div
                  onClick={() => setIsLogin(false)}
                  className={`flex-1 py-4 px-3 text-sm font-bold transition-colors text-center cursor-pointer ${
                    !isLogin
                      ? "text-[#EDEDED] border-b-2 border-[#2283F6]"
                      : "text-[#A7B5CA]"
                  }`}
                >
                  <span>{t("auth.register")}</span>
                </div>
              </div>

              {/* Email Input */}
              <div className="relative">
                <div className="absolute -top-2 left-2 z-10 px-1 bg-gradient-to-b from-[#111923] to-[#0D131C]">
                  <span className="text-xs text-[#93ACD3]">
                    <span>{t("auth.usernameEmail")}</span>
                  </span>
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    // Clear error when user starts typing
                    if (errors.email) {
                      setErrors((prev) => ({ ...prev, email: "" }));
                    }
                  }}
                  onFocus={(e) => {
                    // Scroll input into view when focused on mobile
                    if (
                      typeof window !== "undefined" &&
                      window.innerWidth < 768
                    ) {
                      setTimeout(() => {
                        e.target.scrollIntoView({
                          behavior: "smooth",
                          block: "center",
                        });
                      }, 300);
                    }
                  }}
                  placeholder={t("auth.userEmailPlaceholder")}
                  className={`w-full h-12 px-4 pt-2 bg-[#0D131C] border rounded-xl text-white placeholder-[#55657E] text-sm focus:outline-none ${
                    errors.email
                      ? "border-red-500"
                      : "border-[#55657E] focus:border-[#2283F6]"
                  }`}
                />
                {errors.email && (
                  <p className="text-red-400 text-xs mt-1">{errors.email}</p>
                )}
              </div>

              {/* Password Input */}
              <div className="relative">
                <div className="absolute -top-2 left-2 z-10 px-1 bg-gradient-to-b from-[#111923] to-[#0D131C]">
                  <span className="text-xs text-[#93ACD3]">
                    {t("settings.password")}
                  </span>
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    // Clear error when user starts typing
                    if (errors.password) {
                      setErrors((prev) => ({ ...prev, password: "" }));
                    }
                  }}
                  onFocus={(e) => {
                    // Scroll input into view when focused on mobile
                    if (
                      typeof window !== "undefined" &&
                      window.innerWidth < 768
                    ) {
                      setTimeout(() => {
                        e.target.scrollIntoView({
                          behavior: "smooth",
                          block: "center",
                        });
                      }, 300);
                    }
                  }}
                  placeholder={
                    !isLogin && password
                      ? "✱ ✱ ✱ ✱ ✱ ✱ ✱ ✱"
                      : t("auth.passPlaceholder")
                  }
                  className={`w-full h-12 px-4 pt-2 pr-12 bg-[#0D131C] rounded-xl text-sm focus:outline-none ${
                    errors.password
                      ? "border-red-500 text-white"
                      : !isLogin && password
                        ? "border-2 border-[#2283F6] text-white"
                        : "border border-[#55657E] text-white placeholder-[#55657E]"
                  }`}
                />
                <div
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  <span>
                    <EyeOff size={20} className="text-white" />
                  </span>
                </div>
                {errors.password && (
                  <p className="text-red-400 text-xs mt-1">{errors.password}</p>
                )}
              </div>

              {/* Registration specific fields */}
              {!isLogin && (
                <div className="space-y-4">
                  {/* Referral Code */}
                  {!showReferral && (
                    <div
                      onClick={() => setShowReferral(!showReferral)}
                      className="flex items-center justify-between w-full text-[#2283F6] text-sm font-bold py-2 cursor-pointer"
                    >
                      <span>{t("alliance.referralCode")}</span>
                      <ChevronDown size={20} />
                    </div>
                  )}
                  {showReferral && (
                    <div>
                      <input
                        type="text"
                        value={referralCode}
                        onChange={(e) => {
                          setReferralCode(e.target.value);
                          // Clear error when user starts typing
                          if (errors.referralCode) {
                            setErrors((prev) => ({
                              ...prev,
                              referralCode: "",
                            }));
                          }
                        }}
                        placeholder={t("auth.referralPlaceholder")}
                        className={`w-full h-12 px-4 mt-2 bg-deep-blue border rounded-xl text-white placeholder-blue-bayoux text-sm focus:outline-none ${
                          errors.referralCode
                            ? "border-red-500"
                            : "border-blue-bayoux focus:border-dodger-blue"
                        }`}
                      />
                      {errors.referralCode && (
                        <p className="text-red-400 text-xs mt-1">
                          {errors.referralCode}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Submit Button */}
                  <TDButton
                    className="!w-full h-11"
                    type="red"
                    onClick={register}
                    loading={isSubmitting}
                  >
                    {t("auth.register")}
                  </TDButton>

                  {/* Checkboxes */}
                  <div className="space-y-2">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <div className="relative mt-0.5">
                        <input
                          type="checkbox"
                          checked={agreedToTerms}
                          onChange={(e) => setAgreedToTerms(e.target.checked)}
                          className="sr-only"
                        />
                        <div
                          className={`w-6 h-6 rounded border-2 flex items-center justify-center ${
                            agreedToTerms
                              ? "bg-[#2283F6] border-[#2283F6]"
                              : "border-[#55657E] bg-transparent"
                          }`}
                        >
                          {agreedToTerms && (
                            <svg
                              width="12"
                              height="12"
                              viewBox="0 0 12 12"
                              fill="none"
                            >
                              <path
                                d="M2 6L5 9L10 3"
                                stroke="white"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-casper">
                        {t("auth.agreeUserAgreement")}
                      </span>
                    </label>

                    <label className="flex items-center gap-3 cursor-pointer">
                      <div className="relative mt-0.5">
                        <input
                          type="checkbox"
                          checked={agreedToNotifications}
                          onChange={(e) =>
                            setAgreedToNotifications(e.target.checked)
                          }
                          className="sr-only"
                        />
                        <div
                          className={`w-6 h-6 rounded border-2 flex items-center justify-center ${
                            agreedToNotifications
                              ? "bg-[#2283F6] border-[#2283F6]"
                              : "border-[#55657E] bg-transparent"
                          }`}
                        >
                          {agreedToNotifications && (
                            <svg
                              width="12"
                              height="12"
                              viewBox="0 0 12 12"
                              fill="none"
                            >
                              <path
                                d="M2 6L5 9L10 3"
                                stroke="white"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )}
                        </div>
                      </div>
                      <span className="text-xs text-casper">
                        {t("auth.agreePromotional")}{" "}
                        <span className="text-[#2283F6]">ok777.casino</span>
                      </span>
                    </label>
                  </div>
                </div>
              )}

              {/* Login Submit Button */}
              {isLogin && (
                <>
                  <TDButton
                    className="!w-full h-11"
                    type="red"
                    onClick={login}
                    loading={isSubmitting}
                  >
                    {t("auth.login")}
                  </TDButton>
                </>
              )}
            </div>

            {/* Social Login */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 cursor-pointer">
                <div className="flex-1 h-px bg-[#3C485C]" />
                <span className="text-sm text-[#A7B5CA]">Log in using</span>
                <div className="flex-1 h-px bg-[#3C485C]" />
              </div>

              <div className="flex flex-wrap justify-center gap-4">
                <div
                  onClick={isGoogleLoading ? undefined : handleGoogleLogin}
                  className={`flex h-9 w-9 items-center justify-center text-casper rounded-lg bg-white-4 backdrop-blur-[32px] transition-colors ${
                    isGoogleLoading
                      ? "cursor-not-allowed opacity-50"
                      : "hover:bg-white-8 cursor-pointer"
                  }`}
                  style={{
                    boxShadow: "0 1px 0 0 rgba(255, 255, 255, 0.16) inset",
                  }}
                >
                  <span>
                    {isGoogleLoading ? (
                      <Loader className="animate-spin h-4 w-4" />
                    ) : (
                      <GoogleIcon />
                    )}
                  </span>
                </div>
                <div
                  onClick={isTelegramLoading ? undefined : handleTelegramLogin}
                  className={`flex h-9 w-9 items-center justify-center text-casper rounded-lg bg-white-4 backdrop-blur-[32px] transition-colors ${
                    isTelegramLoading
                      ? "cursor-not-allowed opacity-50"
                      : "hover:bg-white-8 cursor-pointer"
                  }`}
                  style={{
                    boxShadow: "0 1px 0 0 rgba(255, 255, 255, 0.16) inset",
                  }}
                >
                  <span>
                    {isTelegramLoading ? (
                      <Loader className="animate-spin h-4 w-4" />
                    ) : (
                      <TelegramIcon />
                    )}
                  </span>
                </div>
                <div
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (!isMetaMaskLoading) {
                      handleMetaMaskLogin();
                    }
                  }}
                  className={`flex h-9 w-9 items-center justify-center text-casper rounded-lg bg-white-4 backdrop-blur-[32px] transition-colors ${
                    isMetaMaskLoading
                      ? "cursor-not-allowed opacity-50"
                      : "hover:bg-white-8 cursor-pointer"
                  }`}
                  style={{
                    boxShadow: "0 1px 0 0 rgba(255, 255, 255, 0.16) inset",
                    zIndex: 1000,
                    position: "relative",
                  }}
                >
                  <span>
                    {isMetaMaskLoading ? (
                      <Loader className="animate-spin h-4 w-4" />
                    ) : (
                      <MetamaskIcon />
                    )}
                  </span>
                </div>
                <SocialButton
                  icon={
                    isTonLoading ? (
                      <Loader className="animate-spin h-4 w-4" />
                    ) : (
                      <TonIcon />
                    )
                  }
                  onClick={handleTonLogin}
                />
                <SocialButton
                  icon={<TrustWalletIcon />}
                  onClick={handleTrustWalletLogin}
                />
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white-4 backdrop-blur-[32px] text-[#A7B5CA] text-xs font-bold cursor-pointer">
                  <span>98</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

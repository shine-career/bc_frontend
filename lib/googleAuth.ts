// Google OAuth utility using Google Identity Services
// This implements the OAuth 2.0 flow for Google sign-in

export interface GoogleAuthConfig {
  clientId: string;
  redirectUri: string;
}

// Load Google Identity Services script dynamically
export const loadGoogleScript = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    // Check if script is already loaded
    if (window.google?.accounts) {
      resolve();
      return;
    }

    // Check if script is already in the DOM
    const existingScript = document.querySelector(
      'script[src*="accounts.google.com/gsi"]'
    );
    if (existingScript) {
      // Wait for it to load
      existingScript.addEventListener("load", () => resolve());
      existingScript.addEventListener("error", () =>
        reject(new Error("Failed to load Google script"))
      );
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error("Failed to load Google Identity Services"));
    document.head.appendChild(script);
  });
};

// Initialize Google OAuth and redirect to authorization
export const initGoogleOAuth = async (
  config: GoogleAuthConfig
): Promise<void> => {
  try {
    // Load Google Identity Services script
    await loadGoogleScript();

    // Wait a bit for the script to initialize
    await new Promise((resolve) => setTimeout(resolve, 100));

    if (!window.google?.accounts?.oauth2) {
      throw new Error("Google Identity Services not loaded");
    }

    // Build the authorization URL
    const params = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: config.redirectUri,
      response_type: "code",
      scope: "openid email profile",
      access_type: "offline",
      prompt: "consent",
    });

    // Redirect to Google OAuth
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    window.location.href = authUrl;
  } catch (error) {
    console.error("Google OAuth initialization failed:", error);
    throw error;
  }
};

// Declare Google types for TypeScript
declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initTokenClient: (config: any) => any;
          initCodeClient: (config: any) => any;
        };
        id?: {
          initialize: (config: any) => void;
          prompt: (callback?: (notification: any) => void) => void;
        };
      };
    };
  }
}

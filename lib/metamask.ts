import {
  API_ENDPOINTS,
  MetaMaskNonceRequest,
  MetaMaskNonceResponse,
  MetaMaskVerifyRequest,
  MetaMaskVerifyResponse,
  MetaMaskProfileResponse,
} from "@/lib/api";
import {
  getLocalStorageItem,
  setLocalStorageItem,
  removeLocalStorageItem,
} from "./localStorage-utils";

// Extend Window interface to include ethereum
type EthereumProvider = {
  isMetaMask?: boolean;
  isTrust?: boolean;
  isCoinbaseWallet?: boolean;
  isBraveWallet?: boolean;
  _metamask?: unknown;
  _state?: unknown;
  providers?: EthereumProvider[];
  request: (args: { method: string; params?: any[] }) => Promise<any>;
  on: (event: string, handler: (...args: any[]) => void) => void;
  removeListener: (event: string, handler: (...args: any[]) => void) => void;
};

declare global {
  interface Window {
    ethereum?: EthereumProvider;
  }
}

export class MetaMaskService {
  private static instance: MetaMaskService;
  private apiBaseUrl: string;

  constructor() {
    this.apiBaseUrl =
      process.env.NEXT_PUBLIC_API_URL ||
      process.env.NEXT_PUBLIC_API_BASE_URL ||
      "http://localhost:8000";
  }

  static getInstance(): MetaMaskService {
    if (!MetaMaskService.instance) {
      MetaMaskService.instance = new MetaMaskService();
    }
    return MetaMaskService.instance;
  }

  /**
   * Get the MetaMask provider from window.ethereum
   * Handles multiple wallet providers scenario
   * STRICT: Only returns MetaMask, rejects all other wallets
   */
  private getMetaMaskProvider(): Window["ethereum"] | null {
    if (typeof window === "undefined") {
      console.warn("❌ window is undefined");
      return null;
    }

    if (!window.ethereum) {
      console.warn("❌ window.ethereum does not exist", {
        windowDefined: typeof window !== "undefined",
        ethereumExists: !!window.ethereum,
        // Log all window properties that might be relevant
        windowKeys:
          typeof window !== "undefined"
            ? Object.keys(window).filter(
                (k) =>
                  k.toLowerCase().includes("ethereum") ||
                  k.toLowerCase().includes("web3")
              )
            : [],
      });
      return null;
    }

    // Log what we found for debugging
    const ethereumAny = window.ethereum as any;

    // Handle case where window.ethereum itself is an array (some wallet setups)
    if (Array.isArray(window.ethereum)) {
      const metamaskProvider = window.ethereum.find((provider: any) => {
        const isMetaMask =
          provider?.isMetaMask === true || provider?._metamask !== undefined;
        const isNotTrust = provider?.isTrust !== true;
        return isMetaMask && isNotTrust;
      }) as Window["ethereum"];
      if (metamaskProvider) {
        return metamaskProvider;
      }
      return null;
    }

    // PRIORITY 1: If ethereum.providers is an array (multiple providers), find MetaMask specifically
    // This is the most reliable way when multiple wallets are installed
    if (window.ethereum.providers && Array.isArray(window.ethereum.providers)) {
      // Strategy 1: Find provider with isMetaMask=true and isTrust is NOT true
      let metamaskProvider = window.ethereum.providers.find((provider: any) => {
        const hasMetaMaskFlag = provider?.isMetaMask === true;
        const isTrustWallet = provider?.isTrust === true;
        const result = hasMetaMaskFlag && !isTrustWallet;
      }) as Window["ethereum"];

      if (metamaskProvider) {
        return metamaskProvider;
      }

      // Strategy 2: If all providers have isMetaMask=true (weird case), pick the first one
      // This handles the case where both wallets set isMetaMask flag
      const allMetaMaskProviders = window.ethereum.providers.filter(
        (p: any) => p?.isMetaMask === true
      );

      if (allMetaMaskProviders.length > 0) {
        console.warn(
          "⚠️ Multiple providers claim to be MetaMask, picking the first one"
        );
        // Prefer the one that is NOT Trust Wallet
        metamaskProvider =
          allMetaMaskProviders.find((p: any) => p?.isTrust !== true) ||
          allMetaMaskProviders[0];

        if (metamaskProvider) {
          return metamaskProvider as Window["ethereum"];
        }
      }

      console.warn(
        "⚠️ MetaMask not found in providers array, will check window.ethereum itself"
      );
    }

    // PRIORITY 2: Check if window.ethereum itself is Trust Wallet - if so, reject it
    if (
      window.ethereum.isTrust === true &&
      window.ethereum.isMetaMask !== true
    ) {
      console.warn(
        "❌ Rejected: window.ethereum is Trust Wallet (isTrust=true, isMetaMask=false)"
      );
      return null;
    }

    // PRIORITY 3: If window.ethereum has both flags (Trust Wallet AND MetaMask), it's ambiguous
    // In this case, we already checked providers above, so reject it
    if (
      window.ethereum.isTrust === true &&
      window.ethereum.isMetaMask === true
    ) {
      console.warn(
        "❌ Rejected: window.ethereum has both isTrust and isMetaMask flags - ambiguous, and no pure MetaMask found in providers"
      );
      return null;
    }

    // Check for MetaMask-specific properties (more lenient detection)
    // ethereumAny is already declared above, reuse it

    // Check if it has isMetaMask flag (primary indicator)
    const hasMetaMaskFlag = ethereumAny.isMetaMask === true;

    // Check for MetaMask-specific internal properties
    const hasMetaMaskInternal =
      ethereumAny._metamask !== undefined || ethereumAny._state !== undefined;

    // Check constructor name (MetaMask usually has 'MetamaskInpageProvider' in constructor)
    const hasMetaMaskConstructor =
      ethereumAny.constructor?.name &&
      (ethereumAny.constructor.name.includes("MetaMask") ||
        ethereumAny.constructor.name.includes("MetamaskInpageProvider"));

    // Check for MetaMask-specific methods or properties
    const hasMetaMaskMethods =
      typeof ethereumAny.request === "function" &&
      typeof ethereumAny.on === "function" &&
      typeof ethereumAny.removeListener === "function";

    // If it has isMetaMask flag, definitely accept it
    if (hasMetaMaskFlag) {
      return window.ethereum;
    }

    // If it's explicitly Trust Wallet, reject it
    if (window.ethereum.isCoinbaseWallet === true) {
      console.warn(
        "❌ Rejected: window.ethereum is Coinbase Wallet, not MetaMask"
      );
      return null;
    }

    if (window.ethereum.isBraveWallet === true) {
      console.warn(
        "❌ Rejected: window.ethereum is Brave Wallet, not MetaMask"
      );
      return null;
    }

    // If it has MetaMask-specific indicators AND is NOT Trust Wallet, accept it
    // This handles cases where MetaMask doesn't set isMetaMask flag immediately
    if (
      (hasMetaMaskInternal || hasMetaMaskConstructor) &&
      ethereumAny.isTrust !== true &&
      hasMetaMaskMethods
    ) {
      return window.ethereum;
    }

    // If it's not Trust Wallet, Coinbase, or Brave, and has request method,
    // but we can't confirm it's MetaMask, check providers array one more time
    if (
      !ethereumAny.isTrust &&
      !ethereumAny.isCoinbaseWallet &&
      !ethereumAny.isBraveWallet &&
      hasMetaMaskMethods
    ) {
      // Check if there are providers that might have MetaMask
      const providers = ethereumAny.providers;
      if (providers && Array.isArray(providers)) {
        const metamaskInProviders = providers.find(
          (p: any) => p?.isMetaMask === true || p?._metamask !== undefined
        );
        if (metamaskInProviders) {
          return metamaskInProviders as Window["ethereum"];
        }
      }

      // Last resort: if it has request method and is NOT Trust Wallet,
      // it's likely MetaMask (most common case when only MetaMask is installed)
      console.warn(
        "⚠️ MetaMask detection uncertain but proceeding - window.ethereum exists with request method and is not Trust Wallet",
        {
          hasMetaMaskFlag,
          hasMetaMaskInternal,
          hasMetaMaskConstructor,
          isTrust: ethereumAny.isTrust,
          constructorName: ethereumAny.constructor?.name,
        }
      );
      return window.ethereum;
    }

    // Final rejection
    console.warn(
      "❌ Rejected: window.ethereum does not match MetaMask criteria",
      {
        hasMetaMaskFlag,
        hasMetaMaskInternal,
        hasMetaMaskConstructor,
        isTrust: ethereumAny.isTrust,
        isCoinbase: ethereumAny.isCoinbaseWallet,
        isBrave: ethereumAny.isBraveWallet,
        hasRequest: hasMetaMaskMethods,
        constructorName: ethereumAny.constructor?.name,
      }
    );
    return null;
  }

  /**
   * Check if MetaMask is installed and available
   * More lenient check - looks for multiple indicators, not just isMetaMask flag
   */
  isMetaMaskAvailable(): boolean {
    if (typeof window === "undefined") {
      console.warn("❌ window is undefined");
      return false;
    }

    // First try: Check using getMetaMaskProvider (strict detection)
    const provider = this.getMetaMaskProvider();
    if (provider !== null) {
      return true;
    }

    // Second try: More lenient check - if window.ethereum exists
    if (window.ethereum) {
      const ethereumCheck = window.ethereum as any;

      // Explicitly reject ONLY Trust Wallet (if it's explicitly Trust Wallet AND not MetaMask)
      if (ethereumCheck.isTrust === true && ethereumCheck.isMetaMask !== true) {
        // Check if MetaMask is in providers array
        if (ethereumCheck.providers && Array.isArray(ethereumCheck.providers)) {
          const hasMetaMaskInProviders = ethereumCheck.providers.some(
            (p: any) => p?.isMetaMask === true || p?._metamask !== undefined
          );
          if (hasMetaMaskInProviders) {
            return true;
          }
        }
        return false;
      }

      // If it's explicitly Coinbase or Brave (without MetaMask indicators), reject
      if (
        (ethereumCheck.isCoinbaseWallet === true ||
          ethereumCheck.isBraveWallet === true) &&
        ethereumCheck.isMetaMask !== true &&
        !ethereumCheck._metamask
      ) {
        return false;
      }

      // MOST IMPORTANT: If window.ethereum exists and has request method, allow it
      // This will let MetaMask connect even if flags aren't set
      // The actual wallet selection will happen when user clicks "Connect" in MetaMask popup
      if (typeof ethereumCheck.request === "function") {
        return true;
      }

      // Even if request method doesn't exist, if window.ethereum exists and is not Trust Wallet,
      // it might be MetaMask loading asynchronously - allow it
      console.warn(
        "⚠️ window.ethereum exists but request method check failed - allowing anyway (might be async loading)",
        {
          hasRequest: typeof ethereumCheck.request,
          requestType: typeof ethereumCheck.request,
          allMethods: Object.keys(ethereumCheck).filter(
            (k) => typeof ethereumCheck[k] === "function"
          ),
        }
      );
      return true;
    }

    return false;
  }

  /**
   * Wait for MetaMask to be injected (handles async injection)
   * This is useful when MetaMask loads after the page
   */
  async waitForMetaMask(timeoutMs: number = 2000): Promise<boolean> {
    if (this.isMetaMaskAvailable()) {
      return true;
    }

    return new Promise((resolve) => {
      const startTime = Date.now();

      // 使用较长的检查间隔以减少 CPU 使用和发热（500ms）
      const checkInterval = setInterval(() => {
        if (this.isMetaMaskAvailable()) {
          clearInterval(checkInterval);
          resolve(true);
          return;
        }

        if (Date.now() - startTime > timeoutMs) {
          clearInterval(checkInterval);
          console.warn(`⏱️ Timeout waiting for MetaMask (${timeoutMs}ms)`);
          resolve(false);
        }
      }, 500); // Increased from 100ms to 500ms to reduce CPU usage on mobile
    });
  }

  /**
   * Get the connected wallet address
   */
  async getWalletAddress(): Promise<string> {
    const provider = this.getMetaMaskProvider();

    if (!provider) {
      throw new Error(
        "MetaMask is not installed or not available. Please install MetaMask extension. If you have multiple wallets installed, please ensure MetaMask is enabled."
      );
    }

    // Double-check that this is actually MetaMask (not Trust Wallet)
    const providerAny = provider as any;
    if (providerAny.isTrust === true) {
      throw new Error(
        "Trust Wallet detected instead of MetaMask. Please ensure MetaMask is the primary wallet or disable Trust Wallet extension."
      );
    }

    if (providerAny.isMetaMask !== true) {
      console.warn("Warning: Provider might not be MetaMask", {
        isMetaMask: providerAny.isMetaMask,
        isTrust: providerAny.isTrust,
      });
      // Still proceed, but warn - the getMetaMaskProvider should have filtered correctly
    }

    try {
      // First, check if already connected (eth_accounts doesn't trigger a prompt)
      let accounts = (await provider.request({
        method: "eth_accounts",
      })) as string[];

      // If no accounts are connected, request connection (this will trigger MetaMask prompt)
      if (!accounts || accounts.length === 0) {
        accounts = (await provider.request({
          method: "eth_requestAccounts",
        })) as string[];
      }

      if (!accounts || accounts.length === 0) {
        throw new Error(
          "No wallet connected. Please connect your MetaMask wallet."
        );
      }

      return accounts[0];
    } catch (error: any) {
      console.error("MetaMask connection error:", error);
      if (error.code === 4001) {
        throw new Error("User rejected the connection request");
      }
      if (error.code === -32002) {
        throw new Error(
          "MetaMask connection request already pending. Please check your MetaMask extension."
        );
      }
      // Improve error message
      const errorMessage = error.message || error.toString() || "Unknown error";
      throw new Error(`Failed to connect to MetaMask: ${errorMessage}`);
    }
  }

  /**
   * Request a nonce from the backend
   */
  async requestNonce(address: string): Promise<string> {
    try {
      const response = await fetch(
        `${this.apiBaseUrl}${API_ENDPOINTS.METAMASK_NONCE}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ address } as MetaMaskNonceRequest),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: MetaMaskNonceResponse = await response.json();

      if (data.code !== 200) {
        throw new Error(data.message || "Failed to get nonce");
      }

      return data.data.nonce;
    } catch (error: any) {
      throw new Error(`Failed to request nonce: ${error.message}`);
    }
  }

  /**
   * Sign a message with MetaMask
   */
  async signMessage(message: string, address: string): Promise<string> {
    const provider = this.getMetaMaskProvider();

    if (!provider) {
      throw new Error("MetaMask is not installed or not available");
    }

    try {
      // Note: personal_sign expects message to be hex-encoded or plain text
      // MetaMask will handle the encoding, but we need to ensure the message format is correct
      const signature = (await provider.request({
        method: "personal_sign",
        params: [message, address],
      })) as string;

      return signature;
    } catch (error: any) {
      console.error("MetaMask sign message error:", error);
      if (error.code === 4001) {
        throw new Error("User rejected the signature request");
      }
      const errorMessage = error.message || error.toString() || "Unknown error";
      throw new Error(`Failed to sign message: ${errorMessage}`);
    }
  }

  /**
   * Verify the signature with the backend
   */
  async verifySignature(
    address: string,
    signature: string
  ): Promise<{ token: string; user: any }> {
    try {
      const response = await fetch(
        `${this.apiBaseUrl}${API_ENDPOINTS.METAMASK_VERIFY}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ address, signature } as MetaMaskVerifyRequest),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: MetaMaskVerifyResponse = await response.json();

      if (data.code !== 200) {
        throw new Error(data.message || "Failed to verify signature");
      }

      return data.data;
    } catch (error: any) {
      throw new Error(`Failed to verify signature: ${error.message}`);
    }
  }

  /**
   * Get user profile using JWT token
   */
  async getProfile(token: string): Promise<MetaMaskProfileResponse["data"]> {
    try {
      const response = await fetch(
        `${this.apiBaseUrl}${API_ENDPOINTS.METAMASK_PROFILE}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: MetaMaskProfileResponse = await response.json();

      if (data.code !== 200) {
        throw new Error(data.message || "Failed to get profile");
      }

      return data.data;
    } catch (error: any) {
      throw new Error(`Failed to get profile: ${error.message}`);
    }
  }

  /**
   * Complete MetaMask login flow
   */
  async login(): Promise<{ token: string; user: any; address: string }> {
    try {
      // Step 1: Get wallet address
      const address = await this.getWalletAddress();

      // Step 2: Request nonce from backend
      const nonce = await this.requestNonce(address);

      // Step 3: Create message to sign
      const message = `Sign this message to authenticate: ${nonce}`;

      // Step 4: Sign message with MetaMask
      const signature = await this.signMessage(message, address);

      // Step 5: Verify signature with backend
      const { token, user } = await this.verifySignature(address, signature);

      // Step 6: Store token in localStorage (使用工具函数)
      setLocalStorageItem("metamask_token", token);
      setLocalStorageItem("metamask_address", address);

      return { token, user, address };
    } catch (error: any) {
      console.error("MetaMask login failed:", error);
      throw error;
    }
  }

  /**
   * Logout and clear stored data
   */
  logout(): void {
    removeLocalStorageItem("metamask_token");
    removeLocalStorageItem("metamask_address");
  }

  /**
   * Get stored token
   */
  getStoredToken(): string | null {
    return getLocalStorageItem("metamask_token");
  }

  /**
   * Get stored address
   */
  getStoredAddress(): string | null {
    return getLocalStorageItem("metamask_address");
  }

  /**
   * Check if user is logged in
   */
  isLoggedIn(): boolean {
    return !!this.getStoredToken();
  }

  /**
   * Format address for display (show first 6 and last 4 characters)
   */
  formatAddress(address: string): string {
    if (!address) return "";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }

  /**
   * Format JWT token for display (show first 10 and last 10 characters)
   */
  formatToken(token: string): string {
    if (!token) return "";
    return `${token.slice(0, 10)}...${token.slice(-10)}`;
  }
}

// Export singleton instance
export const metaMaskService = MetaMaskService.getInstance();

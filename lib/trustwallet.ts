import {
  API_ENDPOINTS,
  MetaMaskNonceRequest,
  MetaMaskNonceResponse,
  MetaMaskVerifyRequest,
  MetaMaskVerifyResponse,
  MetaMaskProfileResponse,
} from "@/lib/api";

// Keep ethereum typing consistent with MetaMask service to avoid redeclaration conflicts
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

export class TrustWalletService {
  private static instance: TrustWalletService;
  private apiBaseUrl: string;

  constructor() {
    this.apiBaseUrl =
      process.env.NEXT_PUBLIC_API_URL ||
      process.env.NEXT_PUBLIC_API_BASE_URL ||
      "http://localhost:8000";
  }

  static getInstance(): TrustWalletService {
    if (!TrustWalletService.instance) {
      TrustWalletService.instance = new TrustWalletService();
    }
    return TrustWalletService.instance;
  }

  /**
   * Get the Trust Wallet provider from window.ethereum
   * Handles multiple wallet providers scenario
   * STRICT: Only returns Trust Wallet, rejects all other wallets
   */
  private getTrustWalletProvider(): Window["ethereum"] | null {
    if (typeof window === "undefined") {
      return null;
    }

    if (!window.ethereum) {
      return null;
    }

    const ethereumAny = window.ethereum as any;

    // If ethereum.providers is an array (multiple providers), find Trust Wallet specifically
    if (ethereumAny.providers && Array.isArray(ethereumAny.providers)) {
      const trustProvider = ethereumAny.providers.find(
        (provider: any) => provider?.isTrust === true
      ) as Window["ethereum"];

      if (trustProvider) {
        return trustProvider;
      }
    }

    // Check if window.ethereum itself is Trust Wallet
    if (ethereumAny.isTrust === true) {
      return window.ethereum;
    }

    return null;
  }

  /**
   * Wait for Trust Wallet to be injected (handles async injection)
   */
  async waitForTrustWallet(maxWait: number = 3000): Promise<boolean> {
    if (this.getTrustWalletProvider()) {
      return true;
    }

    return new Promise((resolve) => {
      const startTime = Date.now();
      const checkInterval = setInterval(() => {
        if (this.getTrustWalletProvider()) {
          clearInterval(checkInterval);
          resolve(true);
        } else if (Date.now() - startTime >= maxWait) {
          clearInterval(checkInterval);
          resolve(false);
        }
      }, 500); // Increased from 100ms to 500ms to reduce CPU usage on mobile
    });
  }

  /**
   * Check if Trust Wallet is installed and available
   */
  isTrustWalletAvailable(): boolean {
    return this.getTrustWalletProvider() !== null;
  }

  /**
   * Get the connected wallet address
   */
  async getWalletAddress(): Promise<string> {
    const provider = this.getTrustWalletProvider();

    if (!provider) {
      throw new Error(
        "Trust Wallet is not installed or not available. Please install Trust Wallet extension."
      );
    }

    try {
      // Try to connect specifically to Trust Wallet
      let accounts;

      // First, try to get accounts without requesting permissions
      try {
        accounts = await provider.request({
          method: "eth_accounts",
        });
      } catch (e) {
        // If that fails, request accounts (this will trigger wallet selection)
        accounts = await provider.request({
          method: "eth_requestAccounts",
        });
      }

      if (!accounts || accounts.length === 0) {
        // If no accounts, request them explicitly
        accounts = await provider.request({
          method: "eth_requestAccounts",
        });
      }

      if (!accounts || accounts.length === 0) {
        throw new Error("No wallet connected");
      }

      return accounts[0];
    } catch (error: any) {
      if (error.code === 4001) {
        throw new Error("User rejected the connection request");
      }
      if (error.code === -32002) {
        throw new Error(
          "Request already pending. Please check your Trust Wallet extension."
        );
      }
      throw new Error(`Failed to connect to Trust Wallet: ${error.message}`);
    }
  }

  /**
   * Request a nonce from the backend
   */
  async requestNonce(address: string): Promise<string> {
    try {
      const response = await fetch(
        `${this.apiBaseUrl}${API_ENDPOINTS.TRUSTWALLET_NONCE}`,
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
   * Sign a message with Trust Wallet
   */
  async signMessage(message: string, address: string): Promise<string> {
    const provider = this.getTrustWalletProvider();

    if (!provider) {
      throw new Error("Trust Wallet is not installed or not available");
    }

    try {
      const signature = await provider.request({
        method: "personal_sign",
        params: [message, address],
      });

      return signature;
    } catch (error: any) {
      if (error.code === 4001) {
        throw new Error("User rejected the signature request");
      }
      throw new Error(`Failed to sign message: ${error.message}`);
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
        `${this.apiBaseUrl}${API_ENDPOINTS.TRUSTWALLET_VERIFY}`,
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
        `${this.apiBaseUrl}${API_ENDPOINTS.TRUSTWALLET_PROFILE}`,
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
   * Complete Trust Wallet login flow
   */
  async login(): Promise<{ token: string; user: any; address: string }> {
    try {
      // Step 1: Get wallet address
      const address = await this.getWalletAddress();

      // Step 2: Request nonce from backend
      const nonce = await this.requestNonce(address);

      // Step 3: Create message to sign
      const message = `Sign this message to authenticate: ${nonce}`;

      // Step 4: Sign message with Trust Wallet
      const signature = await this.signMessage(message, address);

      // Step 5: Verify signature with backend
      const { token, user } = await this.verifySignature(address, signature);

      return { token, user, address };
    } catch (error: any) {
      console.error("Trust Wallet login failed:", error);
      throw error;
    }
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
export const trustWalletService = TrustWalletService.getInstance();

"use client";

import { useState, useCallback, useEffect } from "react";

export interface TonAuthState {
  isConnected: boolean;
  address: string | null;
  publicKey: string | null;
  isLoading: boolean;
  error: string | null;
}

export interface TonAuthActions {
  connect: () => Promise<string>; // Returns the wallet address
  disconnect: () => Promise<void>;
  signMessage: (
    message: string,
    address?: string
  ) => Promise<{
    signature: string;
    message: string;
    walletStateInit?: string;
  } | null>;
}

export const useTonAuth = (): TonAuthState & TonAuthActions => {
  const [state, setState] = useState<TonAuthState>({
    isConnected: false,
    address: null,
    publicKey: null,
    isLoading: false,
    error: null,
  });

  const connect = useCallback(async (): Promise<string> => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      // For now, simulate a connection for testing
      // Return a Promise that resolves with the wallet address after the state is updated
      const walletAddress =
        "UQAbc123def456ghi789jkl012mno345pqr678stu901vwx234yz567890";

      return new Promise<string>((resolve) => {
        setTimeout(() => {
          setState((prev) => ({
            ...prev,
            isConnected: true,
            address: walletAddress,
            publicKey: "mock_public_key_123456789",
            isLoading: false,
          }));
          // Resolve immediately with the address (we don't need to wait for React state update)
          resolve(walletAddress);
        }, 1000);
      });
    } catch (error) {
      console.error("TON Connect error:", error);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error:
          error instanceof Error ? error.message : "Failed to connect wallet",
      }));
      throw error;
    }
  }, []);

  const disconnect = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      // Simulate disconnection
      setTimeout(() => {
        setState({
          isConnected: false,
          address: null,
          publicKey: null,
          isLoading: false,
          error: null,
        });
      }, 500);
    } catch (error) {
      console.error("TON Disconnect error:", error);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to disconnect wallet",
      }));
    }
  }, []);

  const signMessage = useCallback(
    async (message: string, address?: string) => {
      try {
        // Use provided address or fall back to state address
        const walletAddress = address || state.address;

        if (!walletAddress) {
          throw new Error("Wallet address not available");
        }

        setState((prev) => ({ ...prev, isLoading: true, error: null }));

        // Simulate message signing
        const mockSignature = `mock_signature_${Date.now()}_${message.slice(0, 8)}`;

        setState((prev) => ({ ...prev, isLoading: false }));
        return {
          signature: mockSignature,
          message,
          walletStateInit: undefined,
        };
      } catch (error) {
        console.error("TON Sign message error:", error);
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error:
            error instanceof Error ? error.message : "Failed to sign message",
        }));
        return null;
      }
    },
    [state.address]
  );

  return { ...state, connect, disconnect, signMessage };
};

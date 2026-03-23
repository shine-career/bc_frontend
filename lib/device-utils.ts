/**
 * Device information utilities for logout and authentication tracking
 */

/**
 * Device information structure matching backend expectations
 */
export interface DeviceInfo {
  device_id: string;
  device_type: string;
  browser: string | null;
}

/**
 * Generate or retrieve a persistent device ID from localStorage
 * This ID helps track different devices/browsers for the same user
 */
export function getDeviceId(): string {
  if (typeof window === "undefined") {
    return "server-side-render";
  }

  const DEVICE_ID_KEY = "device_id";
  let deviceId = localStorage.getItem(DEVICE_ID_KEY);

  if (!deviceId) {
    // Generate a new device ID using timestamp and random values
    deviceId = `device_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
    localStorage.setItem(DEVICE_ID_KEY, deviceId);
  }

  return deviceId;
}

/**
 * Detect device type based on screen size and user agent
 * Returns "mobile", "tablet", or "desktop"
 */
export function getDeviceType(): string {
  if (typeof window === "undefined") {
    return "desktop";
  }

  const userAgent = navigator.userAgent.toLowerCase();
  const width = window.innerWidth;

  // Check for mobile devices
  const isMobileUA =
    /android|webos|iphone|ipod|blackberry|iemobile|opera mini/i.test(userAgent);

  // Check for tablet devices
  const isTabletUA = /ipad|android(?!.*mobile)|tablet/i.test(userAgent);

  // Determine by screen width (common breakpoints)
  if (width < 768 || isMobileUA) {
    return "mobile";
  } else if (width >= 768 && width <= 1024 && isTabletUA) {
    return "tablet";
  } else {
    return "desktop";
  }
}

/**
 * Extract browser name and version from user agent
 * Returns browser name like "Chrome", "Firefox", "Safari", etc.
 */
export function getBrowserInfo(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  const userAgent = navigator.userAgent;
  let browserName: string | null = null;

  // Detect browser using user agent
  if (userAgent.includes("Firefox/")) {
    browserName = "Firefox";
  } else if (userAgent.includes("Edg/")) {
    browserName = "Edge";
  } else if (userAgent.includes("Chrome/")) {
    // Chrome detection should come after Edge since Edge also contains "Chrome"
    browserName = "Chrome";
  } else if (userAgent.includes("Safari/") && !userAgent.includes("Chrome")) {
    browserName = "Safari";
  } else if (userAgent.includes("OPR/") || userAgent.includes("Opera/")) {
    browserName = "Opera";
  } else if (userAgent.includes("Trident/") || userAgent.includes("MSIE")) {
    browserName = "Internet Explorer";
  }

  return browserName;
}

/**
 * Get complete device information for logout/auth tracking
 * Combines device ID, type, and browser info
 */
export function getDeviceInfo(): DeviceInfo {
  return {
    device_id: getDeviceId(),
    device_type: getDeviceType(),
    browser: getBrowserInfo(),
  };
}

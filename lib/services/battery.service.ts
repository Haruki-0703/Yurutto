/**
 * Battery Service
 * Handles battery level monitoring and updates
 */

import { useEffect, useState } from "react";
import * as Battery from "expo-battery";
import { updateUserBattery } from "@/lib/repositories/user.repository";

export interface BatteryInfo {
  level: number; // 0-1
  isCharging: boolean;
  isLowPowerMode: boolean;
}

/**
 * Hook to monitor battery level
 */
export function useBatteryMonitor(uid: string | null) {
  const [battery, setBattery] = useState<BatteryInfo>({
    level: 1,
    isCharging: false,
    isLowPowerMode: false,
  });

  useEffect(() => {
    if (!uid) return;

    let isMounted = true;
    let interval: ReturnType<typeof setInterval> | null = null;

    const updateBattery = async () => {
      try {
        const level = await Battery.getBatteryLevelAsync();
        const state = await Battery.getBatteryStateAsync();
        const isLowPowerMode = await Battery.isLowPowerModeEnabledAsync();

        if (isMounted) {
          const batteryInfo: BatteryInfo = {
            level,
            isCharging: state === Battery.BatteryState.CHARGING || state === Battery.BatteryState.FULL,
            isLowPowerMode,
          };

          setBattery(batteryInfo);

          // Update Firestore with battery info
          try {
            await updateUserBattery(uid, Math.round(level * 100), batteryInfo.isCharging);
          } catch (error) {
            console.error("[Battery] Failed to update Firestore:", error);
          }
        }
      } catch (error) {
        console.error("[Battery] Failed to get battery info:", error);
      }
    };

    // Initial update
    updateBattery();

    // Set up interval to check battery every 30 seconds
    interval = setInterval(updateBattery, 30000);

    // Subscribe to battery state changes
    const subscription = Battery.addBatteryStateListener(updateBattery);

    return () => {
      isMounted = false;
      if (interval) clearInterval(interval);
      subscription?.remove();
    };
  }, [uid]);

  return battery;
}

/**
 * Get current battery level as percentage
 */
export async function getBatteryPercentage(): Promise<number> {
  try {
    const level = await Battery.getBatteryLevelAsync();
    return Math.round(level * 100);
  } catch (error) {
    console.error("[Battery] Failed to get battery level:", error);
    return 100;
  }
}

/**
 * Check if device is charging
 */
export async function isDeviceCharging(): Promise<boolean> {
  try {
    const state = await Battery.getBatteryStateAsync();
    return state === Battery.BatteryState.CHARGING || state === Battery.BatteryState.FULL;
  } catch (error) {
    console.error("[Battery] Failed to get charging state:", error);
    return false;
  }
}

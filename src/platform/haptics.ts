import { Haptics, ImpactStyle } from "@capacitor/haptics";

export async function impact(enabled: boolean): Promise<void> {
  if (!enabled) return;
  try {
    await Haptics.impact({ style: ImpactStyle.Light });
  } catch {
    // Web and unsupported devices safely ignore native haptics.
  }
}

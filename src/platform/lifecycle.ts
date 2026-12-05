import { App } from "@capacitor/app";

export async function registerLifecycle(onBack: () => void): Promise<void> {
  try {
    await App.addListener("appStateChange", ({ isActive }) => {
      document.body.dataset.appActive = String(isActive);
    });
    await App.addListener("backButton", () => onBack());
  } catch {
    // Browser builds and unsupported shells do not expose native lifecycle events.
  }
}

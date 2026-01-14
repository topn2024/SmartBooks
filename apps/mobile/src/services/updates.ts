import * as Updates from 'expo-updates';
import { Platform } from 'react-native';

export interface UpdateInfo {
  isAvailable: boolean;
  isDownloading: boolean;
  isDownloaded: boolean;
  updateId?: string;
  error?: string;
}

export interface UpdateCheckResult {
  isAvailable: boolean;
  updateId?: string;
}

class UpdateService {
  private isChecking = false;
  private isDownloading = false;

  /**
   * Check if updates are enabled (only in production builds)
   */
  isEnabled(): boolean {
    return !__DEV__ && Updates.isEnabled;
  }

  /**
   * Get the current update ID
   */
  getCurrentUpdateId(): string | null {
    return Updates.updateId;
  }

  /**
   * Get the current runtime version
   */
  getRuntimeVersion(): string | null {
    return Updates.runtimeVersion;
  }

  /**
   * Get the current channel
   */
  getChannel(): string | null {
    return Updates.channel;
  }

  /**
   * Check for available updates
   */
  async checkForUpdate(): Promise<UpdateCheckResult> {
    if (!this.isEnabled()) {
      console.log('[Updates] Updates not enabled in development mode');
      return { isAvailable: false };
    }

    if (this.isChecking) {
      console.log('[Updates] Already checking for updates');
      return { isAvailable: false };
    }

    this.isChecking = true;

    try {
      console.log('[Updates] Checking for updates...');
      const update = await Updates.checkForUpdateAsync();

      console.log('[Updates] Check result:', {
        isAvailable: update.isAvailable,
      });

      return {
        isAvailable: update.isAvailable,
        updateId: update.isAvailable && 'manifest' in update && update.manifest ?
          (update.manifest as any).id : undefined,
      };
    } catch (error: any) {
      console.error('[Updates] Check failed:', error.message);
      return { isAvailable: false };
    } finally {
      this.isChecking = false;
    }
  }

  /**
   * Download and apply update
   */
  async fetchUpdate(): Promise<boolean> {
    if (!this.isEnabled()) {
      return false;
    }

    if (this.isDownloading) {
      console.log('[Updates] Already downloading update');
      return false;
    }

    this.isDownloading = true;

    try {
      console.log('[Updates] Downloading update...');
      const result = await Updates.fetchUpdateAsync();

      if (result.isNew) {
        console.log('[Updates] New update downloaded');
        return true;
      }

      return false;
    } catch (error: any) {
      console.error('[Updates] Download failed:', error.message);
      return false;
    } finally {
      this.isDownloading = false;
    }
  }

  /**
   * Reload the app to apply update
   */
  async reloadApp(): Promise<void> {
    try {
      console.log('[Updates] Reloading app...');
      await Updates.reloadAsync();
    } catch (error: any) {
      console.error('[Updates] Reload failed:', error.message);
      throw error;
    }
  }

  /**
   * Check, download, and apply update in one go
   */
  async checkAndApplyUpdate(options?: {
    showAlert?: boolean;
    forceUpdate?: boolean;
  }): Promise<boolean> {
    const { forceUpdate = false } = options || {};

    const checkResult = await this.checkForUpdate();

    if (!checkResult.isAvailable) {
      return false;
    }

    const downloaded = await this.fetchUpdate();

    if (downloaded) {
      if (forceUpdate) {
        await this.reloadApp();
        return true;
      }

      // Return true to let the caller decide how to handle
      return true;
    }

    return false;
  }

  /**
   * Get update status for debugging
   */
  getDebugInfo(): Record<string, any> {
    return {
      isEnabled: this.isEnabled(),
      isDev: __DEV__,
      platform: Platform.OS,
      updateId: this.getCurrentUpdateId(),
      runtimeVersion: this.getRuntimeVersion(),
      channel: this.getChannel(),
      createdAt: Updates.createdAt?.toISOString(),
      isEmbeddedLaunch: Updates.isEmbeddedLaunch,
    };
  }
}

export const updateService = new UpdateService();

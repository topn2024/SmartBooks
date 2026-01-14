import { useCallback, useEffect } from 'react';
import { Alert, AppState, AppStateStatus } from 'react-native';
import * as Updates from 'expo-updates';
import { updateService, UpdateInfo } from '../services/updates';

interface UseUpdatesOptions {
  checkOnMount?: boolean;
  checkOnFocus?: boolean;
  showUpdateAlert?: boolean;
  autoDownload?: boolean;
}

interface UseUpdatesReturn {
  updateInfo: UpdateInfo;
  checkForUpdate: () => Promise<void>;
  downloadUpdate: () => Promise<void>;
  applyUpdate: () => Promise<void>;
  isChecking: boolean;
  isDownloading: boolean;
}

export function useUpdates(options: UseUpdatesOptions = {}): UseUpdatesReturn {
  const {
    checkOnMount = true,
    checkOnFocus = true,
    showUpdateAlert = true,
    autoDownload = false,
  } = options;

  // Use the built-in hook from expo-updates
  const updatesState = Updates.useUpdates();

  const updateInfo: UpdateInfo = {
    isAvailable: updatesState.isUpdateAvailable,
    isDownloading: updatesState.isDownloading,
    isDownloaded: updatesState.isUpdatePending,
    updateId: updatesState.availableUpdate?.updateId,
    error: updatesState.checkError?.message || updatesState.downloadError?.message,
  };

  const checkForUpdate = useCallback(async () => {
    if (!updateService.isEnabled()) {
      return;
    }

    try {
      await Updates.checkForUpdateAsync();
    } catch (error: any) {
      console.error('[Updates] Check failed:', error.message);
    }
  }, []);

  const downloadUpdate = useCallback(async () => {
    try {
      await Updates.fetchUpdateAsync();
    } catch (error: any) {
      console.error('[Updates] Download failed:', error.message);
    }
  }, []);

  const applyUpdate = useCallback(async () => {
    try {
      await Updates.reloadAsync();
    } catch (error: any) {
      Alert.alert('更新失败', '应用更新失败，请稍后重试');
    }
  }, []);

  const showUpdateAvailableAlert = useCallback(() => {
    Alert.alert(
      '发现新版本',
      '有新的应用更新可用，是否立即下载？',
      [
        { text: '稍后', style: 'cancel' },
        { text: '下载', onPress: downloadUpdate },
      ]
    );
  }, [downloadUpdate]);

  const showUpdateReadyAlert = useCallback(() => {
    Alert.alert(
      '更新已就绪',
      '新版本已下载完成，是否立即重启应用以完成更新？',
      [
        { text: '稍后', style: 'cancel' },
        { text: '立即重启', onPress: applyUpdate },
      ]
    );
  }, [applyUpdate]);

  // Check on mount
  useEffect(() => {
    if (checkOnMount && updateService.isEnabled()) {
      // Delay check to avoid blocking app startup
      const timer = setTimeout(() => {
        checkForUpdate();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [checkOnMount, checkForUpdate]);

  // Check on app focus
  useEffect(() => {
    if (!checkOnFocus || !updateService.isEnabled()) {
      return;
    }

    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        checkForUpdate();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
    };
  }, [checkOnFocus, checkForUpdate]);

  // Show alert when update becomes available
  useEffect(() => {
    if (updatesState.isUpdateAvailable && showUpdateAlert && !autoDownload) {
      showUpdateAvailableAlert();
    }
  }, [updatesState.isUpdateAvailable, showUpdateAlert, autoDownload, showUpdateAvailableAlert]);

  // Auto download if enabled
  useEffect(() => {
    if (updatesState.isUpdateAvailable && autoDownload && !updatesState.isDownloading) {
      downloadUpdate();
    }
  }, [updatesState.isUpdateAvailable, autoDownload, updatesState.isDownloading, downloadUpdate]);

  // Show alert when update is downloaded
  useEffect(() => {
    if (updatesState.isUpdatePending && showUpdateAlert) {
      showUpdateReadyAlert();
    }
  }, [updatesState.isUpdatePending, showUpdateAlert, showUpdateReadyAlert]);

  return {
    updateInfo,
    checkForUpdate,
    downloadUpdate,
    applyUpdate,
    isChecking: updatesState.isChecking,
    isDownloading: updatesState.isDownloading,
  };
}

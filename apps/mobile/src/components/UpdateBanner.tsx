import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUpdates } from '../hooks/useUpdates';

interface UpdateBannerProps {
  onDismiss?: () => void;
}

export default function UpdateBanner({ onDismiss }: UpdateBannerProps) {
  const {
    updateInfo,
    downloadUpdate,
    applyUpdate,
    isDownloading,
  } = useUpdates({
    checkOnMount: true,
    checkOnFocus: true,
    showUpdateAlert: false, // We'll use the banner instead
    autoDownload: false,
  });

  if (!updateInfo.isAvailable && !updateInfo.isDownloaded) {
    return null;
  }

  if (updateInfo.isDownloaded) {
    return (
      <View style={[styles.container, styles.containerReady]}>
        <View style={styles.content}>
          <Ionicons name="checkmark-circle" size={20} color="#52c41a" />
          <Text style={styles.text}>新版本已就绪</Text>
        </View>
        <TouchableOpacity style={styles.button} onPress={applyUpdate}>
          <Text style={styles.buttonText}>立即更新</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (isDownloading) {
    return (
      <View style={styles.container}>
        <View style={styles.content}>
          <ActivityIndicator size="small" color="#1890ff" />
          <Text style={styles.text}>正在下载更新...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Ionicons name="cloud-download" size={20} color="#1890ff" />
        <Text style={styles.text}>发现新版本</Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.button} onPress={downloadUpdate}>
          <Text style={styles.buttonText}>下载</Text>
        </TouchableOpacity>
        {onDismiss && (
          <TouchableOpacity onPress={onDismiss} style={styles.dismissBtn}>
            <Ionicons name="close" size={20} color="#999" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#e6f7ff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#91d5ff',
  },
  containerReady: {
    backgroundColor: '#f6ffed',
    borderBottomColor: '#b7eb8f',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  text: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#1890ff',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 4,
  },
  buttonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '500',
  },
  dismissBtn: {
    marginLeft: 12,
    padding: 4,
  },
});

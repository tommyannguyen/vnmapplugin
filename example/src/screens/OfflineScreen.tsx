import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  offlineManagerMapLibre,
  type MapLibreOfflinePack,
} from '@vnmapplugin/maps';

import { colors, radius, spacing } from '../styles/brand';

// Quận 1, TP.HCM
const Q1_BOUNDS: [number, number, number, number] = [
  106.685, 10.765, 106.71, 10.79,
];
const PACK_NAME = 'q1-hcm';
// MapLibre native downloads offline styles by URL (inline JSON is not accepted).
// Dùng style VNMap (cùng biến môi trường VNMAP_STYLE_URL với MapScreen), không
// mặc định style demo ngoài: MapLibre native 13.2 SIGABRT (std::regex_error,
// thread DatabaseFileSource) khi tải offline style có glyphs trên
// demotiles.maplibre.org (đã tái hiện trên emulator, xem card S7-E1-T1).
const DEFAULT_STYLE_URL: string = process.env.VNMAP_STYLE_URL ?? '';

export function OfflineScreen() {
  const navigation = useNavigation<any>();
  const [styleURL, setStyleURL] = useState(DEFAULT_STYLE_URL);
  const [packs, setPacks] = useState<MapLibreOfflinePack[]>([]);
  const [progress, setProgress] = useState<string>('');
  const [error, setError] = useState<string>('');

  const refresh = useCallback(async () => {
    setPacks(await offlineManagerMapLibre.getPacks());
  }, []);

  useEffect(() => {
    refresh().catch((e) => setError(String(e?.message ?? e)));
  }, [refresh]);

  const download = useCallback(async () => {
    setError('');
    setProgress('Bắt đầu tải...');
    try {
      await offlineManagerMapLibre.createPack(
        {
          name: PACK_NAME,
          styleURL,
          bounds: Q1_BOUNDS,
          minZoom: 12,
          maxZoom: 16,
        },
        (_pack, status) => {
          setProgress(
            `${status.state} ${status.percentage.toFixed(0)}% (${status.completedTileCount} tile)`,
          );
          if (status.state === 'complete') {
            refresh();
          }
        },
        (_pack, err) => setError(err.message),
      );
      await refresh();
    } catch (e: any) {
      setProgress('');
      setError(String(e?.message ?? e));
    }
  }, [styleURL, refresh]);

  const remove = useCallback(
    async (name: string) => {
      await offlineManagerMapLibre.deletePack(name);
      await refresh();
    },
    [refresh],
  );

  const reset = useCallback(async () => {
    await offlineManagerMapLibre.resetDatabase();
    setProgress('');
    await refresh();
  }, [refresh]);

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.link}>{'< Quay lại'}</Text>
      </TouchableOpacity>
      <Text style={styles.title}>Bản đồ offline (Q1 HCM, z12-16)</Text>
      <TextInput
        style={styles.input}
        value={styleURL}
        onChangeText={setStyleURL}
        autoCapitalize="none"
        autoCorrect={false}
        placeholder="Style URL"
      />
      <TouchableOpacity
        style={[styles.button, !styleURL && styles.buttonDisabled]}
        onPress={download}
        disabled={!styleURL}
      >
        <Text style={styles.buttonText}>Tải vùng offline</Text>
      </TouchableOpacity>
      {!styleURL && (
        <Text style={styles.text}>
          Nhập URL style MapLibre của VNMap (hoặc đặt VNMAP_STYLE_URL).
        </Text>
      )}
      {!!progress && <Text style={styles.text}>{progress}</Text>}
      {!!error && <Text style={styles.error}>{error}</Text>}
      <FlatList
        data={packs}
        keyExtractor={(pack) => pack.id}
        ListEmptyComponent={<Text style={styles.text}>Chưa có gói offline</Text>}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.text}>{item.name}</Text>
            <TouchableOpacity onPress={() => remove(item.name)}>
              <Text style={styles.error}>Xoá</Text>
            </TouchableOpacity>
          </View>
        )}
      />
      <TouchableOpacity onPress={reset}>
        <Text style={styles.error}>Xoá toàn bộ dữ liệu offline</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    paddingTop: spacing.xl * 2,
    backgroundColor: colors.background,
    gap: spacing.md,
  },
  title: { fontSize: 18, fontWeight: '600', color: colors.textPrimary },
  link: { color: colors.primary, fontSize: 16 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.badge,
    padding: spacing.md,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius.btn,
    padding: spacing.md,
    alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.4 },
  buttonText: { color: colors.surface, fontWeight: '600' },
  text: { color: colors.textPrimary },
  error: { color: colors.error },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
});

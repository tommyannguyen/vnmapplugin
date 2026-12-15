import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export function MissingConfigScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Thiếu VNMAP_API_KEY</Text>
      <Text style={styles.body}>
        Sao chép example/.env.example thành example/.env, điền VNMAP_API_KEY
        (và tuỳ chọn VNMAP_STYLE_URL), rồi khởi động lại Metro với
        `yarn start --reset-cache`.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#f7f9fb',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a2332',
    marginBottom: 12,
  },
  body: {
    fontSize: 15,
    color: '#1a2332',
    textAlign: 'center',
  },
});

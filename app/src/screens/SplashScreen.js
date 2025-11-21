import React from "react";
import { View, Text, StyleSheet, ActivityIndicator, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function SplashScreen() {
  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.content}>
        {/* Use bundled app asset for logo */}
        <Image source={require("../../assets/images.jpeg")} style={styles.logo} resizeMode="cover" />
        <Text style={styles.title}>IOTWatch</Text>
        <ActivityIndicator size="small" color="#2563eb" style={{ marginTop: 12 }} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fb" },
  content: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: "#fff",
  },
  title: { fontSize: 20, fontWeight: "700", color: "#1f2937" },
});

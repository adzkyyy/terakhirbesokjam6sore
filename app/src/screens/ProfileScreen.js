import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Image, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../services/auth.js";
import { useNavigation } from "@react-navigation/native";
import { Api } from "../services/api.js";

export function ProfileScreen() {
  const { user, logout } = useAuth();
  const navigation = useNavigation();
  const { refreshUser } = useAuth();

  const [fullName, setFullName] = useState(user?.user_metadata?.full_name ?? "");
  const [avatarUrl, setAvatarUrl] = useState(user?.user_metadata?.avatar_url ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  async function handleLogout() {
    await logout();
    navigation.navigate("Monitoring");
  }

  async function handleSave() {
    setError(null);
    setSaving(true);
    try {
      await Api.updateProfile({ full_name: fullName, avatar_url: avatarUrl });
      await refreshUser();
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Profile</Text>
          {!user && <Text style={styles.meta}>No profile information available.</Text>}
          {user && (
            <View style={{ marginTop: 12 }}>
              <View style={{ alignItems: "center", marginBottom: 12 }}>
                {avatarUrl ? (
                  <Image source={{ uri: avatarUrl }} style={{ width: 80, height: 80, borderRadius: 40 }} />
                ) : (
                  <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: "#e6eefc" }} />
                )}
              </View>

              <Text style={styles.label}>Name</Text>
              <TextInput value={fullName} onChangeText={setFullName} style={styles.input} placeholder="Full name" />

              <Text style={styles.label}>Avatar URL</Text>
              <TextInput value={avatarUrl} onChangeText={setAvatarUrl} style={styles.input} placeholder="https://..." />

              <Text style={styles.label}>Email</Text>
              <Text style={styles.meta}>{user.email}</Text>

              <Text style={styles.label}>Role</Text>
              <Text style={styles.meta}>{user.role ?? "-"}</Text>
            </View>
          )}

          <TouchableOpacity style={[styles.button, { backgroundColor: "#2563eb" }]} onPress={handleSave} disabled={saving}>
            {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Save Profile</Text>}
          </TouchableOpacity>

          {error ? <Text style={[styles.errorText, { marginTop: 8 }]}>{error}</Text> : null}

          <TouchableOpacity style={styles.button} onPress={handleLogout}>
            <Text style={styles.buttonText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f8f9fb",
  },
  card: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    marginTop: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
  },
  label: {
    marginTop: 12,
    fontWeight: "600",
    color: "#444",
  },
  meta: {
    marginTop: 6,
    color: "#333",
  },
  input: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#d0d0d0",
    borderRadius: 8,
    padding: 12,
    backgroundColor: "#fff",
  },
  errorText: { marginTop: 8, color: "#c82333" },
  button: {
    marginTop: 20,
    backgroundColor: "#ef4444",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
});

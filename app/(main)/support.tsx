import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

export default function Support() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Support</Text>
      <Text style={styles.subtitle}>Need help? We’re here.</Text>

      <View style={styles.card}>
        <Text style={styles.option}>📩 Email Support</Text>
        <Text style={styles.option}>💬 Live Chat</Text>
        <Text style={styles.option}>📘 Help Center</Text>
      </View>

      <TouchableOpacity style={styles.primaryBtn}>
        <Text style={styles.primaryText}>Contact Support</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, flex: 1, backgroundColor: "#0a0a15" },
  title: { color: "#fff", fontSize: 24, fontWeight: "700" },
  subtitle: { color: "#8b8b9e", marginBottom: 20 },
  card: {
    backgroundColor: "#0f0f1f",
    padding: 20,
    borderRadius: 14,
    marginBottom: 20,
  },
  option: { color: "#fff", marginBottom: 12 },
  primaryBtn: {
    backgroundColor: "#00ffaa",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  primaryText: { color: "#0a0a15", fontWeight: "700" },
});

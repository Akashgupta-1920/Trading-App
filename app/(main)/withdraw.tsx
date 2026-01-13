import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function Withdraw() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Withdraw Funds</Text>
      <Text style={styles.subtitle}>Transfer money to your bank</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Withdrawable Balance</Text>
        <Text style={styles.amount}>₹1,20,000</Text>

        <TouchableOpacity style={styles.primaryBtn}>
          <Text style={styles.primaryText}>Withdraw Now</Text>
        </TouchableOpacity>
      </View>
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
  },
  label: { color: "#8b8b9e" },
  amount: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "700",
    marginVertical: 12,
  },
  primaryBtn: {
    backgroundColor: "#00ffaa",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  primaryText: { color: "#0a0a15", fontWeight: "700" },
});

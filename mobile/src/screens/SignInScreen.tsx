import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useMutation } from "convex/react";
import { useSignInWithUsernamePassword } from "@convex-dev/auth/methods/username-password/react";
import { api } from "../convexApi";
import { colors, fonts, radius, shadow } from "../theme";

const DEFAULT_ADMIN_EMAIL = "admin@classledger.app";
const DEFAULT_ADMIN_PASSWORD = "ClassLedger#2025";

export default function SignInScreen() {
  const { signIn, pending } = useSignInWithUsernamePassword({
    signInWithUsernamePassword: api.auth.signInWithEmailAndPassword,
  });
  const ensureDefaultAdmin = useMutation(api.setup.ensureDefaultAdmin);
  const [email, setEmail] = useState(DEFAULT_ADMIN_EMAIL);
  const [password, setPassword] = useState(DEFAULT_ADMIN_PASSWORD);
  const [error, setError] = useState<string | null>(null);
  const [provisioning, setProvisioning] = useState(true);

  useEffect(() => {
    let active = true;
    ensureDefaultAdmin({})
      .then((result) => {
        if (active && result?.email) setEmail(result.email);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setProvisioning(false);
      });
    return () => {
      active = false;
    };
  }, [ensureDefaultAdmin]);

  async function handleSignIn() {
    setError(null);
    const result = await signIn({ username: email.trim(), password });
    if (result.status !== "complete") {
      setError("Those credentials were not accepted. Check your email and password.");
    }
  }

  const busy = pending || provisioning;

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <LinearGradient
          colors={[colors.indigoSoft, colors.indigo]}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={styles.brandCard}
        >
          <View style={styles.brandMark}>
            <Ionicons name="school-outline" size={22} color={colors.indigo} />
          </View>
          <Text style={styles.brandName}>ClassLedger</Text>
          <Text style={styles.brandSub}>Staff sign in</Text>
        </LinearGradient>

        <View style={styles.card}>
          <View style={styles.lock}>
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.clay} />
          </View>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>
            Sign in with the email and password issued by your school administrator.
          </Text>

          {error ? (
            <View style={styles.error}>
              <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Text style={styles.label}>Email or teacher ID</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            placeholder="you@school.edu"
            placeholderTextColor={colors.inkSoft}
            editable={!busy}
            style={styles.input}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            placeholder="••••••••"
            placeholderTextColor={colors.inkSoft}
            editable={!busy}
            style={styles.input}
          />

          <Pressable
            onPress={handleSignIn}
            disabled={busy}
            style={({ pressed }) => [styles.button, (busy || pressed) && styles.buttonPressed]}
          >
            {busy ? <ActivityIndicator color={colors.surface} /> : <Text style={styles.buttonText}>Sign in</Text>}
          </Pressable>

          <Text style={styles.hint}>
            Default administrator <Text style={styles.hintStrong}>{DEFAULT_ADMIN_EMAIL}</Text> ·{" "}
            <Text style={styles.hintStrong}>{DEFAULT_ADMIN_PASSWORD}</Text>. Replace these defaults before real use.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.sand },
  content: { padding: 18, paddingTop: 48, paddingBottom: 40 },
  brandCard: { borderRadius: radius.lg, padding: 22, alignItems: "flex-start", gap: 4, ...shadow.card },
  brandMark: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", marginBottom: 10 },
  brandName: { fontFamily: fonts.displayBold, fontSize: 24, color: colors.surface },
  brandSub: { fontFamily: fonts.regular, fontSize: 13, color: "#cfc9e6" },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: 20, marginTop: 16, ...shadow.card },
  lock: { width: 38, height: 38, borderRadius: 12, backgroundColor: "#f8e2d9", alignItems: "center", justifyContent: "center" },
  title: { fontFamily: fonts.display, fontSize: 22, color: colors.ink, marginTop: 12 },
  subtitle: { fontFamily: fonts.regular, fontSize: 13, color: colors.inkSoft, marginTop: 4, marginBottom: 8, lineHeight: 19 },
  error: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#fbe6e2", borderRadius: radius.sm, padding: 10, marginTop: 8 },
  errorText: { flex: 1, fontFamily: fonts.medium, fontSize: 12, color: colors.danger },
  label: { fontFamily: fonts.medium, fontSize: 12, color: colors.inkSoft, marginTop: 14, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: colors.line, borderRadius: radius.sm, paddingHorizontal: 14, paddingVertical: 12, fontFamily: fonts.regular, fontSize: 14, color: colors.ink, backgroundColor: colors.surfaceAlt },
  button: { backgroundColor: colors.indigo, borderRadius: radius.sm, paddingVertical: 14, alignItems: "center", marginTop: 20 },
  buttonPressed: { opacity: 0.75 },
  buttonText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.surface },
  hint: { fontFamily: fonts.regular, fontSize: 11, color: colors.inkSoft, marginTop: 14, lineHeight: 16 },
  hintStrong: { fontFamily: fonts.semibold, color: colors.ink },
});

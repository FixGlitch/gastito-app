import React, { useState } from "react";
import { View, Text, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuthStore } from "../../lib/store/auth";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { UserPlus, ArrowLeft } from "lucide-react-native";

const registerSchema = z.object({
  name: z.string().min(2, "Ingresá tu nombre"),
  email: z.string().email("Ingresá un correo válido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterScreen() {
  const [error, setError] = useState("");
  const router = useRouter();
  const registerUser = useAuthStore((s) => s.register);
  const isLoading = useAuthStore((s) => s.isLoading);

  const { control, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    mode: 'onSubmit',
  });

  const onSubmit = async (data: RegisterForm) => {
    try {
      setError("");
      await registerUser({ name: data.name, email: data.email, password: data.password });
      router.replace("/(app)");
    } catch (err: any) {
      if (err.message?.includes("Network request failed") || err.message?.includes("fetch")) {
        setError("No pudimos conectarnos al servidor. Verificá que el backend esté funcionando.");
      } else {
        setError(err.message || "Error al registrarse");
      }
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-background"
    >
      <ScrollView
        contentContainerClassName="flex-grow justify-center px-6"
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View className="flex-row items-center mb-8">
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-10 h-10 rounded-xl bg-surface items-center justify-center border border-border/50"
          >
            <ArrowLeft size={20} color="#111827" />
          </TouchableOpacity>
          <View className="flex-1 items-center mr-10">
            <Text className="text-xl font-bold text-text-primary">Crear cuenta</Text>
          </View>
        </View>

        {/* Register Form */}
        <View className="bg-surface rounded-2xl p-6 border border-border/50"
          style={{
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.06,
            shadowRadius: 16,
            elevation: 3,
          }}
        >
          <Input
            control={control}
            name="name"
            placeholder="Tu nombre"
            label="Nombre"
            autoCapitalize="words"
            error={errors.name?.message}
          />

          <Input
            control={control}
            name="email"
            placeholder="tu@email.com"
            label="Correo electrónico"
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email?.message}
          />

          <Input
            control={control}
            name="password"
            placeholder="Mínimo 6 caracteres"
            label="Contraseña"
            secureTextEntry
            error={errors.password?.message}
          />

          {error ? (
            <View className="bg-alert-50 rounded-xl px-4 py-3 mb-4">
              <Text className="text-alert text-sm">{error}</Text>
            </View>
          ) : null}

          <Button
            title="Crear cuenta"
            onPress={handleSubmit(onSubmit)}
            loading={isLoading}
            size="lg"
            icon={<UserPlus size={18} color="white" />}
          />
        </View>

        {/* Login Link */}
        <View className="flex-row justify-center mt-8">
          <Text className="text-text-secondary">¿Ya tenés cuenta? </Text>
          <TouchableOpacity onPress={() => router.push("/(auth)/login")}>
            <Text className="text-primary font-semibold">Iniciá sesión</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

import { useState } from "react";
import { KeyboardAvoidingView, View } from "react-native";
import { Isian } from "@/components/isian";
import { Judul } from "@/components/judul";
import { Layar } from "@/components/layar";
import { PesanGagal } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { pesanError } from "@/lib/api";
import { useSesi } from "@/lib/sesi";

/** Halaman masuk untuk siswa. Admin memakai web. */
export default function Login() {
  const { masuk, pesan } = useSesi();
  const [nis, setNis] = useState("");
  const [password, setPassword] = useState("");
  const [gagal, setGagal] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);

  async function tekanMasuk() {
    if (!nis.trim() || !password) {
      setGagal("Isi NIS dan password dulu.");
      return;
    }
    setGagal(null);
    setMemproses(true);
    try {
      // Setelah berhasil, halaman ini diganti beranda oleh guard di layout utama.
      await masuk(nis.trim(), password);
    } catch (error) {
      setGagal(pesanError(error));
      setMemproses(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-permukaan">
      <Layar>
        <View className="grow justify-center gap-6">
          <View className="gap-1">
            <Judul>Pengaduan Sarana</Judul>
            <Text className="text-redup">
              Laporkan sarana sekolah yang rusak, lalu pantau perbaikannya.
            </Text>
          </View>
          <View className="gap-4">
            <Isian
              label="NIS"
              value={nis}
              onChangeText={setNis}
              inputMode="numeric"
              autoComplete="username"
              maxLength={10}
            />
            <Isian
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="current-password"
              maxLength={100}
              onSubmitEditing={tekanMasuk}
            />
            <PesanGagal pesan={gagal ?? pesan} />
            <Button disabled={memproses} onPress={tekanMasuk} className="min-h-[52px]">
              <Text className="text-[15px]">{memproses ? "Memeriksa..." : "Masuk"}</Text>
            </Button>
          </View>
        </View>
      </Layar>
    </KeyboardAvoidingView>
  );
}

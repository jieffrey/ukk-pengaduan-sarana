import type { ReactNode } from "react";
import { KeyboardAvoidingView, RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Muat } from "@/hooks/use-muat";
import { warna } from "@/lib/warna";

/** Jarak isi halaman dari tepi atas layar. */
export const JARAK_ATAS = 24;

type Props = {
  /** Kalau diisi, halamannya bisa dimuat ulang dengan menarik ke bawah. */
  segarkan?: Muat<unknown>["segarkan"];
  /** Bagian yang selalu terlihat di bawah, misalnya tombol kirim. */
  kaki?: ReactNode;
  children: ReactNode;
};

/** Isi satu halaman yang bisa digulir. Tanpa `kaki`, bagian bawahnya dilebihkan untuk menu pil. */
export function Layar({ segarkan, kaki, children }: Props) {
  const tepi = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-permukaan">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerClassName="mx-auto w-full max-w-[560px] grow gap-[18px] px-[18px]"
        contentContainerStyle={{
          paddingTop: tepi.top + JARAK_ATAS,
          paddingBottom: kaki ? 24 : tepi.bottom + 104,
        }}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          segarkan && (
            <RefreshControl
              {...segarkan}
              colors={[warna.aksi]}
              tintColor={warna.aksi}
              progressViewOffset={tepi.top}
            />
          )
        }
      >
        {children}
      </ScrollView>
      {kaki && (
        <View className="border-garis border-t bg-permukaan">
          <View
            className="mx-auto w-full max-w-[560px] gap-2.5 px-[18px] pt-3.5"
            style={{ paddingBottom: tepi.bottom + 18 }}
          >
            {kaki}
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

import type { ReactNode } from "react";
import { KeyboardAvoidingView, RefreshControl, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Muat } from "@/hooks/use-muat";
import { warna } from "@/lib/warna";

type Props = { segarkan?: Muat<unknown>["segarkan"]; children: ReactNode };

/**
 * Isi satu halaman yang bisa digulir. Bagian bawahnya dilebihkan supaya tidak tertutup menu.
 * Kalau `segarkan` diisi, halamannya bisa dimuat ulang dengan menarik ke bawah.
 */
export function Layar({ segarkan, children }: Props) {
  const tepi = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-permukaan">
      <ScrollView
        className="flex-1"
        contentContainerClassName="mx-auto w-full max-w-[560px] grow gap-[18px] px-[18px]"
        contentContainerStyle={{ paddingTop: tepi.top + 24, paddingBottom: tepi.bottom + 104 }}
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
    </KeyboardAvoidingView>
  );
}

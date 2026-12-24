import type { ReactNode } from "react";
import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/** Isi satu halaman yang bisa digulir. Bagian bawahnya dilebihkan supaya tidak tertutup menu. */
export function Layar({ children }: { children: ReactNode }) {
  const tepi = useSafeAreaInsets();
  return (
    <ScrollView
      className="flex-1 bg-permukaan"
      contentContainerClassName="mx-auto w-full max-w-[560px] grow gap-[18px] px-[18px]"
      contentContainerStyle={{ paddingTop: tepi.top + 24, paddingBottom: tepi.bottom + 104 }}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

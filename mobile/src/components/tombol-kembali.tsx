import { router } from "expo-router";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import { Pressable } from "react-native";
import { cn } from "@/lib/utils";
import { warna } from "@/lib/warna";

function kembali() {
  // Halaman yang dibuka langsung dari alamatnya tidak punya halaman sebelumnya.
  if (router.canGoBack()) router.back();
  else router.replace("/");
}

/** Tombol panah untuk kembali ke halaman sebelumnya. */
export function TombolKembali({ className }: { className?: string }) {
  return (
    <Pressable
      role="button"
      aria-label="Kembali"
      onPress={kembali}
      className={cn("size-11 items-center justify-center rounded-full active:bg-lembut", className)}
    >
      <ChevronLeft size={24} color={warna.teks} />
    </Pressable>
  );
}

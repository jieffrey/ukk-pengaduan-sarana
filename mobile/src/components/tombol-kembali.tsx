import { router } from "expo-router";
import ArrowLeft from "lucide-react-native/icons/arrow-left";
import { Pressable } from "react-native";
import { cn } from "@/lib/utils";
import { warna } from "@/lib/warna";

function kembali() {
  // Halaman yang dibuka langsung dari alamatnya tidak punya halaman sebelumnya.
  if (router.canGoBack()) router.back();
  else router.replace("/");
}

/** Tombol bulat untuk kembali ke halaman sebelumnya. */
export function TombolKembali({ className }: { className?: string }) {
  return (
    <Pressable
      role="button"
      aria-label="Kembali"
      onPress={kembali}
      className={cn(
        "size-[46px] items-center justify-center rounded-full border border-garis bg-permukaan active:bg-lembut",
        className,
      )}
    >
      <ArrowLeft size={21} color={warna.teks} />
    </Pressable>
  );
}

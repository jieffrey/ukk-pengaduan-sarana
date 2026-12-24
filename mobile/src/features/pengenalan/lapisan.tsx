import type { ReactNode } from "react";
import { StyleSheet } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";

type Props = {
  /** Lapisan ini milik langkah keberapa, dihitung dari 0. */
  langkah: number;
  /** Letak pengenalan sekarang. 0,5 berarti di tengah perpindahan dari langkah 0 ke langkah 1. */
  posisi: SharedValue<number>;
  /** Lebar layar. */
  lebar: number;
  bidang: string;
  children?: ReactNode;
};

/**
 * Bidang warna satu langkah. Bidangnya masuk dari kanan, tapi isinya diam di tempat: selama
 * bidangnya bergeser ke satu arah, isinya digeser balik sejauh itu. Jadi denahnya terlihat ditahan
 * dan hanya warnanya yang berganti. Yang berubah di tiap frame cuma transform dan opacity.
 */
export function Lapisan({ langkah, posisi, lebar, bidang, children }: Props) {
  const geserBidang = useAnimatedStyle(() => ({
    // Lapisan yang sudah tertutup penuh disembunyikan, supaya warnanya tidak mengintip di tepi.
    opacity: posisi.get() >= langkah + 1 ? 0 : 1,
    transform: [{ translateX: Math.max(0, langkah - posisi.get()) * lebar }],
  }));
  const geserBalik = useAnimatedStyle(() => ({
    transform: [{ translateX: -Math.max(0, langkah - posisi.get()) * lebar }],
  }));

  return (
    <Animated.View style={[gaya.bidang, { backgroundColor: bidang }, geserBidang]}>
      <Animated.View style={[StyleSheet.absoluteFill, geserBalik]}>{children}</Animated.View>
    </Animated.View>
  );
}

const gaya = StyleSheet.create({
  bidang: { ...StyleSheet.absoluteFill, overflow: "hidden" },
});

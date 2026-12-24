import { Redirect } from "expo-router";

/** Alamat yang tidak dikenal dibawa ke beranda. */
export default function TidakDitemukan() {
  return <Redirect href="/" />;
}

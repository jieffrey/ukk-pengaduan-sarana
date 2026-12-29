// Panel lapor di ruangan: siswa menempelkan kartu, lalu menekan tombol barang yang rusak.
// Laporannya dikirim ke backend lewat WiFi. WiFi, alamat backend, dan kuncinya ada di rahasia.h.
//
// Lampu kuning tiap barang:
//   mati  = tidak ada laporan
//   nyala = Menunggu
//   kedip = Proses
// Lampu hijau nyala = kartu dikenal, tombol bisa ditekan.
// Lampu merah nyala sebentar = ditolak, nyala terus = tidak tersambung ke backend.

#include <ArduinoJson.h>
#include <HTTPClient.h>
#include <MFRC522.h>
#include <SPI.h>
#include <WiFi.h>

#include "rahasia.h"

const int PIN_SCK = 18;
const int PIN_MISO = 19;
const int PIN_MOSI = 23;
const int PIN_SDA = 21;
const int PIN_RST = 22;
const int PIN_HIJAU = 16;
const int PIN_MERAH = 17;

const unsigned long LAMA_SESI = 15000;   // waktu untuk menekan tombol setelah kartu ditempel
const unsigned long LAMA_MERAH = 1000;
const unsigned long LAMA_KEDIP = 400;
const unsigned long JEDA_TOMBOL = 50;    // tombol bergetar sebentar saat ditekan
const unsigned long JEDA_KARTU = 100;
const unsigned long JEDA_STATUS = 5000;
const int BATAS_WAKTU = 3000;            // paling lama menunggu backend

struct Barang {
  const char* nama;
  const char* kode;  // nama barangnya di API
  int pinTombol;
  int pinLed;
  String status;     // "Menunggu", "Proses", atau kosong
  bool ditekan;
  unsigned long berubahPada;
};

Barang daftarBarang[] = {
  { "AC", "ac", 32, 27, "", false, 0 },
  { "Lampu", "lampu", 33, 14, "", false, 0 },
  { "Proyektor", "proyektor", 25, 13, "", false, 0 },
  { "Meja/Kursi", "meja_kursi", 26, 4, "", false, 0 },
};

MFRC522 pembacaKartu(PIN_SDA, PIN_RST);

String ruangan;
String keadaanTerakhir;
bool tersambung = false;
String kartuAktif;  // kosong berarti lampu hijau mati
unsigned long sesiMulai = 0;
unsigned long merahMulai = 0;
bool ditolak = false;
unsigned long statusDiambilPada = 0;

// ---------------------------------------------------------------- backend

// Mengirim satu permintaan ke backend, dengan kunci alat di header.
// Input: path setelah /panel, dan isinya. Isi yang kosong berarti GET.
// Output: kode HTTP, atau angka negatif kalau backend tidak menjawab. Jawabannya masuk ke `balasan`.
int minta(const char* path, const String& isi, JsonDocument& balasan) {
  HTTPClient http;
  http.setConnectTimeout(BATAS_WAKTU);
  http.setTimeout(BATAS_WAKTU);
  http.begin(String(ALAMAT_BACKEND) + "/api/v1/panel" + path);
  http.addHeader("X-Kunci-Alat", KUNCI_ALAT);
  http.addHeader("Content-Type", "application/json");

  int kode = isi.isEmpty() ? http.GET() : http.POST(isi);
  if (kode > 0) deserializeJson(balasan, http.getString());
  http.end();
  return kode;
}

// Mengambil pesan gagal dari backend. Kalau tidak ada, berarti backendnya tidak bisa dihubungi.
String pesanGagal(JsonDocument& balasan) {
  return balasan["message"] | "Tidak tersambung";
}

// Mengambil nama ruangan dan status tiap barang, sekaligus memeriksa sambungannya.
void ambilStatus() {
  JsonDocument balasan;
  tersambung = minta("", "", balasan) == 200;
  statusDiambilPada = millis();

  if (tersambung) {
    ruangan = balasan["data"]["ruangan"] | "";
    for (Barang& barang : daftarBarang) {
      barang.status = balasan["data"]["status"][barang.kode] | "";
    }
  }

  String keadaan = tersambung ? "Panel lapor " + ruangan + " siap. Tempelkan kartu."
                              : pesanGagal(balasan) + ". Dicoba lagi tiap 5 detik.";
  if (keadaan != keadaanTerakhir) Serial.println(keadaan);
  keadaanTerakhir = keadaan;
}

// ---------------------------------------------------------------- panel

// Menyalakan lampu merah sebentar, tanpa menghentikan bagian lain.
void tolak(const String& pesan) {
  Serial.println(pesan + ".");
  ditolak = true;
  merahMulai = millis();
}

// Mengubah UID kartu yang baru dibaca jadi teks, misalnya "01:02:03:04".
String bacaUid() {
  String uid;
  for (int i = 0; i < pembacaKartu.uid.size; i++) {
    char angka[4];
    snprintf(angka, sizeof(angka), i == 0 ? "%02X" : ":%02X", pembacaKartu.uid.uidByte[i]);
    uid += angka;
  }
  return uid;
}

void periksaKartu() {
  static unsigned long terakhir = 0;
  if (millis() - terakhir < JEDA_KARTU) return;
  terakhir = millis();

  if (!pembacaKartu.PICC_IsNewCardPresent() || !pembacaKartu.PICC_ReadCardSerial()) return;
  String uid = bacaUid();
  pembacaKartu.PICC_HaltA();  // supaya kartu yang masih menempel tidak dibaca terus

  // Kartu baru selalu mengakhiri sesi sebelumnya, juga kalau kartunya tidak terdaftar.
  kartuAktif = "";
  JsonDocument balasan;
  if (minta("/kartu", "{\"uid\":\"" + uid + "\"}", balasan) != 200) {
    tolak(pesanGagal(balasan));
    return;
  }
  kartuAktif = uid;
  sesiMulai = millis();
  Serial.printf("Halo %s. Tekan tombol barang yang rusak.\n", balasan["data"]["nama"] | "");
}

void tombolDitekan(Barang& barang) {
  if (kartuAktif.isEmpty()) {
    tolak("Tempelkan kartu dulu");
    return;
  }
  JsonDocument balasan;
  String isi = "{\"uid\":\"" + kartuAktif + "\",\"barang\":\"" + barang.kode + "\"}";
  int kode = minta("/laporan", isi, balasan);
  sesiMulai = millis();

  // 201 berarti laporan baru, 200 berarti ikut di laporan yang sudah ada.
  if (kode != 200 && kode != 201) {
    tolak(pesanGagal(balasan));
    return;
  }
  ambilStatus();  // lampunya langsung berubah, tanpa menunggu putaran berikutnya
  if (kode == 201) {
    Serial.printf("%s di %s dilaporkan.\n", barang.nama, ruangan.c_str());
  } else {
    Serial.printf("%s di %s sudah dilaporkan, kamu ikut. Jumlahnya %d siswa.\n", barang.nama,
                  ruangan.c_str(), balasan["data"]["jumlah"] | 0);
  }
}

void periksaTombol() {
  for (Barang& barang : daftarBarang) {
    bool ditekan = digitalRead(barang.pinTombol) == LOW;
    if (ditekan == barang.ditekan || millis() - barang.berubahPada < JEDA_TOMBOL) continue;
    barang.ditekan = ditekan;
    barang.berubahPada = millis();
    if (ditekan) tombolDitekan(barang);
  }
}

void perbaruiLampu() {
  bool kedip = (millis() / LAMA_KEDIP) % 2 == 0;
  for (const Barang& barang : daftarBarang) {
    digitalWrite(barang.pinLed, barang.status == "Menunggu" || (barang.status == "Proses" && kedip));
  }

  if (!kartuAktif.isEmpty() && millis() - sesiMulai >= LAMA_SESI) {
    kartuAktif = "";
    Serial.println("Waktu habis. Tempelkan kartu lagi untuk melapor.");
  }
  digitalWrite(PIN_HIJAU, !kartuAktif.isEmpty());

  if (millis() - merahMulai >= LAMA_MERAH) ditolak = false;
  digitalWrite(PIN_MERAH, ditolak || !tersambung);
}

void setup() {
  Serial.begin(115200);
  for (const Barang& barang : daftarBarang) {
    pinMode(barang.pinTombol, INPUT_PULLUP);  // LOW saat ditekan
    pinMode(barang.pinLed, OUTPUT);
  }
  pinMode(PIN_HIJAU, OUTPUT);
  pinMode(PIN_MERAH, OUTPUT);
  digitalWrite(PIN_MERAH, HIGH);  // belum tersambung

  SPI.begin(PIN_SCK, PIN_MISO, PIN_MOSI, PIN_SDA);
  pembacaKartu.PCD_Init();

  // Kalau putus di tengah jalan, WiFi menyambung lagi sendiri.
  WiFi.mode(WIFI_STA);
  WiFi.begin(NAMA_WIFI, PASSWORD_WIFI);
  Serial.printf("\nMenyambung ke WiFi %s\n", NAMA_WIFI);
  for (int i = 0; i < 20 && WiFi.status() != WL_CONNECTED; i++) delay(500);
  Serial.println(WiFi.status() == WL_CONNECTED ? "WiFi tersambung."
                                               : "WiFi belum tersambung, dicoba terus.");
  ambilStatus();
}

void loop() {
  if (millis() - statusDiambilPada >= JEDA_STATUS) ambilStatus();
  periksaKartu();
  periksaTombol();
  perbaruiLampu();
  delay(5);
}

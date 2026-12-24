// Panel lapor di ruangan: siswa menempelkan kartu, lalu menekan tombol barang yang rusak.
//
// Lampu kuning tiap barang menunjukkan status laporannya:
//   mati   = tidak ada laporan
//   nyala  = Menunggu
//   kedip  = Proses
//
// Ini versi simulasi. Laporan disimpan di memori ESP32, belum dikirim ke backend.
// Tindakan admin ditiru lewat Serial Monitor, contohnya: proses ac, selesai ac

#include <MFRC522.h>
#include <SPI.h>

const char* RUANGAN = "Ruang 13";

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

enum Status { AMAN, MENUNGGU, PROSES };

struct Siswa {
  const char* uid;
  const char* nama;
};

const Siswa DAFTAR_SISWA[] = {
  { "01:02:03:04", "Adi Pratama" },    // kartu biru di Wokwi
  { "11:22:33:44", "Bunga Lestari" },  // kartu hijau di Wokwi
};
const int JUMLAH_SISWA = sizeof(DAFTAR_SISWA) / sizeof(DAFTAR_SISWA[0]);

struct Barang {
  const char* nama;
  const char* perintah;  // nama pendek untuk diketik di Serial Monitor
  int pinTombol;
  int pinLed;
  Status status;
  bool sudahIkut[JUMLAH_SISWA];  // siswa yang melapor atau menekan "saya juga"
  bool ditekan;
  unsigned long berubahPada;
};

Barang daftarBarang[] = {
  { "AC", "ac", 32, 27 },
  { "Lampu", "lampu", 33, 14 },
  { "Proyektor", "proyektor", 25, 13 },
  { "Meja/Kursi", "meja", 26, 4 },
};

MFRC522 pembacaKartu(PIN_SDA, PIN_RST);

const int TIDAK_ADA = -1;
int siswaAktif = TIDAK_ADA;
unsigned long sesiMulai = 0;
unsigned long merahMulai = 0;
bool merahNyala = false;

// ---------------------------------------------------------------- server tiruan

// Mencatat laporan satu siswa. Kalau barangnya sudah dilaporkan, siswa itu ikut di laporan yang ada.
// Input: barang dan nomor siswa. Output: false kalau siswa itu sudah pernah ikut.
bool kirimLaporan(Barang& barang, int siswa) {
  if (barang.sudahIkut[siswa]) return false;
  barang.sudahIkut[siswa] = true;
  if (barang.status == AMAN) barang.status = MENUNGGU;
  return true;
}

// Menghitung siswa yang ikut di laporan sebuah barang.
int jumlahIkut(const Barang& barang) {
  int jumlah = 0;
  for (bool ikut : barang.sudahIkut) {
    if (ikut) jumlah++;
  }
  return jumlah;
}

// Menjalankan satu perintah admin dari Serial Monitor, misalnya "proses ac".
void jalankanPerintah(String perintah) {
  perintah.trim();
  perintah.toLowerCase();
  if (perintah.isEmpty()) return;

  for (Barang& barang : daftarBarang) {
    if (perintah != String("proses ") + barang.perintah
        && perintah != String("selesai ") + barang.perintah) {
      continue;
    }
    if (barang.status == AMAN) {
      Serial.printf("%s tidak punya laporan.\n", barang.nama);
    } else if (perintah.startsWith("proses")) {
      barang.status = PROSES;
      Serial.printf("[Admin] %s sedang diproses.\n", barang.nama);
    } else {
      barang.status = AMAN;
      for (bool& ikut : barang.sudahIkut) ikut = false;
      Serial.printf("[Admin] %s selesai diperbaiki.\n", barang.nama);
    }
    return;
  }
  Serial.println("Perintah tidak dikenal. Contoh: proses ac, selesai lampu, proses meja");
}

// ---------------------------------------------------------------- panel

// Menyalakan lampu merah sebentar, tanpa menghentikan bagian lain.
void tolak(const char* pesan) {
  Serial.println(pesan);
  merahNyala = true;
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

// Mencari pemilik kartu. Output: nomor siswa, atau TIDAK_ADA.
int cariSiswa(const String& uid) {
  for (int i = 0; i < JUMLAH_SISWA; i++) {
    if (uid == DAFTAR_SISWA[i].uid) return i;
  }
  return TIDAK_ADA;
}

void periksaKartu() {
  static unsigned long terakhir = 0;
  if (millis() - terakhir < JEDA_KARTU) return;
  terakhir = millis();

  if (!pembacaKartu.PICC_IsNewCardPresent() || !pembacaKartu.PICC_ReadCardSerial()) return;
  String uid = bacaUid();
  pembacaKartu.PICC_HaltA();  // supaya kartu yang masih menempel tidak dibaca terus

  siswaAktif = cariSiswa(uid);
  if (siswaAktif == TIDAK_ADA) {
    tolak(("Kartu " + uid + " tidak terdaftar.").c_str());
    return;
  }
  sesiMulai = millis();
  Serial.printf("Halo %s. Tekan tombol barang yang rusak.\n", DAFTAR_SISWA[siswaAktif].nama);
}

void tombolDitekan(Barang& barang) {
  if (siswaAktif == TIDAK_ADA) {
    tolak("Tempelkan kartu dulu.");
    return;
  }
  sesiMulai = millis();
  bool sudahDilaporkan = barang.status != AMAN;
  if (!kirimLaporan(barang, siswaAktif)) {
    tolak("Kamu sudah ikut di laporan ini.");
  } else if (sudahDilaporkan) {
    Serial.printf("%s di %s sudah dilaporkan, kamu ikut. Jumlahnya %d siswa.\n", barang.nama,
                  RUANGAN, jumlahIkut(barang));
  } else {
    Serial.printf("%s di %s dilaporkan.\n", barang.nama, RUANGAN);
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
    digitalWrite(barang.pinLed, barang.status == MENUNGGU || (barang.status == PROSES && kedip));
  }

  if (siswaAktif != TIDAK_ADA && millis() - sesiMulai >= LAMA_SESI) {
    siswaAktif = TIDAK_ADA;
    Serial.println("Waktu habis. Tempelkan kartu lagi untuk melapor.");
  }
  digitalWrite(PIN_HIJAU, siswaAktif != TIDAK_ADA);

  if (millis() - merahMulai >= LAMA_MERAH) merahNyala = false;
  digitalWrite(PIN_MERAH, merahNyala);
}

void setup() {
  Serial.begin(115200);
  for (const Barang& barang : daftarBarang) {
    pinMode(barang.pinTombol, INPUT_PULLUP);  // LOW saat ditekan
    pinMode(barang.pinLed, OUTPUT);
  }
  pinMode(PIN_HIJAU, OUTPUT);
  pinMode(PIN_MERAH, OUTPUT);

  SPI.begin(PIN_SCK, PIN_MISO, PIN_MOSI, PIN_SDA);
  pembacaKartu.PCD_Init();

  Serial.printf("\nPanel lapor %s siap. Tempelkan kartu.\n", RUANGAN);
}

void loop() {
  periksaKartu();
  periksaTombol();
  if (Serial.available()) jalankanPerintah(Serial.readStringUntil('\n'));
  perbaruiLampu();
  delay(5);
}

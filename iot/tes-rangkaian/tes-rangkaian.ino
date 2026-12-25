// Memeriksa rangkaian panel tanpa WiFi dan backend. Upload ini dulu setelah merangkai.
//
// - Saat menyala, keenam lampu menyala bergantian: AC, Lampu, Proyektor, Meja/Kursi, hijau, merah.
// - Tombol yang ditahan menyalakan lampu kuning miliknya.
// - Kartu yang ditempelkan menyalakan lampu hijau, dan nomornya tampil di Serial Monitor.
// - Lampu merah menyala terus kalau RC522 tidak terbaca.
//
// Pinnya sama dengan panel.ino.

#include <MFRC522.h>
#include <SPI.h>

const int PIN_SCK = 18;
const int PIN_MISO = 19;
const int PIN_MOSI = 23;
const int PIN_SDA = 21;
const int PIN_RST = 22;
const int PIN_HIJAU = 16;
const int PIN_MERAH = 17;

const char* NAMA[] = { "AC", "Lampu", "Proyektor", "Meja/Kursi" };
const int PIN_TOMBOL[] = { 32, 33, 25, 26 };
const int PIN_KUNING[] = { 27, 14, 13, 4 };
const int JUMLAH = 4;

MFRC522 pembacaKartu(PIN_SDA, PIN_RST);
bool ditekan[JUMLAH];

void nyalakanSebentar(int pin, const char* nama) {
  Serial.printf("Lampu %s\n", nama);
  digitalWrite(pin, HIGH);
  delay(700);
  digitalWrite(pin, LOW);
}

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("\nTes rangkaian panel");

  for (int i = 0; i < JUMLAH; i++) {
    pinMode(PIN_TOMBOL[i], INPUT_PULLUP);  // LOW saat ditekan
    pinMode(PIN_KUNING[i], OUTPUT);
  }
  pinMode(PIN_HIJAU, OUTPUT);
  pinMode(PIN_MERAH, OUTPUT);

  for (int i = 0; i < JUMLAH; i++) nyalakanSebentar(PIN_KUNING[i], NAMA[i]);
  nyalakanSebentar(PIN_HIJAU, "hijau");
  nyalakanSebentar(PIN_MERAH, "merah");

  SPI.begin(PIN_SCK, PIN_MISO, PIN_MOSI, PIN_SDA);
  pembacaKartu.PCD_Init();
  // Kabel yang lepas terbaca sebagai 0x00 atau 0xFF.
  byte versi = pembacaKartu.PCD_ReadRegister(MFRC522::VersionReg);
  bool terbaca = versi != 0x00 && versi != 0xFF;
  digitalWrite(PIN_MERAH, !terbaca);
  Serial.println(terbaca ? "RC522 terbaca." : "RC522 TIDAK terbaca. Cek 7 kabelnya.");
  Serial.println("Tekan tiap tombol, lalu tempelkan kartu.");
}

void loop() {
  for (int i = 0; i < JUMLAH; i++) {
    bool sekarang = digitalRead(PIN_TOMBOL[i]) == LOW;
    if (sekarang && !ditekan[i]) Serial.printf("Tombol %s\n", NAMA[i]);
    ditekan[i] = sekarang;
    digitalWrite(PIN_KUNING[i], sekarang);
  }

  if (pembacaKartu.PICC_IsNewCardPresent() && pembacaKartu.PICC_ReadCardSerial()) {
    Serial.print("Kartu");
    for (int i = 0; i < pembacaKartu.uid.size; i++) {
      Serial.printf("%c%02X", i == 0 ? ' ' : ':', pembacaKartu.uid.uidByte[i]);
    }
    Serial.println();
    pembacaKartu.PICC_HaltA();
    digitalWrite(PIN_HIJAU, HIGH);
    delay(700);
    digitalWrite(PIN_HIJAU, LOW);
  }
  delay(20);
}

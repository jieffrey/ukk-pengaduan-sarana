// Salin file ini jadi rahasia.h di folder yang sama, lalu isi. rahasia.h tidak ikut ter-commit.
#pragma once

// ESP32 hanya bisa memakai WiFi 2,4 GHz.
const char* NAMA_WIFI = "";
const char* PASSWORD_WIFI = "";

// Alamat IP laptop di WiFi yang sama, bukan localhost. Contoh: http://192.168.1.10:4000
const char* ALAMAT_BACKEND = "";

// Kunci dari menu Panel di web admin. Hanya tampil sekali, saat panelnya dibuat atau kuncinya diganti.
const char* KUNCI_ALAT = "";

# Emotion Detection App 🇮🇩

Aplikasi deteksi emosi teks Bahasa Indonesia menggunakan **hybrid IndoBERT + Lexicon**.

---

## 🧠 Model
Menggabungkan dua pendekatan:
- **Lexicon-based**: Menghitung kemunculan kata beremosi.
- **BERT-based Semantic**: Representasi kontekstual dari IndoBERT (`indobenchmark/indobert-base-p1`).
- Hasil akhir = α * Lexicon + (1 - α) * Semantic

# Cara Menjalankan Aplikasi

### 1. Clone Repository
git clone https://github.com/username/Portfolio_1.git
cd Portfolio_1

### 2. Install Dependencies
pip install -r backend/requirements.txt

### 3. Jalankan Backend
cd backend
python app.py

### 4. Jalankan Frontend
Buka file:
frontend/index.html
di browser (double click atau open with browser)

### 5. Gunakan Aplikasi
- Masukkan teks Bahasa Indonesia
- Sistem akan mendeteksi emosi (senang, marah, sedih, dll)

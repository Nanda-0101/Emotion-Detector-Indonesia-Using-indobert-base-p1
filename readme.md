# Emotion Detection App 🇮🇩

Aplikasi deteksi emosi teks Bahasa Indonesia menggunakan **hybrid IndoBERT + Lexicon**.

---

## 🧠 Model
Menggabungkan dua pendekatan:
- **Lexicon-based**: Menghitung kemunculan kata beremosi.
- **BERT-based Semantic**: Representasi kontekstual dari IndoBERT (`indobenchmark/indobert-base-p1`).
- Hasil akhir = α * Lexicon + (1 - α) * Semantic


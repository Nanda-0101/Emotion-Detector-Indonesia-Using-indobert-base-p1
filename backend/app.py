from flask import Flask, request, jsonify
from flask_cors import CORS
import torch
import numpy as np
import pandas as pd
from transformers import AutoTokenizer, AutoModel
from sklearn.preprocessing import MinMaxScaler
import re

app = Flask(__name__)
CORS(app)  # ✅ Izinkan akses dari frontend

# ==============================================
# LOAD MODEL DAN LEXICON
# ==============================================
model_name = "indobenchmark/indobert-base-p1"
tokenizer = AutoTokenizer.from_pretrained(model_name)
bert = AutoModel.from_pretrained(model_name)
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
bert = bert.to(device)
bert.eval()

emotion_labels = [
    "senang", "sedih", "marah", "takut", "jijik",
    "terkejut", "cinta", "cemas", "malu", "iri", "benci", "netral"
]

# Load lexicon
df_lex = pd.read_csv("emotion_lexicon_indonesia.csv")
emotion_lexicon = {}
for emo in df_lex["Emosi"].unique():
    emotion_lexicon[emo.lower()] = df_lex[df_lex["Emosi"] == emo]["Kata"].str.lower().tolist()

# ==============================================
# HELPER FUNCTION
# ==============================================
def mean_pooling(model_output, attention_mask):
    token_embeddings = model_output[0]
    mask = attention_mask.unsqueeze(-1).expand(token_embeddings.size()).float()
    return torch.sum(token_embeddings * mask, 1) / torch.clamp(mask.sum(1), min=1e-9)

def get_embedding(text):
    encoded = tokenizer([text], padding=True, truncation=True, max_length=128, return_tensors="pt").to(device)
    with torch.no_grad():
        output = bert(**encoded)
    pooled = mean_pooling(output, encoded["attention_mask"])
    return pooled.cpu().numpy()[0]

def cosine_similarity(a, b):
    """
    Menghitung cosine similarity antara satu vektor (a)
    dan kumpulan vektor (b)
    """
    a_norm = a / np.linalg.norm(a)
    b_norm = b / np.linalg.norm(b, axis=1, keepdims=True)
    return np.dot(b_norm, a_norm)  # ✅ ubah urutan dot


def lexicon_score_prob(text):
    text = text.lower()
    words = re.findall(r'\b\w+\b', text)
    scores = np.zeros(len(emotion_labels))
    for i, emo in enumerate(emotion_labels):
        if emo in emotion_lexicon:
            matches = sum(1 for w in words if w in emotion_lexicon[emo])
            scores[i] = matches
    scores = scores + 1
    exp_scores = np.exp(scores - np.max(scores))
    return exp_scores / np.sum(exp_scores)

emotion_sentences = [", ".join(emotion_lexicon.get(e, [e])) for e in emotion_labels]
emotion_embeddings = np.array([get_embedding(sent) for sent in emotion_sentences])

# ==============================================
# API ENDPOINT
# ==============================================
@app.route("/predict", methods=["POST"])
def predict_emotion():
    data = request.get_json()
    print("Data diterima:", data)  # ✅ Debug log

    text = data.get("text", "")
    if not text:
        return jsonify({"error": "Teks tidak boleh kosong"}), 400

    lexicon_probs = lexicon_score_prob(text)
    doc_emb = get_embedding(text)
    semantic_sim = cosine_similarity(doc_emb, emotion_embeddings)
    semantic_sim = MinMaxScaler().fit_transform(semantic_sim.reshape(-1,1)).flatten()

    alpha = 0.5
    probs = alpha * lexicon_probs + (1 - alpha) * semantic_sim
    probs = MinMaxScaler().fit_transform(probs.reshape(-1,1)).flatten()
    probs = probs / probs.sum()

    result = {emo: float(p) for emo, p in zip(emotion_labels, probs)}
    predicted = emotion_labels[np.argmax(probs)]
    return jsonify({"text": text, "predicted": predicted, "probabilities": result})

@app.route("/", methods=["GET"])
def home():
    return jsonify({"message": "Emotion Detection API aktif 🚀"})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)

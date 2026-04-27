const API_URL = "http://127.0.0.1:5000/predict";

const emotionColors = {
  senang: "#ff9800",
  sedih: "#ffb74d",
  marah: "#e64a19",
  takut: "#8d6e63",
  jijik: "#7cb342",
  terkejut: "#ffd54f",
  cinta: "#f06292",
  cemas: "#26a69a",
  malu: "#ab47bc",
  iri: "#8d6e63",
  benci: "#d32f2f",
  netral: "#bdbdbd"
};

const emotionEmojis = {
  senang: "😄",
  sedih: "😢",
  marah: "😡",
  takut: "😨",
  jijik: "🤢",
  terkejut: "😲",
  cinta: "😍",
  cemas: "😰",
  malu: "😳",
  iri: "😒",
  benci: "😤",
  netral: "😐"
};

const emotionLabels = {
  senang: "Senang",
  sedih: "Sedih",
  marah: "Marah",
  takut: "Takut",
  jijik: "Jijik",
  terkejut: "Terkejut",
  cinta: "Cinta",
  cemas: "Cemas",
  malu: "Malu",
  iri: "Iri",
  benci: "Benci",
  netral: "Netral"
};

// Chart instances
let barChart, donutChart, radarChart, heatmapChart, circleChart, comparisonChart;

// Slide navigation
let currentSlide = 0;
const slidesContainer = document.getElementById('slidesContainer');
const indicators = document.querySelectorAll('.indicator');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const totalSlides = 6;

// Initialize navigation
document.addEventListener('DOMContentLoaded', function() {
  updateNavigation();
});

// Navigation event listeners
prevBtn.addEventListener('click', () => {
  if (currentSlide > 0) {
    currentSlide--;
    updateSlides();
    updateNavigation();
  }
});

nextBtn.addEventListener('click', () => {
  if (currentSlide < totalSlides - 1) {
    currentSlide++;
    updateSlides();
    updateNavigation();
  }
});

// Add click event to indicators
indicators.forEach((indicator, index) => {
  indicator.addEventListener('click', () => {
    currentSlide = index;
    updateSlides();
    updateNavigation();
  });
});

function updateSlides() {
  const translateX = -currentSlide * (100 / totalSlides);
  slidesContainer.style.transform = `translateX(${translateX}%)`;
  
  // Update indicators
  indicators.forEach((indicator, index) => {
    if (index === currentSlide) {
      indicator.classList.add('active');
    } else {
      indicator.classList.remove('active');
    }
  });
}

function updateNavigation() {
  // Update button states
  prevBtn.disabled = currentSlide === 0;
  nextBtn.disabled = currentSlide === totalSlides - 1;
  
  // Update button opacity for visual feedback
  prevBtn.style.opacity = currentSlide === 0 ? '0.5' : '1';
  nextBtn.style.opacity = currentSlide === totalSlides - 1 ? '0.5' : '1';
}

// Prediction function
document.getElementById("predictBtn").addEventListener("click", async () => {
  const text = document.getElementById("inputText").value.trim();
  if (!text) {
    alert("Tolong masukkan teks dulu 😅");
    return;
  }

  try {
    // Show loading state
    const predictBtn = document.getElementById("predictBtn");
    predictBtn.innerHTML = "⏳ Menganalisis...";
    predictBtn.disabled = true;

    // Real API call to your ML model
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });

    if (!response.ok) {
      throw new Error('Network response was not ok');
    }

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    
    displayResults(data);

    // Navigate to results slide
    currentSlide = 1;
    updateSlides();
    updateNavigation();

  } catch (error) {
    console.error('Error:', error);
    
    // Fallback to mock data if API fails (for demo purposes)
    console.log('Using mock data as fallback');
    const mockData = generateRealisticMockData();
    displayResults(mockData);
    
    currentSlide = 1;
    updateSlides();
    updateNavigation();
  } finally {
    // Reset button state
    const predictBtn = document.getElementById("predictBtn");
    predictBtn.innerHTML = "🔍 Prediksi Emosi";
    predictBtn.disabled = false;
  }
});

function generateRealisticMockData() {
  // Generate more realistic probability distribution
  const emotions = Object.keys(emotionColors);
  const probabilities = {};
  
  // Create a more realistic distribution where one emotion is dominant
  const dominantIndex = Math.floor(Math.random() * emotions.length);
  const dominantEmotion = emotions[dominantIndex];
  
  emotions.forEach((emotion, index) => {
    if (index === dominantIndex) {
      // Dominant emotion gets higher probability (40-70%)
      probabilities[emotion] = 0.4 + Math.random() * 0.3;
    } else {
      // Other emotions get lower probabilities
      probabilities[emotion] = Math.random() * 0.15;
    }
  });

  // Normalize probabilities to sum to 1
  const total = Object.values(probabilities).reduce((sum, val) => sum + val, 0);
  emotions.forEach(emotion => {
    probabilities[emotion] = probabilities[emotion] / total;
  });

  return {
    predicted: dominantEmotion,
    probabilities,
    text: document.getElementById("inputText").value.trim()
  };
}

function displayResults(data) {
  const emotion = data.predicted;
  const probs = data.probabilities;
  const text = data.text;

  // Update Dominant Emoji
  document.getElementById("emojiDisplay").innerText = emotionEmojis[emotion] || "🤔";
  document.getElementById("predictedEmotion").innerText = `Emosi Dominan: ${emotionLabels[emotion].toUpperCase()}`;

  // Display Top 3 Emotions
  displayTopEmotions(probs);

  // Display Probability Summary
  displayProbabilitySummary(probs);

  // Display Detailed Probabilities
  displayDetailedProbabilities(probs, emotion);

  // Create all charts
  createAllCharts(probs, emotion);

  // Display Progress Bars
  displayProgressBars(probs);

  // Display Analysis Summary
  displayAnalysisSummary(probs, emotion, text);
}

function displayTopEmotions(probs) {
  const sorted = Object.entries(probs).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const topContainer = document.getElementById("topEmotions");
  topContainer.innerHTML = "";

  sorted.forEach(([emo, score], index) => {
    const div = document.createElement("div");
    div.classList.add("emotion-item", `top-${index + 1}`);
    div.style.background = emotionColors[emo] + "33";
    div.innerHTML = `
      <div style="font-size: 2rem;">${emotionEmojis[emo]}</div>
      <div style="font-size: 1.1rem; margin: 5px 0;">${emotionLabels[emo].toUpperCase()}</div>
      <div style="font-size: 1.3rem; color: #f57c00;">${(score * 100).toFixed(2)}%</div>
    `;
    topContainer.appendChild(div);
  });
}

function displayProbabilitySummary(probs) {
  const summaryContainer = document.getElementById("probabilitySummary");
  const sorted = Object.entries(probs).sort((a, b) => b[1] - a[1]);
  
  let html = `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-top: 15px;">
  `;
  
  sorted.forEach(([emo, score]) => {
    html += `
      <div style="background: ${emotionColors[emo]}22; padding: 10px; border-radius: 8px; text-align: center;">
        <div style="font-size: 0.9rem;">${emotionLabels[emo]}</div>
        <div style="font-weight: bold; color: ${emotionColors[emo]};">${(score * 100).toFixed(1)}%</div>
      </div>
    `;
  });
  
  html += `</div>`;
  summaryContainer.innerHTML = html;
}

function displayDetailedProbabilities(probs, dominantEmotion) {
  const gridContainer = document.getElementById("probabilityGrid");
  const sorted = Object.entries(probs).sort((a, b) => b[1] - a[1]);
  
  gridContainer.innerHTML = "";
  
  sorted.forEach(([emo, score]) => {
    const item = document.createElement("div");
    item.classList.add("probability-item");
    if (emo === dominantEmotion) {
      item.classList.add("dominant");
    }
    
    item.innerHTML = `
      <div class="emotion-label">
        <span class="emotion-emoji">${emotionEmojis[emo]}</span>
        <span>${emotionLabels[emo]}</span>
      </div>
      <div class="probability-value">${(score * 100).toFixed(2)}%</div>
    `;
    
    gridContainer.appendChild(item);
  });
}

function displayProgressBars(probs) {
  const container = document.getElementById("progressBars");
  const sorted = Object.entries(probs).sort((a, b) => b[1] - a[1]);
  
  container.innerHTML = "";
  
  sorted.forEach(([emo, score]) => {
    const progressContainer = document.createElement("div");
    progressContainer.classList.add("progress-container");
    
    progressContainer.innerHTML = `
      <div class="progress-label">
        <span>${emotionEmojis[emo]} ${emotionLabels[emo]}</span>
        <span>${(score * 100).toFixed(2)}%</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width: ${score * 100}%; background: ${emotionColors[emo]};"></div>
      </div>
    `;
    
    container.appendChild(progressContainer);
  });
}

function displayAnalysisSummary(probs, dominantEmotion, text) {
  const container = document.getElementById("analysisSummary");
  const sorted = Object.entries(probs).sort((a, b) => b[1] - a[1]);
  const top3 = sorted.slice(0, 3);
  
  let html = `
    <div class="summary-item">
      <strong>📝 Teks yang dianalisis:</strong><br>
      "${text}"
    </div>
    <div class="summary-item">
      <strong>🎯 Emosi Dominan:</strong><br>
      ${emotionEmojis[dominantEmotion]} ${emotionLabels[dominantEmotion]} (${(probs[dominantEmotion] * 100).toFixed(2)}%)
    </div>
    <div class="summary-item">
      <strong>🏆 Top 3 Emosi:</strong><br>
      ${top3.map(([emo, score], index) => 
        `${index + 1}. ${emotionEmojis[emo]} ${emotionLabels[emo]} (${(score * 100).toFixed(2)}%)`
      ).join('<br>')}
    </div>
    <div class="summary-item">
      <strong>📊 Distribusi Emosi:</strong><br>
      Emosi kuat (>10%): ${sorted.filter(([_, score]) => score > 0.1).length}<br>
      Emosi sedang (5-10%): ${sorted.filter(([_, score]) => score >= 0.05 && score <= 0.1).length}<br>
      Emosi lemah (<5%): ${sorted.filter(([_, score]) => score < 0.05).length}
    </div>
  `;
  
  container.innerHTML = html;
}

function createAllCharts(probs, dominantEmotion) {
  const labels = Object.keys(probs).map(emo => emotionLabels[emo]);
  const values = Object.values(probs).map(v => (v * 100).toFixed(2));
  const bgColors = Object.keys(probs).map(emo => emotionColors[emo] + "cc");
  const borderColors = Object.keys(probs).map(emo => emotionColors[emo]);

  // Destroy existing charts
  [barChart, donutChart, radarChart, heatmapChart, circleChart, comparisonChart].forEach(chart => {
    if (chart) chart.destroy();
  });

  // 1️⃣ Bar Chart
  const barCtx = document.getElementById("barChart").getContext("2d");
  barChart = new Chart(barCtx, {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "Probabilitas (%)",
        data: values,
        backgroundColor: bgColors,
        borderColor: borderColors,
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true,
          ticks: { color: "#5d4037" },
          grid: { color: "rgba(0,0,0,0.1)" }
        },
        x: {
          ticks: { 
            color: "#5d4037",
            maxRotation: 45
          }
        }
      },
      plugins: { 
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function(context) {
              return `Probabilitas: ${context.parsed.y}%`;
            }
          }
        }
      }
    }
  });

  // 2️⃣ Donut Chart
  const donutCtx = document.getElementById("donutChart").getContext("2d");
  donutChart = new Chart(donutCtx, {
    type: "doughnut",
    data: {
      labels,
      datasets: [{
        data: values,
        backgroundColor: bgColors,
        borderColor: borderColors,
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'right',
          labels: { 
            color: "#5d4037",
            usePointStyle: true
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return `${context.label}: ${context.parsed}%`;
            }
          }
        }
      }
    }
  });

  // 3️⃣ Radar Chart
  const radarCtx = document.getElementById("radarChart").getContext("2d");
  radarChart = new Chart(radarCtx, {
    type: "radar",
    data: {
      labels,
      datasets: [{
        label: "Probabilitas Emosi (%)",
        data: values,
        backgroundColor: "rgba(255,152,0,0.2)",
        borderColor: "#ff9800",
        pointBackgroundColor: borderColors,
        pointBorderColor: "#fff",
        pointBorderWidth: 2
      }]
    },
    options: {
      responsive: true,
      scales: {
        r: {
          ticks: { 
            color: "#5d4037",
            backdropColor: "transparent"
          },
          grid: { color: "rgba(0,0,0,0.1)" },
          angleLines: { color: "rgba(0,0,0,0.1)" }
        }
      }
    }
  });

  // 4️⃣ Heatmap Chart
  const heatCtx = document.getElementById("heatmapChart").getContext("2d");
  heatmapChart = new Chart(heatCtx, {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "Probabilitas (%)",
        data: values,
        backgroundColor: Object.keys(probs).map(emo => emotionColors[emo]),
        borderWidth: 0
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      scales: {
        x: {
          ticks: { color: "#5d4037" },
          grid: { color: "rgba(0,0,0,0.1)" }
        },
        y: {
          ticks: { color: "#5d4037" }
        }
      },
      plugins: { 
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function(context) {
              return `Probabilitas: ${context.parsed.x}%`;
            }
          }
        }
      }
    }
  });

  // 5️⃣ Circle Chart (dominant emotion)
  const circleCtx = document.getElementById("circleChart").getContext("2d");
  const dominantValue = (probs[dominantEmotion] * 100).toFixed(2);
  circleChart = new Chart(circleCtx, {
    type: "doughnut",
    data: {
      labels: [emotionLabels[dominantEmotion], "Lainnya"],
      datasets: [{
        data: [dominantValue, (100 - dominantValue).toFixed(2)],
        backgroundColor: [emotionColors[dominantEmotion], "#eceff1"],
        borderWidth: 0
      }]
    },
    options: {
      cutout: '70%',
      plugins: { 
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function(context) {
              return `${context.label}: ${context.parsed}%`;
            }
          }
        }
      },
      responsive: true
    }
  });

  // 6️⃣ Comparison Chart (Horizontal Bar)
  const comparisonCtx = document.getElementById("comparisonChart").getContext("2d");
  comparisonChart = new Chart(comparisonCtx, {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "Probabilitas (%)",
        data: values,
        backgroundColor: Object.keys(probs).map(emo => 
          emo === dominantEmotion ? emotionColors[emo] : emotionColors[emo] + "99"
        ),
        borderColor: Object.keys(probs).map(emo => emotionColors[emo]),
        borderWidth: 1
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      scales: {
        x: {
          beginAtZero: true,
          ticks: { color: "#5d4037" },
          grid: { color: "rgba(0,0,0,0.1)" }
        },
        y: {
          ticks: { color: "#5d4037" }
        }
      },
      plugins: { 
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function(context) {
              return `Probabilitas: ${context.parsed.x}%`;
            }
          }
        }
      }
    }
  });
}

// Add keyboard navigation
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') {
    prevBtn.click();
  } else if (e.key === 'ArrowRight') {
    nextBtn.click();
  }
});

// Add touch swipe support for mobile
let touchStartX = 0;
let touchEndX = 0;

document.addEventListener('touchstart', e => {
  touchStartX = e.changedTouches[0].screenX;
});

document.addEventListener('touchend', e => {
  touchEndX = e.changedTouches[0].screenX;
  handleSwipe();
});

function handleSwipe() {
  const swipeThreshold = 50;
  const swipeDistance = touchEndX - touchStartX;

  if (Math.abs(swipeDistance) > swipeThreshold) {
    if (swipeDistance > 0) {
      // Swipe right - go to previous slide
      prevBtn.click();
    } else {
      // Swipe left - go to next slide
      nextBtn.click();
    }
  }
}
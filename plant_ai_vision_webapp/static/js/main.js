/* 
================================================================================
  PLANT AI VISION WEBAPP - DYNAMIC DASHBOARD CONTROLLER
  Handles Camera, Tab Switching, N-P-K SVG Gauges, Speech, Radar, Chat Q&A,
  and Client-Side Multilingual Localization (EN, HI, MR, ES)
================================================================================
*/

let currentAnalysis = null;
let selectedSamplePath = null;
let currentLat = null;
let currentLon = null;
let cameraStream = null;
let isSpeaking = false;

// Multi-Tab Image Storage
let originalImageSrc = "";
let claheImageSrc = "";
let yoloImageSrc = "";

// Comprehensive Translation Dictionaries
const TRANSLATIONS = {
  en: {
    hero_title: "Multi-Crop Plant Leaf Diagnostics",
    hero_subtitle: "Upload or capture Apple, Cotton, or Hibiscus leaf images to run trained disease models, live climate analysis, soil profiling, and N-P-K advice.",
    scan_input: "Scan Input",
    browse_file: "browse file",
    drag_drop: "Drag & drop leaf image here, or <span>browse file</span>",
    take_scan: "Take Live Camera Scan",
    climate_title: "Regional Climate",
    farming_zone: "Farming Zone",
    apply_clahe: "Apply CLAHE Shadow Removal",
    run_diagnostic: "Run Diagnostic Pipeline",
    preset_title: "Preset Samples",
    placeholder_title: "Multi-Crop Console Ready",
    placeholder_desc: "Select a sample preset from the sidebar or upload a leaf image to generate PyTorch & YOLO spot detections, regional weather risks, and localized voice advisories.",
    listen_advisory: "Listen Advisory",
    pdf_report: "PDF Report",
    remedy_title: "Homemade Remedy Recipe",
    prep_steps: "Preparation & Application Steps",
    companion_title: "Companion Planting Prevention:",
    climate_soil_title: "Live Climate & Soil Profile",
    target_npk: "Smart N-P-K Target Formula",
    remediation_title: "AI Remediation Prescription",
    outbreak_radar: "Outbreak Risk Radar (Nearby Hubs)",
    pathology_title: "Pathology Diagnostics & LLM Expert Insights",
    chatbot_title: "Ask AI Agronomic Assistant"
  },
  hi: {
    hero_title: "बहु-फसल पौधा पत्ता निदान",
    hero_subtitle: "सटीक निदान, जैविक उपचार और मौसम संबंधी सलाह प्राप्त करने के लिए कपास, सेब या हिबिस्कस के पत्तों की छवि अपलोड करें।",
    scan_input: "स्कैन इनपुट",
    browse_file: "फ़ाइल चुनें",
    drag_drop: "पत्ते की छवि यहाँ खींचें, या <span>फ़ाइल चुनें</span>",
    take_scan: "लाइव कैमरा स्कैन लें",
    climate_title: "क्षेत्रीय जलवायु",
    farming_zone: "कृषि क्षेत्र",
    apply_clahe: "CLAHE छाया हटाना लागू करें",
    run_diagnostic: "निदान पाइपलाइन चलाएं",
    preset_title: "डेमो नमूने",
    placeholder_title: "कंसोल तैयार है",
    placeholder_desc: "पत्ते की बीमारी का पता लगाने, मौसम के जोखिम और स्थानीय आवाज सलाह उत्पन्न करने के लिए कोई नमूना चुनें या छवि अपलोड करें।",
    listen_advisory: "सलाह सुनें",
    pdf_report: "पीडीएफ रिपोर्ट",
    remedy_title: "घरेलू उपचार नुस्खा",
    prep_steps: "तैयारी और उपयोग के चरण",
    companion_title: "सह-रोपण रोकथाम:",
    climate_soil_title: "लाइव जलवायु और मिट्टी प्रोफाइल",
    target_npk: "स्मार्ट N-P-K खाद अनुपात",
    remediation_title: "एआई उपचार नुस्खा",
    outbreak_radar: "क्षेत्रीय प्रकोप जोखिम रडार",
    pathology_title: "पैथोलॉजी निदान और एआई अंतर्दृष्टि",
    chatbot_title: "एआई कृषि सहायक से पूछें"
  },
  mr: {
    hero_title: "बहु-पिक वनस्पती पान निदान",
    hero_subtitle: "अचूक निदान, सेंद्रिय उपचार आणि हवामान सल्ला मिळवण्यासाठी कापूस, सफरचंद किंवा जास्वंद पानांचे चित्र अपलोड करा.",
    scan_input: "स्कॅन इनपुट",
    browse_file: "फाईल निवडा",
    drag_drop: "पानाचे चित्र येथे ड्रॅग करा, किंवा <span>फाईल निवडा</span>",
    take_scan: "लाइव कॅमेरा स्कॅन घ्या",
    climate_title: "प्रादेशिक हवामान",
    farming_zone: "शेती झोन",
    apply_clahe: "CLAHE सावली काढणे लागू करा",
    run_diagnostic: "निदान पाईपलाईन सुरू करा",
    preset_title: "डेमो नमुने",
    placeholder_title: "कंसोल तयार आहे",
    placeholder_desc: "पानावरील रोगाचा शोध, हवामान धोके आणि स्थानिक आवाजी सल्ला मिळवण्यासाठी नमुना निवडा किंवा चित्र अपलोड करा.",
    listen_advisory: "सल्ला ऐका",
    pdf_report: "पीडीएफ रिपोर्ट",
    remedy_title: "घरगुती उपाय कृती",
    prep_steps: "तयारी आणि वापराच्या पायऱ्या",
    companion_title: "सह-लागवड प्रतिबंध:",
    climate_soil_title: "हवामान आणि माती प्रोफाइल",
    target_npk: "स्मार्ट N-P-K खत प्रमाण",
    remediation_title: "एआई उपचार कृती पत्रक",
    outbreak_radar: "प्रादेशिक उद्रेक रडार",
    pathology_title: "रोग निदान आणि एआय तज्ञ सल्ला",
    chatbot_title: "एआय कृषी सहाय्यकाला विचारा"
  },
  es: {
    hero_title: "Diagnóstico de Hojas de Cultivos Múltiples",
    hero_subtitle: "Suba o capture imágenes de hojas de manzana, algodón o hibisco para ejecutar modelos de detección de enfermedades entrenados, análisis del clima en vivo y asesoramiento de N-P-K.",
    scan_input: "Entrada de Escaneo",
    browse_file: "seleccionar archivo",
    drag_drop: "Arrastre la imagen de la hoja aquí, o <span>seleccionar archivo</span>",
    take_scan: "Tomar Escaneo de Cámara en Vivo",
    climate_title: "Clima Regional",
    farming_zone: "Zona Agrícola",
    apply_clahe: "Aplicar Eliminación de Sombras CLAHE",
    run_diagnostic: "Ejecutar Canal de Diagnóstico",
    preset_title: "Muestras de Demostración",
    placeholder_title: "Consola Lista",
    placeholder_desc: "Seleccione una muestra predeterminada o suba una imagen para generar detecciones de manchas, riesgos climáticos y asesoramiento de voz localizado.",
    listen_advisory: "Escuchar Asesoramiento",
    pdf_report: "Reporte PDF",
    remedy_title: "Receta de Remedio Casero",
    prep_steps: "Pasos de Preparación y Aplicación",
    companion_title: "Prevención de Cultivos Asociados:",
    climate_soil_title: "Clima en Vivo y Perfil del Suelo",
    target_npk: "Fórmula de N-P-K Inteligente",
    remediation_title: "Receta de Remedio de IA",
    outbreak_radar: "Radar de Riesgo de Brote Regional",
    pathology_title: "Diagnóstico de Patología e Insights de IA",
    chatbot_title: "Preguntar al Asistente Agronómico de IA"
  }
};

const DISEASE_TRANSLATIONS = {
  hi: {
    "Cotton Bacterial Blight": "कपास का जीवाणु झुलसा रोग",
    "Cotton Leaf Curl Virus": "कपास का पत्ता मरोड़ वायरस",
    "Cotton Fusarium Wilt": "कपास का फ्यूसेरियम विल्ट",
    "Cotton Healthy": "कपास का स्वस्थ पत्ता",
    "Apple Scab": "सेब का पपड़ी रोग (स्कैब)",
    "Apple Black Rot": "सेब का ब्लैक रॉट",
    "Cedar Apple Rust": "सीडर एप्पल रस्ट",
    "Apple Healthy": "सेब का स्वस्थ पत्ता",
    "Hibiscus Fungal_Infected": "हिबिस्कस कवक संक्रमण",
    "Hibiscus Early_Mild_Spotting": "हिबिस्कस शुरुआती धब्बे",
    "Hibiscus Healthy": "हिबिस्कस स्वस्थ पत्ता"
  },
  mr: {
    "Cotton Bacterial Blight": "कापूस जिवाणूजन्य करपा रोग",
    "Cotton Leaf Curl Virus": "कापूस पर्णगुच्छ रोग (लीफ कर्ल)",
    "Cotton Fusarium Wilt": "कापूस फ्यूसेरियम मर रोग",
    "Cotton Healthy": "कापूस निरोगी पान",
    "Apple Scab": "सफरचंद स्कॅब रोग",
    "Apple Black Rot": "सफरचंद ब्लॅक रॉट",
    "Cedar Apple Rust": "सफरचंद तांबेरा रोग (रस्ट)",
    "Apple Healthy": "सफरचंद निरोगी पान",
    "Hibiscus Fungal_Infected": "जास्वंद बुरशीजन्य रोग",
    "Hibiscus Early_Mild_Spotting": "जास्वंद सुरुवातीचे ठिपके",
    "Hibiscus Healthy": "जास्वंद निरोगी पान"
  },
  es: {
    "Cotton Bacterial Blight": "Tizón Bacteriano del Algodón",
    "Cotton Leaf Curl Virus": "Virus del Rizado de la Hoja de Algodón",
    "Cotton Fusarium Wilt": "Marchitez por Fusarium del Algodón",
    "Cotton Healthy": "Hoja de Algodón Sana",
    "Apple Scab": "Sarna de la Manzana",
    "Apple Black Rot": "Podredumbre Negra de la Manzana",
    "Cedar Apple Rust": "Roya del Manzano",
    "Apple Healthy": "Hoja de Manzana Sana"
  }
};

document.addEventListener("DOMContentLoaded", () => {
  initDragAndDrop();
  loadStoredApiKey();
  initFileInput();
});

/* Toggle Active Language Selector */
function changeLanguage() {
  const lang = document.getElementById("langSelect").value;
  const trans = TRANSLATIONS[lang] || TRANSLATIONS.en;

  // Apply translations to static tags using IDs
  safeSetText("scanInputTitle", trans.scan_input);
  safeSetHtml("dragDropText", trans.drag_drop);
  safeSetText("takeScanText", trans.take_scan);
  safeSetText("climateTitle", trans.climate_title);
  safeSetText("farmingZoneLabel", trans.farming_zone);
  safeSetText("applyShadowText", trans.apply_clahe);
  safeSetText("submitBtnText", trans.run_diagnostic);
  safeSetText("presetTitle", trans.preset_title);
  safeSetText("placeholderTitle", trans.placeholder_title);
  safeSetText("placeholderDesc", trans.placeholder_desc);
  safeSetText("agronomicReportLabel", trans.scan_input);
  safeSetText("pdfReportText", trans.pdf_report);
  safeSetText("voiceBtnText", trans.listen_advisory);

  safeSetText("climateSoilTitleText", trans.climate_soil_title);
  safeSetText("npkTitleText", trans.target_npk);
  safeSetText("prescriptionTitleText", trans.remediation_title);
  safeSetText("outbreakRadarTitleText", trans.outbreak_radar);
  safeSetText("naturalPreventionTitleText", trans.natural_remedy_title);
  safeSetText("pathologyTitleText", trans.pathology_title);
  safeSetText("chatbotTitleText", trans.chatbot_title);

  // If there's an active analysis, update its display name dynamically
  if (currentAnalysis && currentAnalysis.cnn_prediction) {
    const origName = currentAnalysis.cnn_prediction.display_name;
    const transName = (DISEASE_TRANSLATIONS[lang] && DISEASE_TRANSLATIONS[lang][origName]) || origName;
    document.getElementById("resDiseaseName").textContent = transName;
  }
}

function safeSetText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function safeSetHtml(id, html) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
}

/* Visual Comparison Tabs Switching */
function switchVisualTab(tabName) {
  const tabs = ["raw", "clahe", "yolo"];
  tabs.forEach(t => {
    const btn = document.getElementById(`tab${t.charAt(0).toUpperCase() + t.slice(1)}Btn`);
    if (btn) btn.classList.remove("active-tab");
  });

  const activeBtn = document.getElementById(`tab${tabName.charAt(0).toUpperCase() + tabName.slice(1)}Btn`);
  if (activeBtn) activeBtn.classList.add("active-tab");

  const displayImg = document.getElementById("resDisplayImg");
  if (tabName === "raw") displayImg.src = originalImageSrc;
  else if (tabName === "clahe") displayImg.src = claheImageSrc;
  else if (tabName === "yolo") displayImg.src = yoloImageSrc;
}

/* Feature 3: Live Camera Scan WebRTC Handler */
async function openCameraModal() {
  const modal = document.getElementById("cameraModal");
  const video = document.getElementById("cameraVideo");
  modal.classList.add("active");

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } }
    });
    video.srcObject = cameraStream;
  } catch (err) {
    console.error("Camera access error:", err);
    alert("Could not access camera. Please allow camera permissions in your browser.");
    closeCameraModal();
  }
}

function closeCameraModal() {
  const modal = document.getElementById("cameraModal");
  modal.classList.remove("active");

  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }
}

function captureCameraPhoto() {
  const video = document.getElementById("cameraVideo");
  const canvas = document.getElementById("cameraCanvas");
  const ctx = canvas.getContext("2d");

  canvas.width = video.videoWidth || 640;
  canvas.height = video.videoHeight || 480;
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
  
  fetch(dataUrl)
    .then(res => res.blob())
    .then(blob => {
      const file = new File([blob], "camera_capture.jpg", { type: "image/jpeg" });
      const container = new DataTransfer();
      container.items.add(file);
      document.getElementById("fileInput").files = container.files;
      selectedSamplePath = null;
      closeCameraModal();
      submitAnalysis();
    });
}

/* Feature 5: Voice Advisory (Text-to-Speech) with multi-lingual support */
function toggleVoiceAdvisory() {
  if (!currentAnalysis) {
    alert("Please run an image analysis first.");
    return;
  }

  const voiceBtn = document.getElementById("voiceBtn");
  const voiceBtnText = document.getElementById("voiceBtnText");

  if (isSpeaking) {
    window.speechSynthesis.cancel();
    isSpeaking = false;
    voiceBtnText.textContent = "Listen Advisory";
    voiceBtn.classList.remove("active-key");
    return;
  }

  const cnn = currentAnalysis.cnn_prediction || {};
  const ai = currentAnalysis.ai_insights || {};
  const weather = currentAnalysis.weather_data || {};
  const lang = document.getElementById("langSelect").value;

  const transName = (DISEASE_TRANSLATIONS[lang] && DISEASE_TRANSLATIONS[lang][cnn.display_name]) || cnn.display_name;

  let speechText = "";
  let locale = "en-US";

  if (lang === "hi") {
    speechText = `पत्ते का स्वास्थ्य निदान। बीमारी का प्रकार है ${transName}। मौसम स्थान है ${weather.location_name || 'आपका क्षेत्र'}। मुख्य सलाह: ${ai.expert_quote || 'संतुलित खाद डालें और जैविक उपचार का पालन करें।'}`;
    locale = "hi-IN";
  } else if (lang === "mr") {
    speechText = `वनस्पती आरोग्य निदान सल्ला. आढळलेला रोग आहे ${transName}। हवामान प्रादेशिक झोन ${weather.location_name || 'आपला परिसर'}। तज्ञ सल्ला: ${ai.expert_quote || 'खत आणि सेंद्रिय उपायांचे पालन करा.'}`;
    locale = "mr-IN";
  } else if (lang === "es") {
    speechText = `Diagnóstico de salud de la planta. La condición detectada es ${transName}. Ubicación es ${weather.location_name || 'su región'}. Consejo experto: ${ai.expert_quote || 'Aplique fertilizante equilibrado.'}`;
    locale = "es-ES";
  } else {
    speechText = `Plant health diagnosis. Condition detected is ${transName}. Location is ${weather.location_name || 'your region'}. Expert Advisory: ${ai.expert_quote || 'Apply balanced fertilizer and follow compost instructions.'}`;
    locale = "en-US";
  }

  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.lang = locale;
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      isSpeaking = true;
      voiceBtnText.textContent = lang === "hi" ? "बोल रहा है..." : (lang === "mr" ? "बोलत आहे..." : "Speaking...");
      voiceBtn.classList.add("active-key");
    };

    utterance.onend = () => {
      isSpeaking = false;
      voiceBtnText.textContent = lang === "hi" ? "सलाह सुनें" : (lang === "mr" ? "सल्ला ऐका" : "Listen Advisory");
      voiceBtn.classList.remove("active-key");
    };

    window.speechSynthesis.speak(utterance);
  } else {
    alert("Text-to-Speech is not supported in your browser.");
  }
}

/* Geolocation API GPS Auto-detect */
function detectGPSLocation() {
  const statusElem = document.getElementById("geoStatus");

  if (!navigator.geolocation) {
    statusElem.textContent = "Geolocation is not supported by your browser.";
    return;
  }

  statusElem.textContent = "Detecting GPS location...";

  navigator.geolocation.getCurrentPosition(
    (position) => {
      currentLat = position.coords.latitude;
      currentLon = position.coords.longitude;
      
      statusElem.textContent = `📍 GPS Detected (${currentLat.toFixed(3)}, ${currentLon.toFixed(3)})`;
      document.getElementById("location").value = `GPS (${currentLat.toFixed(2)}, ${currentLon.toFixed(2)})`;
    },
    (error) => {
      console.warn("Geolocation error:", error);
      statusElem.textContent = "Could not fetch GPS. Enter manually.";
    },
    { timeout: 8000, enableHighAccuracy: true }
  );
}

/* Local API Key Configuration Manager */
function loadStoredApiKey() {
  const key = localStorage.getItem("plant_ai_key");
  const provider = localStorage.getItem("plant_ai_provider") || "gemini";

  if (key) {
    document.getElementById("apiKeyInput").value = key;
    document.getElementById("providerSelect").value = provider;
    document.getElementById("apiKeyBtn").classList.add("active-key");
    document.getElementById("apiKeyBtnText").textContent = "Key Active";
  }
}

function openApiKeyModal() {
  document.getElementById("apiKeyModal").classList.add("active");
}

function closeApiKeyModal() {
  document.getElementById("apiKeyModal").classList.remove("active");
}

function saveApiKey() {
  const key = document.getElementById("apiKeyInput").value.trim();
  const provider = document.getElementById("providerSelect").value;

  if (key) {
    localStorage.setItem("plant_ai_key", key);
    localStorage.setItem("plant_ai_provider", provider);
    document.getElementById("apiKeyBtn").classList.add("active-key");
    document.getElementById("apiKeyBtnText").textContent = "Key Active";
  } else {
    clearApiKey();
  }
  closeApiKeyModal();
}

function clearApiKey() {
  localStorage.removeItem("plant_ai_key");
  localStorage.removeItem("plant_ai_provider");
  document.getElementById("apiKeyInput").value = "";
  document.getElementById("apiKeyBtn").classList.remove("active-key");
  document.getElementById("apiKeyBtnText").textContent = "Configure AI Key";
}

/* File Picker Handling */
function initFileInput() {
  const fileInput = document.getElementById("fileInput");
  fileInput.addEventListener("change", (e) => {
    if (e.target.files && e.target.files[0]) {
      selectedSamplePath = null;
      submitAnalysis();
    }
  });
}

function initDragAndDrop() {
  const dropZone = document.getElementById("dropZone");

  ["dragenter", "dragover", "dragleave", "drop"].forEach(eventName => {
    dropZone.addEventListener(eventName, e => {
      e.preventDefault();
      e.stopPropagation();
    });
  });

  dropZone.addEventListener("drop", (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    if (files && files.length > 0) {
      selectedSamplePath = null;
      document.getElementById("fileInput").files = files;
      submitAnalysis();
    }
  });
}

function loadPresetSample(sampleName) {
  let filename = "";
  if (sampleName === "Apple Scab") filename = "apple_scab.jpg";
  else if (sampleName === "Apple Black Rot") filename = "apple_black_rot.jpg";
  else if (sampleName === "Cedar Apple Rust") filename = "cedar_apple_rust.jpg";
  else if (sampleName === "Cotton Bacterial Blight") filename = "cotton_bacterial_blight.jpg";
  else if (sampleName === "Cotton Leaf Curl Virus") filename = "cotton_curl_virus.jpg";
  else if (sampleName === "Fungal Leaf") filename = "fungal_leaf.jpg";
  else filename = "healthy.jpg";

  selectedSamplePath = `/static/samples/${filename}`;
  submitAnalysis();
}

/* Pipeline Submission Controller */
async function submitAnalysis() {
  const fileInput = document.getElementById("fileInput");
  
  if (!fileInput.files[0] && !selectedSamplePath) {
    alert("Please upload or drop a leaf image first.");
    return;
  }

  const btn = document.getElementById("submitBtn");
  btn.innerHTML = `<div class="spinner"></div> Running Pipeline...`;
  btn.disabled = true;

  const formData = new FormData();
  if (fileInput.files[0]) {
    formData.append("file", fileInput.files[0]);
  } else if (selectedSamplePath) {
    formData.append("sample_path", selectedSamplePath);
  }

  formData.append("location", document.getElementById("location").value);
  
  if (currentLat !== null && currentLon !== null) {
    formData.append("lat", currentLat);
    formData.append("lon", currentLon);
  }

  formData.append("apply_shadow", document.getElementById("applyShadow").checked);

  const apiKey = localStorage.getItem("plant_ai_key");
  const provider = localStorage.getItem("plant_ai_provider") || "gemini";
  if (apiKey) {
    formData.append("api_key", apiKey);
    formData.append("provider", provider);
  }

  try {
    const response = await fetch("/analyze", {
      method: "POST",
      body: formData
    });

    const data = await response.json();

    if (data.status === "success") {
      currentAnalysis = data;
      renderResults(data);
    } else {
      alert("Analysis error: " + (data.message || "Failed to parse leaf details."));
    }
  } catch (err) {
    console.error(err);
    alert("Network error communicating with analysis endpoint.");
  } finally {
    btn.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i> Run Diagnostic Pipeline`;
    btn.disabled = false;
  }
}

/* Render Results to Reconstructed Dashboard UI */
function renderResults(data) {
  document.getElementById("placeholderCard").style.display = "none";
  document.getElementById("resultsContent").style.display = "flex";

  const cnn = data.cnn_prediction || {};
  const weather = data.weather_data || {};
  const fert = data.fertilizer_advice || {};
  const ai = data.ai_insights || {};

  // Store Base64 Image strings for active tab switching
  originalImageSrc = `data:image/jpeg;base64,${data.original_b64}`;
  claheImageSrc = `data:image/jpeg;base64,${data.clahe_b64}`;
  yoloImageSrc = `data:image/jpeg;base64,${data.yolo_b64}`;

  // Default display tab is YOLO Spot Detection
  switchVisualTab("yolo");

  // Display Disease Name Header (Localized if necessary)
  const lang = document.getElementById("langSelect").value;
  const transName = (DISEASE_TRANSLATIONS[lang] && DISEASE_TRANSLATIONS[lang][cnn.display_name]) || cnn.display_name;
  document.getElementById("resDiseaseName").textContent = transName;

  // Climate details
  document.getElementById("resWeatherTemp").textContent = `${weather.temperature_c}°C`;
  document.getElementById("resWeatherDesc").textContent = weather.description;
  document.getElementById("resWeatherHumidity").textContent = `${weather.humidity_pct}%`;
  document.getElementById("resWeatherWind").textContent = `${weather.wind_speed_ms} m/s`;
  document.getElementById("resWeatherLocation").textContent = weather.location_name || "Nagpur";

  if (weather.soil) {
    document.getElementById("resSoilType").textContent = weather.soil.soil_type;
    document.getElementById("resSoilTexture").textContent = `Texture: ${weather.soil.soil_texture}`;
  }

  // Feature 2: N-P-K Progress Circular Gauges
  let n = 10, p = 10, k = 10;
  const ratioStr = fert.target_npk_ratio || "";
  const parts = ratioStr.split("-");
  if (parts.length >= 3) {
    n = parseInt(parts[0]) || 10;
    p = parseInt(parts[1]) || 10;
    k = parseInt(parts[2]) || 10;
  }

  animateNpkCircle("nBar", "nValText", n);
  animateNpkCircle("pBar", "pValText", p);
  animateNpkCircle("kBar", "kValText", k);

  document.getElementById("resSoilFertilizerTip").textContent = fert.soil_tip || "";

  // Prescriptions
  document.getElementById("resOrganicFertilizer").textContent = fert.organic_formula;
  document.getElementById("resChemicalFertilizer").textContent = fert.chemical_dosage;
  document.getElementById("resFertilizerSchedule").textContent = fert.application_schedule;

  // Outbreak Radar Card List
  const radarContainer = document.getElementById("radarContainer");
  radarContainer.innerHTML = "";
  if (data.outbreak_radar && data.outbreak_radar.length > 0) {
    data.outbreak_radar.forEach(hub => {
      const maxRisk = Math.max(hub.fungal_risk.score, hub.bacterial_risk.score, hub.pest_risk.score);
      radarContainer.innerHTML += `
        <div class="radar-hub-item">
          <div class="radar-hub-header">
            <span class="radar-hub-name">${hub.is_current ? '📍 ' : ''}${hub.city}</span>
            <span style="font-size: 0.72rem; color: ${maxRisk > 60 ? 'var(--accent-rose)' : 'var(--accent-emerald)'}; font-weight: 700;">
              Risk: ${maxRisk}%
            </span>
          </div>
          <div class="radar-bar-track">
            <div class="radar-bar-fill" style="width: ${maxRisk}%; background: ${maxRisk > 60 ? 'var(--accent-rose)' : 'var(--accent-emerald)'};"></div>
          </div>
        </div>
      `;
    });
  }

  // Natural Prevention Advisory
  if (data.natural_advisory) {
    const nat = data.natural_advisory;
    document.getElementById("resNaturalRemedyName").textContent = nat.remedy_name;
    document.getElementById("resNaturalDescription").textContent = nat.description;
    document.getElementById("resNaturalRecipe").textContent = nat.recipe;
    document.getElementById("resCompanionPlant").textContent = nat.companion_plant;

    const stepsOl = document.getElementById("resNaturalSteps");
    stepsOl.innerHTML = "";
    (nat.steps || []).forEach(step => {
      stepsOl.innerHTML += `<li>${step}</li>`;
    });
  }

  // Pathology and LLM advice
  document.getElementById("resDiagnosis").textContent = ai.ai_diagnosis;
  document.getElementById("resExpertQuote").textContent = ai.expert_quote || "Spray Neem Seed Extract weekly.";

  const oList = document.getElementById("resOrganicList");
  oList.innerHTML = "";
  (ai.organic_remedies || []).forEach(item => oList.innerHTML += `<li>${item}</li>`);

  const cList = document.getElementById("resChemicalList");
  cList.innerHTML = "";
  (ai.chemical_treatments || []).forEach(item => cList.innerHTML += `<li>${item}</li>`);

  const aList = document.getElementById("resAdvisoryList");
  aList.innerHTML = "";
  (ai.preventive_advisory || []).forEach(item => aList.innerHTML += `<li>${item}</li>`);

  // Reset Q&A Assistant messages
  document.getElementById("chatMessages").innerHTML = `
    <div class="chat-bubble ai">
      Analysis complete for <strong>${transName}</strong>. Ask me any follow-up question regarding leaf spots, N-P-K nutrient deficiencies, composting recipes, or climate management!
    </div>
  `;
}

function animateNpkCircle(barId, textId, targetVal) {
  const bar = document.getElementById(barId);
  const text = document.getElementById(textId);

  text.textContent = targetVal;
  const offset = 201 - (201 * Math.min(targetVal, 25) / 25);
  bar.style.strokeDashoffset = offset;
}

/* Chatbot interactive handler */
function handleChatKeyPress(e) {
  if (e.key === "Enter") sendChatMessage();
}

async function sendChatMessage() {
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text) return;

  const chatContainer = document.getElementById("chatMessages");
  chatContainer.innerHTML += `<div class="chat-bubble user">${text}</div>`;
  input.value = "";
  chatContainer.scrollTop = chatContainer.scrollHeight;

  const thinkingId = "think_" + Date.now();
  chatContainer.innerHTML += `<div class="chat-bubble ai" id="${thinkingId}">Generating advisory...</div>`;
  chatContainer.scrollTop = chatContainer.scrollHeight;

  const apiKey = localStorage.getItem("plant_ai_key");

  try {
    const response = await fetch("/api/llm-query", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: text,
        analysis: currentAnalysis,
        api_key: apiKey
      })
    });

    const data = await response.json();
    const thinkElem = document.getElementById(thinkingId);
    
    if (data.status === "success" && data.response) {
      thinkElem.innerHTML = `${data.response.answer}<br><span style="font-size: 0.72rem; color: var(--text-dim);">— ${data.response.provider}</span>`;
    } else {
      thinkElem.textContent = "AI chatbot currently unavailable. Follow the prescription protocol above.";
    }
  } catch (err) {
    const thinkElem = document.getElementById(thinkingId);
    if (thinkElem) thinkElem.textContent = "Advisory communication offline.";
  }
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

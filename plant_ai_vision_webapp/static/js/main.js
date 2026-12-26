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
let originalImageSrc = "/static/samples/healthy.jpg";
let claheImageSrc = "/static/samples/healthy.jpg";
let yoloImageSrc = "/static/samples/healthy.jpg";

// Comprehensive Translation Dictionaries
const TRANSLATIONS = {
  en: {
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
    prep_steps: "तैयारी आणि वापराच्या पायऱ्या",
    companion_title: "सह-लागवड प्रतिबंध:",
    climate_soil_title: "हवामान आणि माती प्रोफाइल",
    target_npk: "स्मार्ट N-P-K खत प्रमाण",
    remediation_title: "एआई उपचार कृती पत्रक",
    outbreak_radar: "प्रादेशिक उद्रेक रडार",
    pathology_title: "रोग निदान आणि एआय तज्ञ सल्ला",
    chatbot_title: "एआय कृषी सहाय्यकाला विचारा"
  },
  es: {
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
  loadStoredApiKey();
  initFileInput();
  initDefaultMockState();
});

/* Tab Router Switcher */
function switchMainTab(tabId) {
  const tabs = ["dashboard", "diagnostics", "weather", "riskRadar", "reports"];
  tabs.forEach(t => {
    // Normalise ID strings
    const idSuffix = t === "riskRadar" ? "RiskRadar" : t.charAt(0).toUpperCase() + t.slice(1);
    const view = document.getElementById(`tab${idSuffix}View`);
    const nav = document.getElementById(`nav${idSuffix}`);
    if (view) view.classList.remove("active");
    if (nav) nav.classList.remove("active");
  });

  const activeSuffix = tabId === "risk-radar" ? "RiskRadar" : tabId.charAt(0).toUpperCase() + tabId.slice(1);
  const activeView = document.getElementById(`tab${activeSuffix}View`);
  const activeNav = document.getElementById(`nav${activeSuffix}`);
  if (activeView) activeView.classList.add("active");
  if (activeNav) activeNav.classList.add("active");
}

/* Toggle Active Language Selector */
function changeLanguage() {
  const lang = document.getElementById("langSelect").value;
  const trans = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const reportsLang = document.getElementById("reportsLangSelect");
  if (reportsLang) reportsLang.value = lang;

  // Apply translations
  safeSetText("farmingZoneLabel", trans.farming_zone);
  safeSetText("applyShadowText", trans.apply_clahe);
  safeSetText("pdfReportText", trans.pdf_report);
  safeSetText("voiceBtnText", trans.listen_advisory);

  safeSetText("npkTitleText", trans.target_npk);
  safeSetText("prescriptionTitleText", trans.remediation_title);
  safeSetText("outbreakRadarTitleText", trans.outbreak_radar);
  safeSetText("naturalPreventionTitleText", trans.natural_remedy_title || "Natural Remedies");
  safeSetText("pathologyTitleText", trans.pathology_title);
  safeSetText("chatbotTitleText", trans.chatbot_title);

  if (currentAnalysis && currentAnalysis.cnn_prediction) {
    const origName = currentAnalysis.cnn_prediction.display_name;
    const transName = (DISEASE_TRANSLATIONS[lang] && DISEASE_TRANSLATIONS[lang][origName]) || origName;
    document.getElementById("dashboardDiagnosisName").textContent = transName;
  }
}

function safeSetText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

/* Visual Comparison Tabs Switching */
function switchVisualTab(tabName) {
  const tabs = ["raw", "clahe", "yolo"];
  tabs.forEach(t => {
    const btn = document.getElementById(`tab${t.charAt(0).toUpperCase() + t.slice(1)}Btn`);
    if (btn) btn.classList.remove("active");
  });

  const activeBtn = document.getElementById(`tab${tabName.charAt(0).toUpperCase() + tabName.slice(1)}Btn`);
  if (activeBtn) activeBtn.classList.add("active");

  const displayImg = document.getElementById("resDisplayImg");
  if (tabName === "raw") displayImg.src = originalImageSrc;
  else if (tabName === "clahe") displayImg.src = claheImageSrc;
  else if (tabName === "yolo") displayImg.src = yoloImageSrc;
}

/* Live Camera Scan WebRTC Handler */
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

/* Preset selection change */
function handlePresetSelectChange(select) {
  const sampleName = select.value;
  if (sampleName) {
    selectedSamplePath = null;
    loadPresetSample(sampleName);
  }
}

function loadPresetSample(sampleName) {
  let filename = "";
  let targetCrop = "Hibiscus";

  if (sampleName === "Apple Scab") {
    filename = "apple_scab.jpg";
    targetCrop = "Apple";
  } else if (sampleName === "Apple Black Rot") {
    filename = "apple_black_rot.jpg";
    targetCrop = "Apple";
  } else if (sampleName === "Cedar Apple Rust") {
    filename = "cedar_apple_rust.jpg";
    targetCrop = "Apple";
  } else if (sampleName === "Cotton Bacterial Blight") {
    filename = "cotton_bacterial_blight.jpg";
    targetCrop = "Cotton";
  } else if (sampleName === "Cotton Leaf Curl Virus") {
    filename = "cotton_curl_virus.jpg";
    targetCrop = "Cotton";
  } else if (sampleName === "Fungal Leaf") {
    filename = "fungal_leaf.jpg";
    targetCrop = "Hibiscus";
  } else {
    filename = "healthy.jpg";
    targetCrop = "Hibiscus";
  }

  const cropSelect = document.getElementById("cropTypeSelect");
  if (cropSelect) {
    cropSelect.value = targetCrop;
    const activeText = document.getElementById("activeCropText");
    if (activeText) activeText.textContent = "Active: " + targetCrop;
  }

  selectedSamplePath = `/static/samples/${filename}`;
  submitAnalysis();
}

/* Voice Advisory (Text-to-Speech) */
function toggleVoiceAdvisory() {
  if (!currentAnalysis) {
    alert("Please run an image analysis first.");
    return;
  }

  if (isSpeaking) {
    window.speechSynthesis.cancel();
    isSpeaking = false;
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
    };

    utterance.onend = () => {
      isSpeaking = false;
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
  const engineStatus = document.getElementById("aiEngineStatus");

  if (key) {
    document.getElementById("apiKeyInput").value = key;
    document.getElementById("providerSelect").value = provider;
    document.getElementById("apiKeyBtn").classList.add("active-key");
    document.getElementById("apiKeyBtnText").textContent = "Key Active";
    
    if (engineStatus) {
      const providerName = provider === "sarvam" ? "Sarvam AI" : (provider === "openai" ? "GPT-4o Vision" : "Gemini 1.5 Vision");
      engineStatus.innerHTML = `<i class="fa-solid fa-circle-check" style="color: var(--accent-emerald);"></i> AI Cloud: ${providerName}`;
      engineStatus.className = "engine-status-badge cloud";
    }
  } else {
    document.getElementById("apiKeyInput").value = "";
    document.getElementById("apiKeyBtn").classList.remove("active-key");
    document.getElementById("apiKeyBtnText").textContent = "Configure AI Key";
    
    if (engineStatus) {
      engineStatus.innerHTML = `<i class="fa-solid fa-circle-exclamation" style="color: var(--accent-amber);"></i> AI Local: Built-in Heuristics`;
      engineStatus.className = "engine-status-badge local";
    }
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
    loadStoredApiKey();
  } else {
    clearApiKey();
  }
  closeApiKeyModal();
}

function clearApiKey() {
  localStorage.removeItem("plant_ai_key");
  localStorage.removeItem("plant_ai_provider");
  loadStoredApiKey();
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

/* Pipeline Submission Controller */
async function submitAnalysis() {
  const fileInput = document.getElementById("fileInput");
  
  if (!fileInput.files[0] && !selectedSamplePath) {
    alert("Please upload or drop a leaf image first.");
    return;
  }

  // Set loading states
  const camBtn = document.getElementById("dashboardCameraBtn");
  const origCamText = camBtn.innerHTML;
  camBtn.innerHTML = `<div class="spinner"></div> Processing...`;
  camBtn.disabled = true;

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

  const cropSelect = document.getElementById("cropTypeSelect");
  formData.append("crop_type", cropSelect ? cropSelect.value : "Cotton");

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
    camBtn.innerHTML = origCamText;
    camBtn.disabled = false;
  }
}

/* Render Results to Reconstructed Dashboard UI */
function renderResults(data) {
  const cnn = data.cnn_prediction || {};
  const weather = data.weather_data || {};
  const fert = data.fertilizer_advice || {};
  const ai = data.ai_insights || {};
  const nameLower = (cnn.display_name || "").toLowerCase();

  // Update dynamic PDF download link with unique analysis ID
  const pdfBtn = document.getElementById("pdfDownloadLink");

  if (pdfBtn && data.analysis_id) {
    pdfBtn.href = `/generate-pdf?analysis_id=${data.analysis_id}`;
  }

  // Store Base64 Image strings for comparison tabs
  originalImageSrc = `data:image/jpeg;base64,${data.original_b64}`;
  claheImageSrc = `data:image/jpeg;base64,${data.clahe_b64}`;
  yoloImageSrc = `data:image/jpeg;base64,${data.yolo_b64}`;

  // Default displays
  document.getElementById("dashboardMainImg").src = yoloImageSrc;
  document.getElementById("resDisplayImg").src = yoloImageSrc;
  switchVisualTab("yolo");

  // Determine Crop & Display Type based on backend auto-detection
  let cropType = cnn.crop_type || "Cotton";
  
  // Sync the crop selector dropdown to correct user errors
  const cropSelect = document.getElementById("cropTypeSelect");
  const isAuto = (cropSelect && cropSelect.value === "Auto-Detect");
  if (cropSelect && !isAuto && cropSelect.value !== cropType) {
    cropSelect.value = cropType;
  }

  document.getElementById("activeCropText").textContent = "Active: " + cropType;
  document.getElementById("dashboardCropName").textContent = cropType + " Leaf" + (isAuto ? " (Auto-Detected)" : " (Manual)");
  
  const warnElem = document.getElementById("cropDetectionWarning");
  if (warnElem) {
    warnElem.style.display = isAuto ? "block" : "none";
  }

  // Translate diagnosis name
  const lang = document.getElementById("langSelect").value;
  const transName = (DISEASE_TRANSLATIONS[lang] && DISEASE_TRANSLATIONS[lang][cnn.display_name]) || cnn.display_name;
  
  // Set main diagnostics text
  document.getElementById("dashboardDiagnosisName").textContent = transName;
  const description = cnn.metadata ? cnn.metadata.description : "Plant analysis completed successfully.";
  document.getElementById("dashboardDiagnosisDesc").textContent = description;

  // Set infected / healthy status badge
  const isHealthy = nameLower.includes("healthy");
  const statusBadge = document.getElementById("dashboardStatusBadge");
  if (isHealthy) {
    statusBadge.textContent = "Healthy";
    statusBadge.className = "status-badge healthy";
  } else {
    statusBadge.textContent = "Infected";
    statusBadge.className = "status-badge infected";
  }

  // Set simulated markers / graphs overlays
  const hasBlight = nameLower.includes("blight");
  document.getElementById("simChartOverlay").style.display = isHealthy ? "none" : "block";
  document.getElementById("pointerSpot1").style.display = hasBlight ? "block" : "none";
  document.getElementById("pointerSpot2").style.display = hasBlight ? "block" : "none";
  document.getElementById("pointerSpot3").style.display = hasBlight ? "block" : "none";
  document.getElementById("pointerSpot4").style.display = hasBlight ? "block" : "none";

  // Confidence & expert insights
  document.getElementById("dashboardConfidence").textContent = `${cnn.confidence}%`;
  document.getElementById("dashboardExpertInsight").textContent = `"${ai.expert_quote || fert.organic_formula || 'No immediate pathogen threats identified.'}"`;

  // Field Vitals (Temperature, Humidity, Soil)
  document.getElementById("resWeatherTemp").textContent = `${weather.temperature_c}°C`;
  document.getElementById("resWeatherHumidity").textContent = `${weather.humidity_pct}%`;
  document.getElementById("resWeatherLocation").textContent = weather.location_name || "Nagpur";

  if (document.getElementById("subWeatherTemp")) {
    document.getElementById("subWeatherTemp").textContent = `${weather.temperature_c}°C`;
  }

  const tempVal = weather.temperature_c || 25;
  const humVal = weather.humidity_pct || 60;
  
  const tempLabel = document.getElementById("tempStatusLabel");
  if (tempVal > 30) {
    tempLabel.innerHTML = `<span class="vital-status-dot" style="background: var(--accent-rose);"></span>High`;
    tempLabel.className = "vital-status high";
  } else {
    tempLabel.innerHTML = `<span class="vital-status-dot ok" style="background: var(--accent-emerald);"></span>Optimal`;
    tempLabel.className = "vital-status ok";
  }
  
  const humLabel = document.getElementById("humidityStatusLabel");
  if (humVal > 75) {
    humLabel.innerHTML = `<span class="vital-status-dot ok" style="background: var(--accent-emerald);"></span>Tropical`;
    humLabel.className = "vital-status ok";
  } else {
    humLabel.innerHTML = `<span class="vital-status-dot ok" style="background: var(--accent-emerald);"></span>Moderate`;
    humLabel.className = "vital-status ok";
  }

  // Soil details
  if (weather.soil) {
    document.getElementById("resSoilType").textContent = weather.soil.soil_type;
    document.getElementById("resSoilTexture").textContent = `Texture: ${weather.soil.soil_texture}`;
    
    if (document.getElementById("subSoilType")) {
      document.getElementById("subSoilType").textContent = weather.soil.soil_type;
      document.getElementById("subSoilTexture").textContent = `Texture: ${weather.soil.soil_texture}`;
    }
  }

  // Circular N-P-K progress animation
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
  document.getElementById("resOrganicFertilizer").textContent = fert.organic_formula;
  document.getElementById("resChemicalFertilizer").textContent = fert.chemical_dosage;
  document.getElementById("resFertilizerSchedule").textContent = fert.application_schedule;

  // Natural Remedies Prevention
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

  // Dynamic SVG Radar Risk Chart calculation
  if (data.outbreak_radar && data.outbreak_radar.length > 0) {
    const currentLocRisk = data.outbreak_radar.find(h => h.is_current) || data.outbreak_radar[0];
    
    const fungal = currentLocRisk.fungal_risk.score;
    const bacterial = currentLocRisk.bacterial_risk.score;
    const pest = currentLocRisk.pest_risk.score;
    const rootRot = Math.min(100, Math.max(10, 100 - currentLocRisk.humidity));
    
    // Convert scores 0-100 to SVG diamond paths (scale 0-40 pixels around center 50,50)
    const yFungal = 50 - (fungal / 100) * 40;
    const xBacterial = 50 + (bacterial / 100) * 40;
    const yPest = 50 + (pest / 100) * 40;
    const xRootRot = 50 - (rootRot / 100) * 40;
    
    document.getElementById("radarRiskDiamond").setAttribute("points", `50,${yFungal} ${xBacterial},50 50,${yPest} ${xRootRot},50`);
    
    const maxRisk = Math.max(fungal, bacterial, pest, rootRot);
    let radarAdviceText = "Low risks present across active agricultural zones.";
    if (maxRisk > 75) {
      radarAdviceText = "⚠️ High risk of pathogen outbreak! Monitor moisture levels.";
    } else if (maxRisk > 50) {
      radarAdviceText = "Moderate risk levels. Ensure proper crop spacing.";
    }
    document.getElementById("radarGeneralAdvice").textContent = radarAdviceText;
  }

  // Outbreak Risk list updates
  const radarContainer = document.getElementById("radarContainer");
  radarContainer.innerHTML = "";
  if (data.outbreak_radar && data.outbreak_radar.length > 0) {
    data.outbreak_radar.forEach(hub => {
      const maxRisk = Math.max(hub.fungal_risk.score, hub.bacterial_risk.score, hub.pest_risk.score);
      const coordStr = (hub.latitude !== undefined && hub.latitude !== null) ? ` <span style="font-size: 0.68rem; color: var(--text-dim); font-weight: normal;">(${hub.latitude.toFixed(2)}, ${hub.longitude.toFixed(2)})</span>` : '';
      radarContainer.innerHTML += `
        <div class="radar-hub-item">
          <div class="radar-hub-header">
            <span class="radar-hub-name">${hub.is_current ? '📍 ' : ''}${hub.city}${coordStr}</span>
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

  // Pathology Diagnostics
  document.getElementById("resDiagnosis").textContent = ai.ai_diagnosis || "Analysis completed.";
  
  const oList = document.getElementById("resOrganicList");
  oList.innerHTML = "";
  (ai.organic_remedies || []).forEach(item => oList.innerHTML += `<li>${item}</li>`);

  const cList = document.getElementById("resChemicalList");
  cList.innerHTML = "";
  (ai.chemical_treatments || []).forEach(item => cList.innerHTML += `<li>${item}</li>`);

  const aList = document.getElementById("resAdvisoryList");
  aList.innerHTML = "";
  (ai.preventive_advisory || []).forEach(item => aList.innerHTML += `<li>${item}</li>`);

  // Chatbot reset
  document.getElementById("chatMessages").innerHTML = `
    <div class="chat-bubble ai">
      Analysis complete for <strong>${transName}</strong>. Ask me any follow-up question regarding leaf spots, N-P-K nutrient deficiencies, composting recipes, or climate management!
    </div>
  `;
}

function animateNpkCircle(barId, textId, targetVal) {
  const bar = document.getElementById(barId);
  const text = document.getElementById(textId);
  if (!bar || !text) return;

  text.textContent = targetVal;
  // Offset scale from 201 down to 0
  const offset = 220 - (220 * Math.min(targetVal, 25) / 25);
  bar.style.strokeDashoffset = offset;
}

/* Chatbot keypress and send handler */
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
  const provider = localStorage.getItem("plant_ai_provider") || "sarvam";

  try {
    const response = await fetch("/api/llm-query", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: text,
        analysis: currentAnalysis,
        analysis_id: currentAnalysis ? currentAnalysis.analysis_id : null,
        api_key: apiKey,
        provider: provider
      })
    });

    const data = await response.json();
    const thinkElem = document.getElementById(thinkingId);
    
    if (data.status === "success" && data.response) {
      thinkElem.innerHTML = `${data.response.answer}<br><span style="font-size: 0.72rem; color: var(--text-dim);">— ${data.response.provider}</span>`;
    } else {
      thinkElem.textContent = "AI chatbot currently offline. Follow the prescription protocol above.";
    }
  } catch (err) {
    const thinkElem = document.getElementById(thinkingId);
    if (thinkElem) thinkElem.textContent = "Advisory communication offline.";
  }
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

/* Pre-populate Dashboard with Cotton Bacterial Blight on startup */
function initDefaultMockState() {
  originalImageSrc = "/static/samples/cotton_bacterial_blight.jpg";
  claheImageSrc = "/static/samples/cotton_bacterial_blight.jpg";
  yoloImageSrc = "/static/samples/cotton_bacterial_blight.jpg";

  document.getElementById("dashboardMainImg").src = yoloImageSrc;
  document.getElementById("resDisplayImg").src = yoloImageSrc;

  // Active Crop Text
  document.getElementById("activeCropText").textContent = "Active: Cotton";
  document.getElementById("dashboardCropName").textContent = "Cotton Leaf";

  // Diagnosis
  document.getElementById("dashboardDiagnosisName").textContent = "Bacterial Blight Detected";
  document.getElementById("dashboardDiagnosisDesc").textContent = "Xanthomonas citri subsp. malvacearum identified in 3 clusters across lower foliage.";

  // Status Badge
  const statusBadge = document.getElementById("dashboardStatusBadge");
  statusBadge.textContent = "Infected";
  statusBadge.className = "status-badge infected";

  // Overlays
  document.getElementById("simChartOverlay").style.display = "block";
  document.getElementById("pointerSpot1").style.display = "block";
  document.getElementById("pointerSpot2").style.display = "block";
  document.getElementById("pointerSpot3").style.display = "block";
  document.getElementById("pointerSpot4").style.display = "block";
  
  // Custom bounding box overlay
  document.getElementById("yoloBbox").style.display = "block";
  document.getElementById("yoloLabel").textContent = "BLIGHT AREA 01";

  // Confidence
  document.getElementById("dashboardConfidence").textContent = "84%";

  // Expert Insight
  document.getElementById("dashboardExpertInsight").textContent = `"Analysis indicates early-stage bacterial blight exacerbated by high humidity. Immediate application of copper-based bactericides is recommended. Focus on systemic irrigation management to reduce leaf..."`;

  // Field Vitals
  document.getElementById("resWeatherTemp").textContent = "32.4°C";
  document.getElementById("resWeatherHumidity").textContent = "78%";
  document.getElementById("resWeatherLocation").textContent = "Nagpur Belt";
  
  const tempLabel = document.getElementById("tempStatusLabel");
  tempLabel.innerHTML = `<span class="vital-status-dot" style="background: var(--accent-rose);"></span>High`;
  tempLabel.className = "vital-status high";

  const humLabel = document.getElementById("humidityStatusLabel");
  humLabel.innerHTML = `<span class="vital-status-dot ok" style="background: var(--accent-emerald);"></span>Tropical`;
  humLabel.className = "vital-status ok";

  // Soil
  document.getElementById("resSoilType").textContent = "Black Cotton Vertisol Clay";
  document.getElementById("resSoilTexture").textContent = "Depth: 1.2m | Drainage: Low";

  // SVG Radar Chart points
  document.getElementById("radarRiskDiamond").setAttribute("points", "50,18 86,50 50,62 22,50");
  document.getElementById("radarGeneralAdvice").textContent = "⚠️ High risk of pathogen outbreak! Monitor moisture levels.";

  // NPK gauges animation
  animateNpkCircle("nBar", "nValText", 5);
  animateNpkCircle("pBar", "pValText", 10);
  animateNpkCircle("kBar", "kValText", 20);

  // Remedies lists setup
  document.getElementById("resOrganicFertilizer").textContent = "Mix Neem Cake Powder (100g) + Wood Ash (50g) + Bio-potash into root zone.";
  document.getElementById("resChemicalFertilizer").textContent = "Muriate of Potash (MOP) 2g/L water foliar spray + Potassium Nitrate (13-0-45).";
  document.getElementById("resFertilizerSchedule").textContent = "Apply bi-weekly until new healthy leaf flushes appear.";

  document.getElementById("resNaturalRemedyName").textContent = "Fermented Sour Buttermilk Spray";
  document.getElementById("resNaturalDescription").textContent = "Lactic acid bacteria act as bio-agents to suppress Xanthomonas bacteria.";
  document.getElementById("resNaturalRecipe").textContent = "1 Liter Sour Buttermilk + 10 Liters Water + 50g Turmeric";
  document.getElementById("resCompanionPlant").textContent = "Cowpea (acts as a cover crop and nitrogen fixer).";
  
  const stepsOl = document.getElementById("resNaturalSteps");
  if (stepsOl) {
    stepsOl.innerHTML = `
      <li>Ferment fresh buttermilk in a shaded plastic container for 4-5 days.</li>
      <li>Add turmeric powder and dilute with 10 liters of clean water.</li>
      <li>Spray infected crop canopy immediately at first sign of spots.</li>
    `;
  }

  // Pathology lists setup
  document.getElementById("resDiagnosis").textContent = "Angular water-soaked spots on leaves caused by Xanthomonas citri pv. malvacearum, leading to foliage browning and leaf drop.";
  
  const oList = document.getElementById("resOrganicList");
  if (oList) oList.innerHTML = "<li>Spray Neem seed kernel extract (5%) or Copper Hydroxide.</li>";
  
  const cList = document.getElementById("resChemicalList");
  if (cList) cList.innerHTML = "<li>Streptocycline (100 ppm) + Copper Oxychloride 50% WP (2.5 g/L water).</li>";

  const aList = document.getElementById("resAdvisoryList");
  if (aList) aList.innerHTML = "<li>Angular dark brown lesions</li><li>Water-soaked leaf undersides</li><li>Vein necrosis</li>";
}


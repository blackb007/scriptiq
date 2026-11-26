# ScriptIQ Omniverse - Universal Multilingual Handwritten Character Recognition Studio

[![Python Version](https://img.shields.io/badge/Python-3.10%20%7C%203.11%20%7C%203.12%20%7C%203.13%20%7C%203.14-blue.svg)](https://www.python.org/)
[![Framework](https://img.shields.io/badge/Framework-Flask%203.x-green.svg)](https://flask.palletsprojects.com/)
[![Machine Learning](https://img.shields.io/badge/ML-Scikit--Learn%20%7C%20Neural%20MLP-orange.svg)](https://scikit-learn.org/)
[![Languages Supported](https://img.shields.io/badge/Languages-100%2B%20World%20Scripts-purple.svg)](#supported-languages--scripts)
[![Platform](https://img.shields.io/badge/Platform-Windows%2011%20%2F%2010%20%2F%20Linux%20%2F%20macOS-lightgrey.svg)](#)

**ScriptIQ Omniverse** is a complete, self-contained **Handwritten Character & Alphabet Recognition (HCR) and OCR Studio** designed to identify handwritten letters, digits, ideograms, and cursive words across **100+ world languages and scripts**.

It comes with an interactive HTML5 drawing canvas, time-sequenced vector stroke tracking, a dual-engine recognition pipeline (Universal Multilingual Cloud Neural HTR + Local Scikit-Learn MLP Neural Classifier), native text-to-speech audio pronunciation, a 5-stage Computer Vision pipeline visualizer, a multi-character word OCR mode, and an interactive practice trainer.

---

## 🌟 Key Features

1. **Universal Multilingual Recognition (100+ Languages & Scripts)**:
   - **English & Latin**: Uppercase (`A-Z`), Lowercase (`a-z`), Digits (`0-9`), Math & Punctuation.
   - **Hindi / Devanagari (हिन्दी)**: `अ, आ, क, ख, ग, घ, ०, १, २, ३...`
   - **Arabic (العربية)**: `أ, ب, ت, ث, ج, ح, ١, ٢, ٣...`
   - **Chinese (中文 / 汉字)**: Simplified & Traditional characters (`一, 人, 大, 中, 日...`).
   - **Japanese (日本語)**: Hiragana (`あ, い, う`), Katakana (`ア, イ, ウ`), and Kanji.
   - **Korean (한국어)**: Hangul (`가, 나, 다...`).
   - **Russian / Cyrillic (Русский)**: `А, Б, В, Г, Д...`
   - **Indic Languages**: Tamil (`தமிழ்`), Telugu (`తెలుగు`), Bengali (`বাংলা`), Gujarati (`ગુજરાતી`), Kannada (`ಕನ್ನಡ`), Malayalam (`മലയാളം`), Punjabi (`ਪੰਜਾਬੀ`), Urdu (`اردو`).
   - **European Languages**: Spanish, French, German, Italian, Greek (`Ελληνικά`).
   - **Middle Eastern & Asian**: Hebrew (`עברית`), Thai (`ไทย`), Vietnamese (`Tiếng Việt`).

2. **Dual-Engine Architecture**:
   - **Primary Engine**: Universal Multilingual Cloud Neural HTR recognizing multi-stroke ideograms, ligatures, and words.
   - **Secondary Engine**: Local Scikit-Learn MLP Neural Network trained on standard 28x28 Center-of-Mass normalized representations for offline English alphanumeric classification.

3. **High-Precision Vector Stroke Capture**:
   - Records mouse and touch input paths as real-time coordinate arrays $[[x_1, x_2, \dots], [y_1, y_2, \dots], [t_1, t_2, \dots]]$ preserving stroke order, velocity, and curvature.

4. **Rich Unicode Metadata & Native Audio Pronunciation**:
   - Displays exact **Unicode Code Points** (e.g. `U+0041`, `U+0915`, `U+0628`), **Standard Unicode Character Names**, and **Script Families**.
   - **🔊 Audio Pronunciation**: Uses the Web Speech API with native language accents (`hi-IN`, `ar-SA`, `zh-CN`, `ja-JP`, `ru-RU`, etc.).
   - **📋 1-Click Copy**: Instant button to copy recognized glyphs or words to your clipboard.

5. **5-Stage Deep Vision Pipeline Visualizer**:
   - Real-time step-by-step visual cards:
     $$\text{Raw Canvas Stroke} \longrightarrow \text{Binary Threshold Mask} \longrightarrow \text{Bounding Box Crop} \longrightarrow 28 \times 28 \text{ CoM Grid} \longrightarrow \text{Feature Activation Heatmap}$$

6. **Multi-Character Word & Sequence OCR**:
   - Write complete words or sentences in any language and segment them into recognized text with candidate alternatives.

7. **Handwriting Practice & Trainer Mode**:
   - Prompts the user with letters, numbers, or characters in any script, evaluating accuracy with a score ($/100$), letter grades ($A+, A, B, C$), and stroke legibility feedback.

8. **1-Click Global Benchmark Sample Gallery**:
   - Instant testing with pre-rendered handwritten samples across English, Hindi, Arabic, Chinese, Japanese, Russian, and Digits.

---

## 📁 Project Directory Structure

```text
ScriptIQ_Handwritten_Character_Recognition/
│
├── app.py                      # Flask REST API backend server & routing
├── ml_hcr_engine.py            # Multilingual HTR & local ML neural classifier
├── hcr_model.pkl               # Pretrained serialized neural model cache
├── requirements.txt            # Python package dependencies
├── run.bat                     # 1-Click Windows Batch launcher
├── run.ps1                     # 1-Click Windows PowerShell launcher
├── README.md                   # Complete documentation & user guide
│
├── templates/
│   └── index.html              # Responsive glassmorphism web studio interface
│
└── static/
    ├── style.css               # Modern neon dark design system & CSS layout
    └── app.js                  # Canvas drawing, stroke tracking & API handlers
```

---

## 💻 System Prerequisites (Windows 11)

1. **Operating System**: Windows 11 (or Windows 10), 64-bit.
2. **Python**: Python **3.10 or higher** (Python 3.10, 3.11, 3.12, 3.13, 3.14).
   - If not installed, download from [python.org/downloads](https://www.python.org/downloads/).
   - ⚠️ **Important**: During installation, check the box **"Add python.exe to PATH"**.
3. **Web Browser**: Any modern browser (Google Chrome, Microsoft Edge, Mozilla Firefox, Brave, Opera).

---

## 🚀 Quickstart Guide (Windows 11)

### Method 1: 1-Click Launch with `run.bat` (Recommended)

1. Extract the downloaded ZIP file to any folder on your laptop.
2. **Double-click `run.bat`**.
3. The launcher will automatically:
   - Detect your Python installation.
   - Create a local virtual environment (`venv`).
   - Install required dependencies from `requirements.txt`.
   - Start the local Flask web server.
   - Automatically launch your default web browser to **`http://localhost:5000`**.

---

### Method 2: Launch with PowerShell (`run.ps1`)

1. Open **PowerShell** in the extracted project folder.
2. Run the script:
   ```powershell
   .\run.ps1
   ```
   *(If prompted by Windows Execution Policy, run: `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` and rerun `.\run.ps1`)*

---

### Method 3: Manual Installation & Command Line

If you prefer running commands manually:

1. Open **Command Prompt** (`cmd`) or **PowerShell** in the project folder:
   ```cmd
   cd path\to\ScriptIQ_Handwritten_Character_Recognition
   ```

2. *(Optional but recommended)* Create and activate a virtual environment:
   ```cmd
   python -m venv venv
   venv\Scripts\activate
   ```

3. Install dependencies:
   ```cmd
   pip install -r requirements.txt
   ```

4. Start the application:
   ```cmd
   python app.py
   ```

5. Open your browser and go to:
   ```text
   http://localhost:5000
   ```

---

## 📡 REST API Documentation

The server exposes clean REST endpoints:

### 1. Single Character / Glyph Recognition
- **Endpoint**: `POST /api/recognize`
- **Request Body**:
  ```json
  {
    "image": "data:image/png;base64,...",
    "strokes": [
      [[100, 200, 300], [100, 100, 100], [0, 50, 100]],
      [[300, 240, 180], [100, 220, 350], [120, 200, 280]]
    ],
    "canvas_width": 450,
    "canvas_height": 450,
    "lang": "en",
    "scope": "all"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "has_content": true,
      "top_character": "7",
      "top_confidence": 96.0,
      "confidence_level": "High",
      "language": "en",
      "language_name": "English / Latin",
      "speech_lang": "en-US",
      "script": "Arabic-Indic Digit",
      "predictions": [
        {
          "rank": 1,
          "character": "7",
          "confidence": 96.0,
          "name": "Digit Seven",
          "unicode": "U+0037",
          "script": "Arabic-Indic Digit"
        }
      ],
      "visuals": {
        "raw": "data:image/png;base64,...",
        "threshold": "data:image/png;base64,...",
        "cropped": "data:image/png;base64,...",
        "matrix_28": "data:image/png;base64,...",
        "heatmap": "data:image/png;base64,..."
      }
    }
  }
  ```

### 2. Multi-Character Word Sequence OCR
- **Endpoint**: `POST /api/recognize-word`
- **Request Body**:
  ```json
  {
    "image": "data:image/png;base64,...",
    "strokes": [...],
    "canvas_width": 800,
    "canvas_height": 260,
    "lang": "hi"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "word": "नमस्ते",
      "candidates": ["नमस्ते", "नमस्ते।", "नमस्ते-"],
      "character_count": 6,
      "language": "hi"
    }
  }
  ```

### 3. Practice Challenge Evaluation
- **Endpoint**: `POST /api/practice-evaluate`
- **Request Body**:
  ```json
  {
    "target_character": "क",
    "image": "data:image/png;base64,...",
    "strokes": [...],
    "lang": "hi"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "target_character": "क",
      "recognized_character": "क",
      "score": 98,
      "grade": "A+ (Excellent)",
      "feedback": "Flawless! Your handwritten stroke matches 'क' with high precision."
    }
  }
  ```

### 4. Language Information & Model Status
- `GET /api/languages` — Returns all supported world languages, scripts, and speech synthesis codes.
- `GET /api/samples` — Returns benchmark pre-rendered multilingual samples for gallery testing.
- `GET /api/model-info` — Returns platform architecture and runtime status.

---

## 🔧 Troubleshooting on Windows 11

| Issue | Cause | Solution |
| :--- | :--- | :--- |
| **`python` is not recognized** | Python is not added to the system `PATH`. | Re-run Python installer, choose "Modify", and check **"Add Python to PATH"**, or specify Python path explicitly in `run.bat`. |
| **PowerShell script execution disabled** | Windows default ExecutionPolicy blocks unsigned scripts. | Run: `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` in your PowerShell window, then run `.\run.ps1`. |
| **Port 5000 already in use** | Another application or previous Python instance is using port 5000. | Open `cmd` and run `taskkill /F /IM python.exe` to stop previous instances, or change `port=5000` to `port=5050` in `app.py`. |
| **Missing Visual C++ Runtime** | Rarely, older Windows 11 installs may lack MSVC runtimes for Scipy/Numpy. | Install the free [Visual C++ Redistributable](https://aka.ms/vs/17/release/vc_redist.x64.exe) from Microsoft. |

---

## 📄 License
This project is released under the **MIT License**. Free for educational, academic, personal, and commercial usage.

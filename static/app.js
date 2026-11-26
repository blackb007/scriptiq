/**
 * ScriptIQ Omniverse - Universal Multilingual Handwritten Character Recognition Frontend
 * Features:
 * - High-Precision Vector Stroke Capture [ [x], [y], [t] ] + HTML5 Bezier Canvas
 * - Real-time Multilingual Recognition across 100+ languages & scripts
 * - Native Speech Synthesis audio pronunciation in target language accents
 * - Unicode Code Point, Script Family, and Character Metadata inspector
 * - Deep Computer Vision Pipeline Visualizer (Raw -> Threshold -> Crop -> 28x28 -> Heatmap)
 * - Multilingual Word & Sequence OCR
 * - Interactive Practice Trainer & 1-Click Global Benchmark Gallery
 */

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 1. GLOBAL STATE & TAB NAVIGATION
    // ==========================================
    const state = {
        activeTab: 'single-char',
        lang: 'en',
        speechLang: 'en-US',
        scope: 'all',
        penTool: 'pen',
        strokeWidth: 16,
        isGridVisible: true,
        isAutoRecognize: true,
        autoDebounceTimer: null,
        undoStack: [],
        strokes: [], // [ [ [x...], [y...], [t...] ], ... ]
        wordStrokes: [],
        practiceStrokes: [],
        maxUndo: 20,
        targetPracticeChar: 'A',
        targetPracticeLang: 'en'
    };

    // Tab Navigation
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            btn.classList.add('active');
            const targetTab = btn.dataset.tab;
            document.getElementById(`tab-${targetTab}`).classList.add('active');
            state.activeTab = targetTab;

            if (targetTab === 'benchmark-gallery') {
                loadBenchmarkSamples();
            }
        });
    });


    // ==========================================
    // 2. LANGUAGE SELECTOR LOGIC
    // ==========================================
    const langPills = document.querySelectorAll('.lang-pill');
    const mainLanguageSelect = document.getElementById('mainLanguageSelect');
    const englishScopeGroup = document.getElementById('englishScopeGroup');
    const scopeSelect = document.getElementById('scopeSelect');

    function setLanguage(langCode) {
        state.lang = langCode;

        // Update pills
        langPills.forEach(pill => {
            if (pill.dataset.lang === langCode) {
                pill.classList.add('active');
            } else {
                pill.classList.remove('active');
            }
        });

        // Update dropdown
        if (mainLanguageSelect) {
            mainLanguageSelect.value = langCode;
        }

        // Toggle english scope group visibility
        if (englishScopeGroup) {
            englishScopeGroup.style.display = (langCode === 'en') ? 'flex' : 'none';
        }

        // Re-recognize if canvas has drawing
        if (state.strokes.length > 0) {
            runCharacterRecognition();
        }
    }

    langPills.forEach(pill => {
        pill.addEventListener('click', () => setLanguage(pill.dataset.lang));
    });

    if (mainLanguageSelect) {
        mainLanguageSelect.addEventListener('change', (e) => setLanguage(e.target.value));
    }

    if (scopeSelect) {
        scopeSelect.addEventListener('change', (e) => {
            state.scope = e.target.value;
            if (state.strokes.length > 0) runCharacterRecognition();
        });
    }


    // ==========================================
    // 3. CANVAS & VECTOR STROKE ENGINE
    // ==========================================
    const canvas = document.getElementById('drawingCanvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    let isDrawing = false;
    let currentStroke = { x: [], y: [], t: [] };
    let strokeStartTime = 0;
    let lastPoint = { x: 0, y: 0 };

    function clearCanvas() {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        state.strokes = [];
        state.undoStack = [];
        saveCanvasState();
        hideCanvasHint(false);
        resetResultDisplays();
    }

    function saveCanvasState() {
        if (state.undoStack.length >= state.maxUndo) {
            state.undoStack.shift();
        }
        state.undoStack.push({
            img: canvas.toDataURL(),
            strokes: JSON.parse(JSON.stringify(state.strokes))
        });
    }

    function undoCanvasState() {
        if (state.undoStack.length > 1) {
            state.undoStack.pop();
            const prev = state.undoStack[state.undoStack.length - 1];
            state.strokes = JSON.parse(JSON.stringify(prev.strokes));
            const img = new Image();
            img.src = prev.img;
            img.onload = () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0);
                if (state.isAutoRecognize) triggerAutoRecognition();
            };
        } else if (state.undoStack.length === 1) {
            clearCanvas();
        }
    }

    function hideCanvasHint(hide = true) {
        const hint = document.getElementById('canvasHint');
        if (hint) hint.style.opacity = hide ? '0' : '1';
    }

    function getCoords(e, c) {
        const rect = c.getBoundingClientRect();
        const scaleX = c.width / rect.width;
        const scaleY = c.height / rect.height;

        let clientX = e.clientX;
        let clientY = e.clientY;

        if (e.touches && e.touches.length > 0) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        }

        return {
            x: Math.round((clientX - rect.left) * scaleX),
            y: Math.round((clientY - rect.top) * scaleY)
        };
    }

    function startDrawing(e) {
        e.preventDefault();
        isDrawing = true;
        hideCanvasHint(true);
        lastPoint = getCoords(e, canvas);

        strokeStartTime = Date.now();
        currentStroke = { x: [lastPoint.x], y: [lastPoint.y], t: [0] };

        ctx.beginPath();
        ctx.arc(lastPoint.x, lastPoint.y, state.strokeWidth / 2, 0, Math.PI * 2);
        ctx.fillStyle = (state.penTool === 'eraser') ? '#FFFFFF' : '#000000';
        ctx.fill();
    }

    function drawStroke(e) {
        if (!isDrawing) return;
        e.preventDefault();

        const curr = getCoords(e, canvas);
        const t = Date.now() - strokeStartTime;

        currentStroke.x.push(curr.x);
        currentStroke.y.push(curr.y);
        currentStroke.t.push(t);

        ctx.beginPath();
        ctx.moveTo(lastPoint.x, lastPoint.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.strokeStyle = (state.penTool === 'eraser') ? '#FFFFFF' : '#000000';
        ctx.lineWidth = state.strokeWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();

        lastPoint = curr;
    }

    function stopDrawing() {
        if (isDrawing) {
            isDrawing = false;
            if (currentStroke.x.length > 0 && state.penTool !== 'eraser') {
                state.strokes.push([currentStroke.x, currentStroke.y, currentStroke.t]);
            }
            saveCanvasState();
            if (state.isAutoRecognize) {
                triggerAutoRecognition();
            }
        }
    }

    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', drawStroke);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseleave', stopDrawing);

    canvas.addEventListener('touchstart', startDrawing, { passive: false });
    canvas.addEventListener('touchmove', drawStroke, { passive: false });
    canvas.addEventListener('touchend', stopDrawing);

    clearCanvas();


    // ==========================================
    // 4. CANVAS CONTROLS & TOOLBAR
    // ==========================================
    const btnPenTool = document.getElementById('btnPenTool');
    const btnEraserTool = document.getElementById('btnEraserTool');
    const strokeWidthSlider = document.getElementById('strokeWidthSlider');
    const strokeWidthVal = document.getElementById('strokeWidthVal');
    const brushPreview = document.getElementById('brushPreview');
    const btnClear = document.getElementById('btnClear');
    const btnUndo = document.getElementById('btnUndo');
    const btnUpload = document.getElementById('btnUpload');
    const imageInput = document.getElementById('imageInput');
    const btnRecognizeNow = document.getElementById('btnRecognizeNow');
    const gridToggle = document.getElementById('gridToggle');
    const autoRecognizeToggle = document.getElementById('autoRecognizeToggle');
    const gridOverlay = document.getElementById('gridOverlay');

    btnPenTool.addEventListener('click', () => {
        state.penTool = 'pen';
        btnPenTool.classList.add('active');
        btnEraserTool.classList.remove('active');
    });

    btnEraserTool.addEventListener('click', () => {
        state.penTool = 'eraser';
        btnEraserTool.classList.add('active');
        btnPenTool.classList.remove('active');
    });

    strokeWidthSlider.addEventListener('input', (e) => {
        state.strokeWidth = parseInt(e.target.value, 10);
        strokeWidthVal.textContent = `${state.strokeWidth}px`;
        brushPreview.style.width = `${state.strokeWidth}px`;
        brushPreview.style.height = `${state.strokeWidth}px`;
    });

    btnClear.addEventListener('click', clearCanvas);
    btnUndo.addEventListener('click', undoCanvasState);

    gridToggle.addEventListener('change', (e) => {
        state.isGridVisible = e.target.checked;
        gridOverlay.style.display = state.isGridVisible ? 'block' : 'none';
    });

    autoRecognizeToggle.addEventListener('change', (e) => {
        state.isAutoRecognize = e.target.checked;
    });

    btnUpload.addEventListener('click', () => imageInput.click());

    imageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                saveCanvasState();
                hideCanvasHint(true);
                runCharacterRecognition();
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    });

    btnRecognizeNow.addEventListener('click', () => runCharacterRecognition());


    // ==========================================
    // 5. REST API RECOGNITION (MULTILINGUAL)
    // ==========================================
    function triggerAutoRecognition() {
        clearTimeout(state.autoDebounceTimer);
        state.autoDebounceTimer = setTimeout(() => {
            runCharacterRecognition();
        }, 300);
    }

    async function runCharacterRecognition(customImageData = null) {
        const imageData = customImageData || canvas.toDataURL('image/png');
        const badge = document.getElementById('confidenceBadge');
        badge.innerHTML = `<span class="badge-dot"></span> Recognizing...`;

        try {
            const response = await fetch('/api/recognize', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    image: imageData,
                    strokes: state.strokes,
                    canvas_width: canvas.width,
                    canvas_height: canvas.height,
                    lang: state.lang,
                    scope: state.scope
                })
            });

            const result = await response.json();
            if (result.success && result.data) {
                renderRecognitionResults(result.data);
            }
        } catch (err) {
            console.error('Recognition error:', err);
            badge.innerHTML = `<span class="badge-dot"></span> Ready`;
        }
    }

    function renderRecognitionResults(data) {
        const badge = document.getElementById('confidenceBadge');

        if (!data.has_content) {
            badge.className = 'confidence-badge';
            badge.innerHTML = `<span class="badge-dot"></span> Canvas Empty`;
            resetResultDisplays();
            return;
        }

        badge.className = `confidence-badge ${data.confidence_level.toLowerCase()}`;
        badge.innerHTML = `<span class="badge-dot"></span> ${data.top_confidence}% ${data.confidence_level}`;

        state.speechLang = data.speech_lang || 'en-US';

        const topCharDisplay = document.getElementById('topCharDisplay');
        const charNameDisplay = document.getElementById('charNameDisplay');
        const charCategoryDisplay = document.getElementById('charCategoryDisplay');
        const unicodePill = document.getElementById('unicodePill');
        const scriptPill = document.getElementById('scriptPill');
        const langPill = document.getElementById('langPill');

        const top = data.predictions[0];
        topCharDisplay.textContent = top.character;
        charNameDisplay.textContent = top.name;
        charCategoryDisplay.textContent = `${data.language_name} • ${top.category} (${data.engine_used})`;
        unicodePill.innerHTML = `<i class="fa-solid fa-fingerprint"></i> Code: ${top.unicode || top.ascii}`;
        scriptPill.innerHTML = `<i class="fa-solid fa-pen-fancy"></i> Script: ${top.script}`;
        langPill.innerHTML = `<i class="fa-solid fa-globe"></i> ${data.language_name}`;

        // Pronounce audio button
        const btnPronounce = document.getElementById('btnPronounce');
        btnPronounce.onclick = () => speakText(top.character, state.speechLang);

        // Copy button
        const btnCopyChar = document.getElementById('btnCopyChar');
        btnCopyChar.onclick = () => copyToClipboard(top.character, btnCopyChar);

        // Render alternative candidates row
        renderCandidatesRow(data.predictions);

        // Render probability bar chart
        renderProbabilityChart(data.predictions);

        // Update vision pipeline visualizer step images
        if (data.visuals) {
            document.getElementById('imgStepRaw').src = data.visuals.raw;
            document.getElementById('imgStepThreshold').src = data.visuals.threshold;
            document.getElementById('imgStepCropped').src = data.visuals.cropped;
            document.getElementById('imgStepMatrix').src = data.visuals.matrix_28;
            document.getElementById('imgStepHeatmap').src = data.visuals.heatmap;
        }
    }

    function renderCandidatesRow(predictions) {
        const row = document.getElementById('candidatesRow');
        row.innerHTML = '';

        predictions.forEach((pred, idx) => {
            const chip = document.createElement('div');
            chip.className = `candidate-chip ${idx === 0 ? 'active' : ''}`;
            chip.innerHTML = `
                <span class="c-glyph">${pred.character}</span>
                <span class="c-rank">#${pred.rank}</span>
            `;
            chip.addEventListener('click', () => {
                document.querySelectorAll('.candidate-chip').forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                document.getElementById('topCharDisplay').textContent = pred.character;
                document.getElementById('charNameDisplay').textContent = pred.name;
                document.getElementById('unicodePill').innerHTML = `<i class="fa-solid fa-fingerprint"></i> Code: ${pred.unicode || pred.ascii}`;
                document.getElementById('scriptPill').innerHTML = `<i class="fa-solid fa-pen-fancy"></i> Script: ${pred.script}`;
            });
            row.appendChild(chip);
        });
    }

    function renderProbabilityChart(predictions) {
        const chartContainer = document.getElementById('probabilityChart');
        chartContainer.innerHTML = '';

        predictions.slice(0, 5).forEach(pred => {
            const row = document.createElement('div');
            row.className = 'prob-row';
            row.innerHTML = `
                <div class="prob-char-badge">${pred.character}</div>
                <div class="prob-bar-wrapper">
                    <div class="prob-bar-fill" style="width: ${pred.confidence}%;"></div>
                </div>
                <div class="prob-percentage">${pred.confidence}%</div>
            `;
            chartContainer.appendChild(row);
        });
    }

    function resetResultDisplays() {
        document.getElementById('topCharDisplay').textContent = '?';
        document.getElementById('charNameDisplay').textContent = 'Awaiting Handwriting Input';
        document.getElementById('charCategoryDisplay').textContent = 'Draw any letter, digit, or script character on the canvas';
        document.getElementById('unicodePill').innerHTML = `<i class="fa-solid fa-fingerprint"></i> Code: --`;
        document.getElementById('scriptPill').innerHTML = `<i class="fa-solid fa-pen-fancy"></i> Script: --`;
        document.getElementById('langPill').innerHTML = `<i class="fa-solid fa-globe"></i> Language: --`;
        document.getElementById('candidatesRow').innerHTML = `<span class="candidate-placeholder">Draw on canvas to generate predictions</span>`;
        document.getElementById('probabilityChart').innerHTML = `
            <div class="empty-state-msg"><i class="fa-solid fa-chart-column"></i> Probability distribution will appear here</div>
        `;
    }

    function speakText(text, lang = 'en-US') {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = lang;
            utterance.rate = 0.9;
            window.speechSynthesis.speak(utterance);
        }
    }

    function copyToClipboard(text, btnElement) {
        navigator.clipboard.writeText(text).then(() => {
            const oldHtml = btnElement.innerHTML;
            btnElement.innerHTML = `<i class="fa-solid fa-check"></i>`;
            setTimeout(() => btnElement.innerHTML = oldHtml, 1500);
        });
    }


    // ==========================================
    // 6. MULTILINGUAL WORD OCR MODE
    // ==========================================
    const wordCanvas = document.getElementById('wordCanvas');
    const wordCtx = wordCanvas.getContext('2d');
    let isWordDrawing = false;
    let currentWordStroke = { x: [], y: [], t: [] };
    let wordStrokeStartTime = 0;
    let lastWordPoint = { x: 0, y: 0 };
    const wordLangSelect = document.getElementById('wordLangSelect');

    function clearWordCanvas() {
        wordCtx.fillStyle = '#FFFFFF';
        wordCtx.fillRect(0, 0, wordCanvas.width, wordCanvas.height);
        state.wordStrokes = [];
        document.getElementById('predictedWordText').textContent = '---';
        document.getElementById('wordCharCount').innerHTML = `<i class="fa-solid fa-cubes"></i> 0 characters`;
        document.getElementById('wordCandidatesContainer').innerHTML = `
            <div class="empty-state-msg">Write on the word canvas above and click "Recognize Full Word"</div>
        `;
    }

    wordCanvas.addEventListener('mousedown', (e) => {
        isWordDrawing = true;
        lastWordPoint = getCoords(e, wordCanvas);
        wordStrokeStartTime = Date.now();
        currentWordStroke = { x: [lastWordPoint.x], y: [lastWordPoint.y], t: [0] };
    });

    wordCanvas.addEventListener('mousemove', (e) => {
        if (!isWordDrawing) return;
        const curr = getCoords(e, wordCanvas);
        currentWordStroke.x.push(curr.x);
        currentWordStroke.y.push(curr.y);
        currentWordStroke.t.push(Date.now() - wordStrokeStartTime);

        wordCtx.beginPath();
        wordCtx.moveTo(lastWordPoint.x, lastWordPoint.y);
        wordCtx.lineTo(curr.x, curr.y);
        wordCtx.strokeStyle = '#000000';
        wordCtx.lineWidth = 12;
        wordCtx.lineCap = 'round';
        wordCtx.lineJoin = 'round';
        wordCtx.stroke();

        lastWordPoint = curr;
    });

    wordCanvas.addEventListener('mouseup', () => {
        if (isWordDrawing) {
            isWordDrawing = false;
            if (currentWordStroke.x.length > 0) {
                state.wordStrokes.push([currentWordStroke.x, currentWordStroke.y, currentWordStroke.t]);
            }
        }
    });

    document.getElementById('btnWordClear').addEventListener('click', clearWordCanvas);
    clearWordCanvas();

    document.getElementById('btnRecognizeWord').addEventListener('click', async () => {
        const imageData = wordCanvas.toDataURL('image/png');
        const lang = wordLangSelect ? wordLangSelect.value : 'en';

        try {
            const response = await fetch('/api/recognize-word', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    image: imageData,
                    strokes: state.wordStrokes,
                    canvas_width: wordCanvas.width,
                    canvas_height: wordCanvas.height,
                    lang: lang
                })
            });

            const result = await response.json();
            if (result.success && result.data) {
                renderWordOCRResults(result.data, lang);
            }
        } catch (err) {
            console.error('Word OCR Error:', err);
        }
    });

    function renderWordOCRResults(data, lang) {
        const wordText = document.getElementById('predictedWordText');
        const charCount = document.getElementById('wordCharCount');
        const container = document.getElementById('wordCandidatesContainer');

        const word = data.word || '---';
        wordText.textContent = word;
        charCount.innerHTML = `<i class="fa-solid fa-cubes"></i> ${data.character_count} characters`;

        document.getElementById('btnPronounceWord').onclick = () => speakText(word, lang);
        document.getElementById('btnCopyWord').onclick = () => copyToClipboard(word, document.getElementById('btnCopyWord'));

        container.innerHTML = '';
        if (data.candidates && data.candidates.length > 0) {
            data.candidates.forEach(cand => {
                const chip = document.createElement('div');
                chip.className = 'candidate-chip';
                chip.innerHTML = `<span class="c-glyph">${cand}</span>`;
                chip.onclick = () => {
                    wordText.textContent = cand;
                };
                container.appendChild(chip);
            });
        }
    }


    // ==========================================
    // 7. PRACTICE TRAINER (MULTILINGUAL)
    // ==========================================
    const practiceCanvas = document.getElementById('practiceCanvas');
    const practiceCtx = practiceCanvas.getContext('2d');
    let isPracticeDrawing = false;
    let currentPracticeStroke = { x: [], y: [], t: [] };
    let practiceStrokeStartTime = 0;
    let lastPracticePoint = { x: 0, y: 0 };

    function clearPracticeCanvas() {
        practiceCtx.fillStyle = '#FFFFFF';
        practiceCtx.fillRect(0, 0, practiceCanvas.width, practiceCanvas.height);
        state.practiceStrokes = [];
    }

    practiceCanvas.addEventListener('mousedown', (e) => {
        isPracticeDrawing = true;
        lastPracticePoint = getCoords(e, practiceCanvas);
        practiceStrokeStartTime = Date.now();
        currentPracticeStroke = { x: [lastPracticePoint.x], y: [lastPracticePoint.y], t: [0] };
    });

    practiceCanvas.addEventListener('mousemove', (e) => {
        if (!isPracticeDrawing) return;
        const curr = getCoords(e, practiceCanvas);
        currentPracticeStroke.x.push(curr.x);
        currentPracticeStroke.y.push(curr.y);
        currentPracticeStroke.t.push(Date.now() - practiceStrokeStartTime);

        practiceCtx.beginPath();
        practiceCtx.moveTo(lastPracticePoint.x, lastPracticePoint.y);
        practiceCtx.lineTo(curr.x, curr.y);
        practiceCtx.strokeStyle = '#000000';
        practiceCtx.lineWidth = 14;
        practiceCtx.lineCap = 'round';
        practiceCtx.lineJoin = 'round';
        practiceCtx.stroke();

        lastPracticePoint = curr;
    });

    practiceCanvas.addEventListener('mouseup', () => {
        if (isPracticeDrawing) {
            isPracticeDrawing = false;
            if (currentPracticeStroke.x.length > 0) {
                state.practiceStrokes.push([currentPracticeStroke.x, currentPracticeStroke.y, currentPracticeStroke.t]);
            }
        }
    });

    document.getElementById('btnPracticeClear').addEventListener('click', clearPracticeCanvas);
    clearPracticeCanvas();

    const PROMPT_TARGETS = [
        { char: 'A', lang: 'en', name: 'English Latin A' },
        { char: '7', lang: 'en', name: 'Number Seven' },
        { char: 'क', lang: 'hi', name: 'Hindi Ka (क)' },
        { char: 'अ', lang: 'hi', name: 'Hindi A (अ)' },
        { char: 'ب', lang: 'ar', name: 'Arabic Beh (ب)' },
        { char: '中', lang: 'zh', name: 'Chinese Zhong (中)' },
        { char: 'あ', lang: 'ja', name: 'Japanese A (あ)' },
        { char: 'Д', lang: 'ru', name: 'Russian De (Д)' },
        { char: 'G', lang: 'en', name: 'English Latin G' },
        { char: '8', lang: 'en', name: 'Number Eight' },
        { char: 'R', lang: 'en', name: 'English Latin R' }
    ];

    document.getElementById('btnNextPrompt').addEventListener('click', () => {
        const item = PROMPT_TARGETS[Math.floor(Math.random() * PROMPT_TARGETS.length)];
        state.targetPracticeChar = item.char;
        state.targetPracticeLang = item.lang;
        document.getElementById('targetCharDisplay').textContent = item.char;
        document.getElementById('targetLangTag').textContent = item.name;
        clearPracticeCanvas();
        document.getElementById('scoreNumber').textContent = '--';
        document.getElementById('gradeBadge').textContent = 'Awaiting Submission';
        document.getElementById('feedbackText').textContent = 'Draw the prompt character inside the canvas board and click Submit & Grade to evaluate your stroke accuracy.';
    });

    document.getElementById('btnEvaluatePractice').addEventListener('click', async () => {
        const imageData = practiceCanvas.toDataURL('image/png');

        try {
            const response = await fetch('/api/practice-evaluate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    target_character: state.targetPracticeChar,
                    image: imageData,
                    strokes: state.practiceStrokes,
                    lang: state.targetPracticeLang
                })
            });

            const result = await response.json();
            if (result.success && result.data) {
                document.getElementById('scoreNumber').textContent = result.data.score;
                document.getElementById('gradeBadge').textContent = result.data.grade;
                document.getElementById('feedbackText').textContent = result.data.feedback;
            }
        } catch (err) {
            console.error('Practice Evaluation Error:', err);
        }
    });


    // ==========================================
    // 8. GLOBAL BENCHMARK SAMPLE GALLERY
    // ==========================================
    async function loadBenchmarkSamples() {
        const grid = document.getElementById('galleryGrid');
        grid.innerHTML = `<div class="empty-state-msg">Loading global handwritten dataset samples...</div>`;

        try {
            const response = await fetch('/api/samples');
            const result = await response.json();

            if (result.success && result.samples) {
                grid.innerHTML = '';
                result.samples.forEach(sample => {
                    const card = document.createElement('div');
                    card.className = 'gallery-card';
                    card.innerHTML = `
                        <img class="gallery-img" src="${sample.image_url}" alt="${sample.char}">
                        <div class="gallery-char-title">${sample.char}</div>
                        <div class="gallery-category">${sample.name} • ${sample.script}</div>
                    `;

                    card.addEventListener('click', () => {
                        setLanguage(sample.lang);
                        tabBtns[0].click();
                        runCharacterRecognition(sample.image_url);
                    });

                    grid.appendChild(card);
                });
            }
        } catch (err) {
            console.error('Error loading gallery samples:', err);
        }
    }

});

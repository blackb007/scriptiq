"""
ScriptIQ Omniverse - Universal Multilingual Handwritten Character Recognition Server
Flask server supporting all world languages, alphabets, scripts, digits, math symbols, and words.
"""

from flask import Flask, render_template, request, jsonify
from ml_hcr_engine import engine, SUPPORTED_LANGUAGES, ALL_CLASSES

app = Flask(__name__, static_folder='static', template_folder='templates')


@app.route('/')
def index():
    """Serves the primary ScriptIQ Omniverse studio interface."""
    return render_template('index.html')


@app.route('/api/recognize', methods=['POST'])
def recognize():
    """
    POST /api/recognize
    Payload: {
        "image": "data:image/png;base64,...",
        "strokes": [[[x...], [y...], [t...]], ...],
        "canvas_width": 450,
        "canvas_height": 450,
        "lang": "en",
        "scope": "all"
    }
    """
    try:
        data = request.get_json()
        if not data or 'image' not in data:
            return jsonify({'success': False, 'error': 'Missing base64 image data payload.'}), 400

        image_b64 = data.get('image')
        strokes = data.get('strokes', [])
        width = data.get('canvas_width', 450)
        height = data.get('canvas_height', 450)
        lang = data.get('lang', 'en')
        scope = data.get('scope', 'all')

        result = engine.predict_drawing(
            base64_image=image_b64,
            strokes=strokes,
            width=width,
            height=height,
            lang=lang,
            scope=scope
        )
        return jsonify({'success': True, 'data': result})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/recognize-word', methods=['POST'])
def recognize_word():
    """
    POST /api/recognize-word
    Payload: {
        "image": "data:image/png;base64,...",
        "strokes": [...],
        "canvas_width": 800,
        "canvas_height": 260,
        "lang": "en"
    }
    """
    try:
        data = request.get_json()
        if not data or 'image' not in data:
            return jsonify({'success': False, 'error': 'Missing image payload.'}), 400

        image_b64 = data.get('image')
        strokes = data.get('strokes', [])
        width = data.get('canvas_width', 800)
        height = data.get('canvas_height', 260)
        lang = data.get('lang', 'en')

        result = engine.predict_drawing(
            base64_image=image_b64,
            strokes=strokes,
            width=width,
            height=height,
            lang=lang,
            scope='all'
        )

        # Word result format
        top_text = result.get('top_character', '')
        candidates = result.get('predictions', [])

        return jsonify({
            'success': True,
            'data': {
                'word': top_text,
                'candidates': [c['character'] for c in candidates],
                'character_count': len(top_text),
                'language': lang,
                'predictions': candidates
            }
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/practice-evaluate', methods=['POST'])
def practice_evaluate():
    """
    POST /api/practice-evaluate
    Payload: { "target_character": "क", "image": "...", "strokes": [...], "lang": "hi" }
    """
    try:
        data = request.get_json()
        if not data or 'target_character' not in data or 'image' not in data:
            return jsonify({'success': False, 'error': 'Missing target character or image.'}), 400

        target = data.get('target_character')
        image_b64 = data.get('image')
        strokes = data.get('strokes', [])
        lang = data.get('lang', 'en')

        result = engine.evaluate_practice_drawing(target, image_b64, strokes=strokes, lang=lang)
        return jsonify({'success': True, 'data': result})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/languages', methods=['GET'])
def get_languages():
    """Returns list of all supported world languages and scripts."""
    langs = []
    for code, info in SUPPORTED_LANGUAGES.items():
        langs.append({
            'code': code,
            'name': info['name'],
            'script': info['script'],
            'speech_lang': info['speech_lang']
        })
    return jsonify({'success': True, 'languages': langs})


@app.route('/api/samples', methods=['GET'])
def get_samples():
    """Returns multilingual benchmark handwritten samples."""
    try:
        samples = engine.get_multilingual_benchmark_samples()
        return jsonify({'success': True, 'samples': samples})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/model-info', methods=['GET'])
def get_model_info():
    """Returns system status & engine architecture."""
    return jsonify({
        'success': True,
        'info': {
            'platform': 'ScriptIQ Omniverse Multilingual HCR',
            'supported_languages_count': len(SUPPORTED_LANGUAGES),
            'languages': list(SUPPORTED_LANGUAGES.keys()),
            'primary_engine': 'Universal Multilingual Cloud Neural HTR (100+ Languages & Scripts)',
            'secondary_engine': 'Local Neural Network (MLP 62 Classes)',
            'features': [
                'Multilingual Alphabets, Letters & Cursive Words',
                'All Numeric Digits (0-9, Arabic-Indic, Devanagari numerals)',
                'Ideographic & Syllabic Scripts (Chinese, Japanese, Korean, Arabic, Cyrillic, Indic)',
                'Vector Stroke Recording + Deep Vision Pipeline Visualizer',
                'Native Speech Synthesis Pronunciation in Native Accents'
            ],
            'status': 'Active & Operational'
        }
    })


if __name__ == '__main__':
    print("Starting ScriptIQ Omniverse Universal HCR on http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=False)

from flask import Flask, request, jsonify
from flask_cors import CORS

import soundfile as sf

import numpy as np
import io
import base64

import librosa

app = Flask(__name__)
CORS(app)

@app.route('/upload', methods=['POST'])
def play_audio():

    file = request.files['file']
    data, sample_rate = sf.read(file)

    buffer = io.BytesIO()
    sf.write(buffer, data, sample_rate, format="WAV")
    buffer.seek(0)

    audio_base64 = base64.b64encode(buffer.read()).decode("utf-8")

    html_output = f"""
    <audio id = "playing-audio" autoplay>
        <source src="data:audio/wav;base64,{audio_base64}" type="audio/wav">
        Your browser does not support the audio element.
    </audio>
    """
    
    return html_output

@app.route('/bpm', methods=['POST'])
def get_bpm():

    file = request.files['file']
    data, sr = sf.read(file)
    y = data.mean(axis=1) if data.ndim > 1 else data

    tempo, _ = librosa.beat.beat_track(y=y.astype(np.float32), sr=sr)
    bpm = round(float(np.atleast_1d(tempo)[0]))
    return str(bpm), 200

if __name__ == '__main__':
    app.run(port=5000)
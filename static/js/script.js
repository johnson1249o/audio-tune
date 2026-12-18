const fileInput = document.getElementById('file-input');
const chooseBtn = document.getElementById('library-btn')

import * as helper from './helper.js';

import { parseBlob } from 'https://esm.sh/music-metadata';

let current_count = 0
const trackObject = {};
const trackElements = {};
let selected

let audioCount = 0

chooseBtn.addEventListener('click', () => {
    fileInput.click();
});

// listen for when folder inputed
fileInput.addEventListener('change', async () => {

    for (const key in trackObject) {
        delete trackObject[key];
    }


    const files = fileInput.files;
    const file_num = files.length;

    const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/ogg'];
    

    for (let i = 0; i < file_num; i++) {
        if (allowedTypes.includes(files[i].type)){
            audioCount += 1
            await pushTrack(files[i], audioCount);
        }
    }
})

async function pushTrack(file, count){
    console.log(file.name);
    trackObject[count] = file;
    const container = document.getElementById("main-panel");
    const trackTemplate = document.getElementById("track-template");
    const clone = trackTemplate.content.cloneNode(true);
    try{
        const metadata = await parseBlob(file);
        clone.querySelector("#track-counter").textContent = count
        clone.querySelector("#track-artist").textContent = metadata.common.artist || "Unknown Artist";
        clone.querySelector("#track-name").textContent = metadata.common.title || file.name;

        let track_body = clone.querySelector("#track-body")
        trackElements[count] = track_body;

        track_body.addEventListener('click', async ()=>{
            let audio = trackObject[count]

            await playAudio(audio, count)  
        })
        container.appendChild(clone);
        clone.querySelector("#track-body").addEventListener('click', async () =>{
            console.log("hey")
        })
        console.log("Success")
    }catch(error){
        console.log("Error fetching meta data")
    }
}

async function playAudio(file, count){

    if (!await selection_buffer(count)){return}

    const formdata = new FormData();
    formdata.append('file', file);

    const response = await fetch('http://127.0.0.1:5000/upload',{
        method: 'POST',
        body: formdata
    })

    const result = await response.text();

    document.getElementById('audio-filler').innerHTML = result;

    const metadata = await parseBlob(file);

    helper.transition(()=>{
        document.getElementById("side-song-title").textContent = metadata.common.title || file.name;
    })
    document.getElementById("artist-name").textContent = metadata.common.artist || "Unknown Artist";
    document.getElementById("album-name").textContent = metadata.common.album || "Unknown Album";

    const audio = document.getElementById('playing-audio');
    audio.play();
    create_audio_visualizer(audio)

    const play_icon = document.getElementById("play-icon");
    const pause_icon = document.getElementById("pause-icon");

    const progress_bar = document.getElementById('progress-bar');
    const spinning_disc = document.getElementById('spinning-disc')
    audio.addEventListener('timeupdate', () => { 
        if (audio.duration){
            let progress_percent = (audio.currentTime/audio.duration)*100;
            progress_bar.style.width = `${progress_percent}%`;
            document.getElementById('current-time').textContent = returnAsMinutes(Math.round(audio.currentTime))
            document.getElementById('duration').textContent = returnAsMinutes(Math.round(audio.duration))

            if (!spinning_disc.classList.contains('playing') && !audio.paused){
                spinning_disc.classList.add('playing')
            }

            if (!audio.paused){
                play_icon.classList.add('hidden');
                pause_icon.classList.remove('hidden');
            } 
        }
    })
    audio.addEventListener('pause',()=>{
        if (spinning_disc.classList.contains('playing')){
                spinning_disc.classList.remove('playing')
        }
        play_icon.classList.remove('hidden');
        pause_icon.classList.add('hidden');
    })
    audio.addEventListener('ended',async ()=>{
        // will be toggleable soon
        let next = count + 1
        if (trackObject[next]){
            await playAudio(trackObject[next], next)
        }
    })

    const bpm_fetch = await fetch('http://127.0.0.1:5000/bpm',{
        method: 'POST',
        body: formdata
    })
    const bpm = await bpm_fetch.text();
    document.getElementById('bpm-box').textContent = bpm + " BPM";
    mood_setter(parseFloat(bpm), count)
    console.log(parseFloat(bpm))
    console.log(result);
}

function returnAsMinutes(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);

  const formattedMinutes = String(minutes).padStart(2, '0');
  const formattedSeconds = String(seconds).padStart(2, '0');

  return `${formattedMinutes}:${formattedSeconds}`;
}

function mood_setter(bpm, count){
    let quote = ''
    switch(true) {
        case bpm <= 80:
            helper.switch_theme('nostalgic')
            break;
        case bpm <=105:
            helper.switch_theme('groovy')
            break;
        case bpm <=120:
            helper.switch_theme('upbeat')
            break;
        case bpm <=140:
            helper.switch_theme('euphoria')
            break;
        case bpm > 165:
            helper.switch_theme('explosive')
            break;
    }
    document.getElementById("mood-title").textContent = `#${count}`
}

const toggle_play = document.getElementById("play-button")
toggle_play.addEventListener('click', () =>{
    try{
        const audio = document.getElementById('playing-audio');
        play_switch(audio)
    } catch(error){
        console.log("Theres probably no audio loaded.")
    }
})

function play_switch(audio){
    if (audio.paused){
                audio.play();
            } else {
                audio.pause();
        }
}



export function create_audio_visualizer(audio) {
    let stream = audio.captureStream
        ? audio.captureStream()
        : audio.mozCaptureStream();

    const audioCtx = new AudioContext();
    const analyser = audioCtx.createAnalyser();

    const canvas = document.getElementById("main-canvas");
    const canvasCtx = canvas.getContext("2d");
    const source = audioCtx.createMediaElementSource(audio);

    source.connect(analyser);
    analyser.connect(audioCtx.destination);

    analyser.fftSize = 2048;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

    audio.addEventListener("play", () => {
        if (audioCtx.state === "suspended") audioCtx.resume();
    });

    const BARS = 64;

    function draw() {

        requestAnimationFrame(draw);
        const styles = getComputedStyle(canvas);
        const bgColor = styles.getPropertyValue("--primary-color").trim();
        const barColor = styles.getPropertyValue("--secondary-color").trim();

        analyser.getByteFrequencyData(dataArray);

        const dpr = window.devicePixelRatio || 1;
        const width = Math.round(canvas.clientWidth * dpr);
        const height = Math.round(canvas.clientHeight * dpr);
        if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        }

        canvasCtx.fillStyle = bgColor;
        canvasCtx.fillRect(0, 0, width, height);

        const gap = 0;
        const barWidth = Math.max(1, Math.floor((width - gap * (BARS - 1)) / BARS));
        const step = Math.floor((bufferLength * 0.7) / BARS);

        canvasCtx.fillStyle = barColor;
        for (let i = 0; i < BARS; i++) {
        const barHeight = Math.round((dataArray[i * step] / 255) * height);
        canvasCtx.fillRect(i * (barWidth + gap), height - barHeight, barWidth, barHeight);
        }
    }

    draw();
}

const progress_container = document.getElementById("progress-container")

progress_container.addEventListener("click", setProgressBar);

function setProgressBar(e){
    const rect = e.currentTarget.getBoundingClientRect();
    const xPosition = e.clientX - rect.left;
    const yPosition = e.clientY - rect.top;
    console.log(xPosition, yPosition)
    if (document.getElementById("playing-audio")){
        const audio = document.getElementById("playing-audio")

        let progress_bar = progress_container.querySelector("#progress-bar")

        progress_bar.style.width = `${xPosition}px`

        const play_back_location = (xPosition / rect.width) * audio.duration;
        audio.currentTime = play_back_location
        
    }
}

const skip_forward = document.getElementById("prev-icon")
const skip_back = document.getElementById("next-icon")
    
skip_forward.addEventListener('click', async ()=>{
    let next = selected + 1
    if (trackObject[next]){
        await playAudio(trackObject[next], next)
    } else {
        await playAudio(trackObject[selected], selected)
    }
})
skip_back.addEventListener('click', async ()=>{
    console.log(selected)
    let prev = selected - 1
    if (trackObject[prev]){
        await playAudio(trackObject[prev], prev)
    } else {
        await playAudio(trackObject[selected], selected)
    }
})

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function selection_buffer(count){
    if (selected == count){return false}
    selected = count

    let track_list = {
        0: trackElements[count].querySelector("#track-counter"),
        1: trackElements[count].querySelector("#track-artist"),
        2: trackElements[count].querySelector("#track-name"),
        3: trackElements[count],
    }
    for (const element in track_list){
        track_list[element].classList.add("selected")
    }

    for(const key in trackElements){
        if (key != count){
            let track_list_local = {
                0: trackElements[key].querySelector("#track-counter"),
                1: trackElements[key].querySelector("#track-artist"),
                2: trackElements[key].querySelector("#track-name"),
                3: trackElements[key],
            }
            for (const element in track_list_local){
                track_list_local[element].classList.remove("selected")
            }
        }
    }

    await wait(400)

    if (selected == count){
        return true
    } else {
        return false
    }
}
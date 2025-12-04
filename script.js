const wavesurfer = WaveSurfer.create({
    container:"#waveform",
    waveColor:"#999",
    progressColor:"#4b7bec",
    barWidth:2,
    responsive:true,
    height:120
});

const audioCtx = new (window.AudioContext||window.webkitAudioContext)();
let shifter=null;
let gainNode=audioCtx.createGain();

async function loadFromBlob(blob){
    wavesurfer.loadBlob(blob);
    const arr=await blob.arrayBuffer();
    const audioBuffer=await audioCtx.decodeAudioData(arr);

    if(shifter&&shifter.off){try{shifter.off();}catch{}}

    shifter=new soundtouchjs.PitchShifter(audioCtx,audioBuffer,2048);
    shifter.tempo=parseFloat(document.getElementById("speedSlider").value)/100;
    shifter.pitch=1;
}

function startPitchEngine(){
    if(!shifter)return;
    shifter.connect(gainNode);
    gainNode.connect(audioCtx.destination);
}

function stopPitchEngine(){
    if(!shifter)return;
    try{shifter.disconnect();}catch{}
    try{gainNode.disconnect();}catch{}
}

document.getElementById("fileInput").onchange=e=>loadFromBlob(e.target.files[0]);

document.getElementById("loadTest").onclick=()=>{
    fetch("test.mp3").then(r=>r.blob()).then(loadFromBlob);
};

document.getElementById("speedSlider").oninput=e=>{
    const pct=parseInt(e.target.value);
    document.getElementById("speedValue").textContent=pct+"%";
    const rate=pct/100;
    wavesurfer.setPlaybackRate(rate);
    if(shifter) shifter.tempo=rate;
};

document.getElementById("pitchSlider").oninput=e=>{
    const st=parseInt(e.target.value);
    document.getElementById("pitchValue").textContent=st+" demi-tons";
    if(!shifter)return;
    const ratio=Math.pow(2,st/12);
    shifter.pitch=ratio;
};

document.getElementById("playBtn").onclick=async()=>{
    if(audioCtx.state==="suspended")await audioCtx.resume();
    wavesurfer.play();
    startPitchEngine();
};
document.getElementById("pauseBtn").onclick=()=>{wavesurfer.pause();stopPitchEngine();};
document.getElementById("stopBtn").onclick=()=>{wavesurfer.stop();stopPitchEngine();};

document.getElementById("themeToggle").onclick=()=>document.body.classList.toggle("dark");

import "./style.css";
import { pipeline } from "@huggingface/transformers";

const $ = id => document.getElementById(id);
const setStatus = txt => $("status").textContent = txt;

// Inicializamos la aplicación directamente en un IIFE asíncrono para ahorrar código
(async () => {
  // Configurar visualizador
  const bars = Array.from({length: 48}, () => 
    $("visualizer").appendChild(Object.assign(document.createElement("div"), {className: "bar"}))
  );

  // Intentar obtener gráfica por WebGPU
  const adapter = await navigator.gpu?.requestAdapter();
  $("gpu-info").textContent = adapter?.info?.description || "GPU Fallback";
  
  let tts = null, audioCtx = null;

  // Carga asíncrona del modelo TTS forzada a WASM para evitar Type Data 7
  setStatus("Cargando modelo IA...");
  try {
    tts = await pipeline("text-to-speech", "Xenova/mms-tts-spa", {
      device: "wasm",
      progress_callback: p => p.status === "progress" && setStatus(`Descargando: ${p.progress|0}%`)
    });
    setStatus("¡IA Lista!");
    $("generate-play-btn").disabled = false;
  } catch(e) { 
    return setStatus("Error al instanciar IA."); 
  }

  // Evento de generación
  $("generate-play-btn").onclick = async () => {
    const text = $("text-input").value.trim();
    if (!text || !tts) return;
    
    $("generate-play-btn").disabled = true;
    setStatus("Sintetizando...");
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();

    try {
      const start = performance.now();
      const { audio, sampling_rate } = await tts(text); 
      
      // Cargar audio procesado en buffer
      const buffer = audioCtx.createBuffer(1, audio.length, sampling_rate);
      buffer.getChannelData(0).set(audio);

      // Reproducción
      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.connect(audioCtx.destination);
      source.onended = () => { 
        $("generate-play-btn").disabled = false; 
        setStatus("Listo."); 
      };
      source.start();

      setStatus(`Simulando GPU: ${(performance.now() - start)|0}ms | Listo.`);
      
      // Animación de audio ~60fps
      let frame = 0, frames = 60 * (audio.length / sampling_rate);
      const draw = () => {
        bars.forEach(b => b.style.height = `${frame < frames ? 10 + Math.random() * 50 : 10}px`);
        if (frame++ < frames) requestAnimationFrame(draw);
      };
      draw();
      
    } catch (e) {
      setStatus("Error en síntesis.");
      $("generate-play-btn").disabled = false;
      console.error(e);
    }
  };
})();

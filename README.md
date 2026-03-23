# Audio GPU - WebGPU Text-to-Speech (T2S) 🎙️

Un generador de audio de texto a voz (Text-to-Speech) que funciona directamente en el navegador, aprovechando los modelos de IA de Hugging Face y la aceleración de hardware local.

## 🌟 Características

- **Síntesis de Voz 100% en el Navegador**: Utiliza la librería `@huggingface/transformers` para correr modelos de IA de forma local sin depender de una API externa, respetando la privacidad de los datos.
- **Modelo de Lenguaje en Español**: Emplea el modelo `Xenova/mms-tts-spa` de forma predeterminada para asegurar una pronunciación y síntesis natural en idioma español.
- **Optimización y Estabilidad**: Soluciona el error conocido de WebGPU ("Tipo de dato 7 / Int64") forzando la inferencia de manera estable mediante `wasm` (WebAssembly), asegurando que funcione de manera ininterrumpida.
- **Efectos Visuales Reactivos**: Visualizador dinámico pseudo-espectral sincronizado con el procesamiento y tiempo de reproducción, con un framerate de 60FPS.
- **Interfaz Premium Mode-Dark**: Cuenta con un diseño estético atractivo utilizando fuentes externas (Google Fonts), degradados en el título, efectos *glassmorphism* y control moderno.

## 🛠️ Tecnologías Principales

- **Vite**: Frontend tooling de última generación.
- **Vanilla JavaScript**: Lógica de aplicación ligera y veloz, sin the overhead de grandes frameworks.
- **Transformers.js**: La implementación en JS asíncrono de los modelos de Transformer de Hugging Face.
- **ONNX Runtime Web**: Motor de inferencia subyacente para los tensores dentro del navegador.
- **Web Audio API**: Decodificación manual del buffer sintético en el cliente para reproducción dinámica.

## 🚀 Instalación y Uso

Asegúrate de tener [Node.js](https://nodejs.org/) instalado en tu equipo y realiza los siguientes pasos:

1. **Abrir la terminal en la raíz del proyecto:**
   ```bash
   cd d:\projects\webGPU
   ```

2. **Instalar las dependencias de NPM:**
   ```bash
   npm install
   ```

3. **Levantar el entorno de desarrollo:**
   ```bash
   npm run dev
   ```

4. **Visualizar el proyecto**: Visita la dirección local que muestra Vite (por defecto suele ser `http://localhost:5173`) utilizando de preferencia un navegador moderno compatible con las nuevas APIs de inferencia.

## 📂 Estructura del Proyecto

```text
📁 webGPU/
 ├── 📁 src/
 │    ├── 📄 main.js       # Instanciación del Pipeline de T2S, detección de WebGPU y manipulación de Web Audio API. 
 │    └── 📄 style.css     # Toda la paquetería visual, animaciones y diseño dark-mode UI.
 ├── 📄 index.html         # Documento principal; importa el CSS externo y los scripts.
 ├── 📄 package.json       # Definición de versión, scripts y las dependencias (Transformers.js, onnxruntime).
 └── 📄 vite.config.js     # [Opcional] Modificaciones al transpilado/empaquetado del server Vite.
```

## 🧠 Funcionamiento Técnico en Detalle

La aplicación inicializa una petición al navegador utilizando `navigator.gpu?.requestAdapter()` para capturar detalles del adaptador gráfico del cliente, preparándolo como contexto visual. Todo sucede durante el método de carga asíncrona principal.

Cuando el usuario redacta texto y procesa:
1. **Inferencia Asíncrona**: Transformers.js recoge el input string pasando por el motor *ONNX* ejecutado sobre `WASM`.
2. **Post-procesamiento del Audio**: Convierte la salida del modelo matemático (Tensores y `sampling_rate`) de punto flotante a un objeto `Float32Array`. 
3. **Reproducción API Audio**: Utiliza el método `createBufferSource`, inyecta un solo canal (Mono) utilizando el `AudioContext` disponible del navegador y canaliza el evento disparado hacia el altavoz.
4. **Render GUI**: Durante todas las iteraciones asíncronas de progreso de síntesis, un callback actualiza de forma manual el HTML a modo de *Status Tracker*, mientras un bucle `requestAnimationFrame` pinta barritas simulando actividad al renderizar los tensores.

## 📝 Problema Conocido y Workarounds

- **Datos Int64 en tensores WebGPU**: Hay que tener en cuenta que ciertas partes de los modelos convertidos a ONNX en Transformers manejan el tipo de dato **Int64**, que no tiene todavía soporte pleno estandarizado en los shaders de la especificación técnica general de **WebGPU**. El código incorpora preventivamente `device: "wasm"` forzado en la inicialización del modelo para evitar crasheos silenciosos del thread con WebGL/WebGPU local.

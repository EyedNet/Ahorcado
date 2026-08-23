// Rutas de audio locales relativas a la carpeta del juego
const sonidoFallo = new Audio("sonido/EvilLaugh.mp3");
const sonidoAcierto = new Audio("sonido/aplausosshort.mp3"); 

// Variables de estado del juego
let preguntaActual = null;
let errores = 0;
let aciertos = 0;
let rachaActual = 0;
let interactuable = true; 
const maxErrores = 6;
let preguntasDisponibles = [];

// Carga inicial: Recupera e imprime el récord histórico guardado en el navegador
window.onload = function() {
    const recordGuardado = localStorage.getItem("ahorcado_highscore") || 0;
    document.getElementById("recordMaximo").textContent = recordGuardado;
};

// Función activada por la pantalla de inicio obligatoria
function iniciarJuegoReal() {
    document.getElementById("pantallaInicio").style.display = "none";
    // Clonamos el banco original que viene de preguntas.js
    preguntasDisponibles = [...bancoPreguntas]; 
    reiniciarJuego();
}

// Inicializa o resetea el estado completo del juego
function reiniciarJuego() {
    errores = 0;
    aciertos = 0;
    rachaActual = 0;
    interactuable = true;
    
    document.getElementById("errores").textContent = errores;
    document.getElementById("aciertos").textContent = aciertos;
    document.getElementById("rachaContenedor").textContent = "";
    document.getElementById("modalGameOver").style.display = "none";
    
    limpiarClasesBotones();
    
    // Limpiar el lienzo del canvas por completo
    const canvas = document.getElementById("canvasAhorcado");
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    dibujarBase(); 
    siguientePregunta();
}

// Selecciona una pregunta de forma aleatoria SIN REPETIR hasta agotar el banco
function siguientePregunta() {
    if (preguntasDisponibles.length === 0) {
        preguntasDisponibles = [...bancoPreguntas]; 
    }
    
    const randomIndex = Math.floor(Math.random() * preguntasDisponibles.length);
    
    // CORRECCIÓN SINTAXIS: Añadido [0] para extraer el objeto puro correctamente
    const preguntaExtraida = preguntasDisponibles.splice(randomIndex, 1)[0];
    preguntaActual = preguntaExtraida; 
    
    document.getElementById("categoria").textContent = preguntaActual.category.toUpperCase();
    document.getElementById("pregunta").textContent = preguntaActual.question;
    
    interactuable = true; 
}

// Controla el flujo visual, valida la respuesta y gestiona rachas
function procesarIntento(respuestaUsuario) {
    if (!interactuable) return; 
    interactuable = false;

    const esCorrecto = (respuestaUsuario === preguntaActual.answer);
    const botonPulsado = respuestaUsuario === 'VERDADERO' ? document.getElementById("btnVerdadero") : document.getElementById("btnFalso");

    if (esCorrecto) {
        botonPulsado.classList.add("correcto");
        aciertos++;
        rachaActual++;
        document.getElementById("aciertos").textContent = aciertos;
        
        if (rachaActual >= 3) {
            document.getElementById("rachaContenedor").textContent = `¡RACHA DIABÓLICA: ${rachaActual} ACIERTOS! 🔥`;
        }

        sonidoAcierto.currentTime = 0;
        sonidoAcierto.play().catch(e => console.log("Error de audio:", e));
    } else {
        botonPulsado.classList.add("incorrecto");
        
        const tarjeta = document.getElementById("tarjetaJuego");
        tarjeta.classList.add("animar-sacudida");
        
        errores++;
        rachaActual = 0; 
        document.getElementById("errores").textContent = errores;
        document.getElementById("rachaContenedor").textContent = "❌ RACHA ROTA ❌";
        
        sonidoFallo.currentTime = 0;
        sonidoFallo.play().catch(e => console.log("Error de audio:", e));
        
        dibujarAhorcado(errores);
        
        setTimeout(() => tarjeta.classList.remove("animar-sacudida"), 300);
    }

    setTimeout(() => {
        limpiarClasesBotones();
        if (errores >= maxErrores) {
            finalizarJuego();
        } else {
            siguientePregunta();
        }
    }, 400);
}

function limpiarClasesBotones() {
    document.getElementById("btnVerdadero").classList.remove("correcto", "incorrecto");
    document.getElementById("btnFalso").classList.remove("correcto", "incorrecto");
}

function finalizarJuego() {
    const modal = document.getElementById("modalGameOver");
    const revelarTexto = document.getElementById("revelarRespuesta");
    const recordActual = parseInt(localStorage.getItem("ahorcado_highscore") || 0);
    let textoRecord = "";
    
    if (aciertos > recordActual) {
        localStorage.setItem("ahorcado_highscore", aciertos);
        document.getElementById("recordMaximo").textContent = aciertos;
        textoRecord = `<br><span style="color: #00ffff; animation: parpadeo 1s infinite;">¡NUEVO RÉCORD MÁXIMO LOGRADO!</span>`;
    }

    revelarTexto.innerHTML = `La respuesta correcta era: ${preguntaActual.answer}<br><br><span style="color: #33ff33;">Respondiste ${aciertos} preguntas correctamente.</span>${textoRecord}`;
    modal.style.display = "flex";
}

// --- SECCIÓN DE RENDERIZADO GRÁFICO (CANVAS) ---
function dibujarBase() {
    const ctx = document.getElementById("canvasAhorcado").getContext("2d");
    ctx.strokeStyle = "#ff3333";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(20, 210); ctx.lineTo(180, 210); 
    ctx.moveTo(50, 210); ctx.lineTo(50, 20);   
    ctx.moveTo(50, 20);  ctx.lineTo(130, 20);  
    ctx.moveTo(130, 20); ctx.lineTo(130, 50);  
    ctx.stroke();
}

function dibujarAhorcado(fase) {
    const ctx = document.getElementById("canvasAhorcado").getContext("2d");
    ctx.strokeStyle = "#fff"; 
    ctx.lineWidth = 3;
    ctx.beginPath();
    switch(fase) {
        case 1: ctx.arc(130, 70, 20, 0, Math.PI * 2); break;
        case 2: ctx.moveTo(130, 90); ctx.lineTo(130, 150); break;
        case 3: ctx.moveTo(130, 110); ctx.lineTo(100, 130); break;
        case 4: ctx.moveTo(130, 110); ctx.lineTo(160, 130); break;
        case 5: ctx.moveTo(130, 150); ctx.lineTo(100, 190); break;
        case 6: ctx.moveTo(130, 150); ctx.lineTo(160, 190); break;
    }
    ctx.stroke();
}


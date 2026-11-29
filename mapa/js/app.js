
document.addEventListener("DOMContentLoaded", () => {

    // ELEMENTOS DEL VISOR
    const viewer = document.getElementById("viewer");
    const mapArea = document.getElementById("mapArea");
    const mapContent = document.getElementById("mapContent");
    const mapStatus = document.getElementById("mapStatus");

    // BOTONES
    const zoomInButton = document.getElementById("zoomIn");
    const zoomOutButton = document.getElementById("zoomOut");
    const resetButton = document.getElementById("reset");
    const fullscreenButton = document.getElementById("fullscreen");

    // CONFIGURACIÓN DEL ZOOM
    let scale = 1;
    const minScale = 0.5;
    const maxScale = 5;
    const zoomStep = 0.2;

    // POSICIÓN DEL MAPA
    let positionX = 0;
    let positionY = 0;

    // ARRASTRE
    let isDragging = false;
    let startX = 0;
    let startY = 0;

    // ACTUALIZAR VISUALIZACIÓN
    function updateMap() {
        mapContent.style.transform =
            `translate(${positionX}px, ${positionY}px) scale(${scale})`;

        mapStatus.textContent =
            `Vista general · ${Math.round(scale * 100)}%`;
    }

    // ACERCAR
    function zoomIn() {
        scale = Math.min(maxScale, scale + zoomStep);
        updateMap();
    }

    // ALEJAR
    function zoomOut() {
        scale = Math.max(minScale, scale - zoomStep);
        updateMap();
    }

    // RESTABLECER MAPA
    function resetMap() {
        scale = 1;
        positionX = 0;
        positionY = 0;
        updateMap();
    }

    // ZOOM CON LA RUEDA DEL MOUSE
    mapArea.addEventListener("wheel", (event) => {
        event.preventDefault();

        const rect = mapArea.getBoundingClientRect();

        const mouseX = event.clientX - rect.left - rect.width / 2;
        const mouseY = event.clientY - rect.top - rect.height / 2;

        const previousScale = scale;

        if (event.deltaY < 0) {
            scale = Math.min(maxScale, scale + zoomStep);
        } else {
            scale = Math.max(minScale, scale - zoomStep);
        }

        // Mantener como referencia el punto bajo el cursor
        const factor = scale / previousScale;

        positionX = mouseX - (mouseX - positionX) * factor;
        positionY = mouseY - (mouseY - positionY) * factor;

        updateMap();

    }, { passive: false });

    // COMENZAR ARRASTRE
    mapArea.addEventListener("pointerdown", (event) => {

        if (event.button !== 0) return;

        isDragging = true;

        startX = event.clientX - positionX;
        startY = event.clientY - positionY;

        mapArea.classList.add("dragging");
        mapArea.setPointerCapture(event.pointerId);
    });

    // MOVER MAPA
    mapArea.addEventListener("pointermove", (event) => {

        if (!isDragging) return;

        positionX = event.clientX - startX;
        positionY = event.clientY - startY;

        updateMap();
    });

    // FINALIZAR ARRASTRE
    function stopDragging() {
        isDragging = false;
        mapArea.classList.remove("dragging");
    }

    mapArea.addEventListener("pointerup", stopDragging);
    mapArea.addEventListener("pointercancel", stopDragging);
    mapArea.addEventListener("lostpointercapture", stopDragging);

    // PANTALLA COMPLETA
    async function toggleFullscreen() {

        try {
            if (!document.fullscreenElement) {
                await viewer.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch (error) {
            console.error("No se pudo cambiar a pantalla completa:", error);
        }
    }

    // ACTUALIZAR TEXTO DEL BOTÓN
    document.addEventListener("fullscreenchange", () => {
        fullscreenButton.textContent =
            document.fullscreenElement ? "⛶" : "⛶";

        fullscreenButton.title =
            document.fullscreenElement
                ? "Salir de pantalla completa"
                : "Pantalla completa";
    });

    // CONECTAR BOTONES
    zoomInButton.addEventListener("click", zoomIn);
    zoomOutButton.addEventListener("click", zoomOut);
    resetButton.addEventListener("click", resetMap);
    fullscreenButton.addEventListener("click", toggleFullscreen);

    // ESTADO INICIAL
    updateMap();

});

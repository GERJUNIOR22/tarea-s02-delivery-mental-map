// Paso 1: Inicialización del diagrama
// Se asegura de que el script se ejecute después de que el documento HTML esté completamente cargado.
document.addEventListener("DOMContentLoaded", () => {
    const $ = go.GraphObject.make;
    let diagram = $(go.Diagram, "diagram-container", {
        // Utiliza un TreeLayout para una estructura de mapa mental clara.
        layout: $(go.TreeLayout, {
            angle: 90,
            nodeSpacing: 50,
            layerSpacing: 80
        }),
        "undoManager.isEnabled": true // Habilitar la funcionalidad de deshacer/rehacer.
    });

    // Paso 2: Definición de la plantilla de los nodos
    // Un "Node" representa un concepto o paso en el mapa mental.
    diagram.nodeTemplate =
        $(go.Node, "Auto",
            {
                toolTip: $(go.Adornment, "Auto",
                    $(go.Shape, { fill: "#2D2D2D" }),
                    $(go.TextBlock, { margin: 5, stroke: "white" },
                        new go.Binding("text", "tooltip")))
            },
            $(go.Shape, "RoundedRectangle", {
                strokeWidth: 2,
                stroke: null,
                portId: "" // Permite enlaces a/desde el nodo.
            }, new go.Binding("fill", "color")),
            $(go.TextBlock, {
                margin: 10,
                stroke: "#ffffff",
                font: "16px sans-serif",
                wrap: go.TextBlock.WrapFit,
                textAlign: "center"
            }, new go.Binding("text", "text"))
        );

    // Paso 3: Definición de la plantilla de los enlaces
    // Un "Link" conecta los nodos para mostrar la relación.
    diagram.linkTemplate =
        $(go.Link, {
            routing: go.Link.Orthogonal,
            corner: 10
        },
            $(go.Shape, { strokeWidth: 2, stroke: "#777" }),
            $(go.Shape, { toArrow: "Standard", fill: "#777", stroke: null })
        );

    // Paso 4: Creación de los datos para ambos modelos
    // Aquí se definen los nodos y enlaces que representan los dos modelos.

    const userMentalModel = {
        nodes: [
            { key: "abrir", text: "Abrir la App", color: "#4CAF50", tooltip: "El usuario solo piensa en 'abrir y entrar' sin importar la autenticación." },
            { key: "buscar", text: "Buscar Restaurante", color: "#4CAF50", tooltip: "Busca dónde pedir sin saber que hay geolocalización de por medio." },
            { key: "elegir", text: "Elegir mi Comida", color: "#4CAF50", tooltip: "Selecciona los platos deseados del menú, sin ver la complejidad del carrito." },
            { key: "pagar", text: "Pagar el Pedido", color: "#4CAF50", tooltip: "Percibe el pago como un único paso simple: tocar 'confirmar'." },
            { key: "esperar", text: "Esperar que Llegue", color: "#4CAF50", tooltip: "El usuario solo espera, sin ver nada de la logística de reparto." }
        ],
        links: [
            { from: "abrir", to: "buscar" },
            { from: "buscar", to: "elegir" },
            { from: "elegir", to: "pagar" },
            { from: "pagar", to: "esperar" }
        ]
    };


    const systemConceptualModel = {
        nodes: [
            { key: "auth", text: "Autenticación de Usuario", color: "#F44336", tooltip: "El sistema verifica email/contraseña o token OAuth (Google, Facebook)." },
            { key: "geo", text: "Geolocalización", color: "#F44336", tooltip: "Se usa la API de Maps para detectar la ubicación y filtrar restaurantes cercanos." },
            { key: "carga_menu", text: "Consulta BD de Menús", color: "#F44336", tooltip: "Se solicita al servidor el menú actualizado con precios, imágenes y disponibilidad." },
            { key: "carrito", text: "Gestión del Carrito", color: "#F44336", tooltip: "El sistema calcula precios, descuentos, costo de envío y tiempo estimado." },
            { key: "pasarela_pago", text: "Integración Pasarela de Pago", color: "#F44336", tooltip: "Se conecta con Yape o Stripe para procesar el cobro de forma segura y encriptada." },
            { key: "envio_cocina", text: "Envío de Orden al Restaurante", color: "#F44336", tooltip: "La orden confirmada se imprime o muestra en la pantalla de cocina." },
            { key: "asignar", text: "Asignación de Repartidor", color: "#F44336", tooltip: "El algoritmo asigna al repartidor más cercano disponible en tiempo real." },
            { key: "tracking", text: "Seguimiento GPS en Tiempo Real", color: "#F44336", tooltip: "WebSockets actualizan la posición del repartidor en el mapa cada pocos segundos." },
            { key: "notificacion", text: "Notificaciones Push", color: "#F44336", tooltip: "El usuario recibe alertas: pedido aceptado, en preparación, en camino, entregado." },
            { key: "entrega", text: "Confirmación de Entrega", color: "#F44336", tooltip: "El repartidor confirma la entrega; el sistema cierra la orden y solicita calificación." }
        ],
        links: [
            { from: "auth", to: "geo" },
            { from: "geo", to: "carga_menu" },
            { from: "carga_menu", to: "carrito" },
            { from: "carrito", to: "pasarela_pago" },
            { from: "pasarela_pago", to: "envio_cocina" },
            { from: "envio_cocina", to: "asignar" },
            { from: "asignar", to: "tracking" },
            { from: "tracking", to: "notificacion" },
            { from: "notificacion", to: "entrega" }
        ]
    };

    // Paso 5: Función para alternar entre los modelos
    let isUserView = true;
    const toggleButton = document.getElementById("toggleButton");
    const diagramDiv = document.getElementById("diagram-container");

    const updateDiagram = () => {
        diagram.model = new go.GraphLinksModel(
            isUserView ? userMentalModel.nodes : systemConceptualModel.nodes,
            isUserView ? userMentalModel.links : systemConceptualModel.links
        );
        // Centrar el diagrama al cambiar el modelo.
        diagram.centerRect(diagram.documentBounds);
    };

    // Paso 6: Establecer el modelo inicial
    // El diagrama comienza mostrando el modelo mental del usuario.
    updateDiagram();

    // Paso 7: Agregar el evento de clic al botón
    toggleButton.addEventListener('click', () => {
        isUserView = !isUserView;
        updateDiagram();
        toggleButton.textContent = isUserView ? "Ver Modelo Conceptual del Sistema" : "Ver Modelo Mental del Usuario";
    });
});

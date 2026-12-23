# Citas Agendadas · diseño Iguana

Diseño del panel de administración de https://cloudflare-worker.domenica-escobar-moyano.workers.dev/ con la identidad de
Iguana: **fondo blanco**, botones en grises neutros y el verde `#A8FF6C` solo en los iconos.

Las funciones son **las mismas del panel en vivo**: la lógica de `index.html` es la del original y no se tocó. Cambian el
aspecto, la navegación y los textos de ayuda. No hay secciones ni elementos extra.

## Verlo en tu computadora

Abre `index.html` con doble clic. No necesitas instalar nada ni tener servidor.

Funciona con **datos de ejemplo** (`demo-api.js`): no usa ninguna API y nada se guarda; al recargar todo vuelve al inicio.
Solo necesitas internet para cargar la fuente y el calendario.

¿Prefieres un solo archivo? `panel-iguana.html` trae todo embebido (estilos, scripts, imágenes). Se regenera con `node build-demo.mjs`.

Vistas especiales, agregando esto al final de la dirección del archivo:

| Dirección | Qué muestra |
| --- | --- |
| `index.html?demo=acceso` | Pantalla de entrar / registrar negocio |
| `index.html?demo=moderador` | Vista del super administrador (Moderador) |
| `index.html?demo=password` | Cambio de contraseña obligatorio |
| `index.html?demo=tour` | Onboarding de 6 pasos (Inicio, accesos rápidos, Calendario, Dinero, Ajustes) |

## Navegación

- **Encabezado**: sin logo ni nombre de pantalla; solo flecha **Volver** y Actualizar. En Inicio no hay encabezado: en celular el saludo trae Ajustes y Actualizar; en escritorio el saludo vive en el menú lateral.
- **Inicio**: 6 atajos en rejilla de 3 (Registrar gasto, Cobros, Calendario, Clientes, Días cerrados, Facturar), resumen del mes compacto, gráficos plegables (dona, evolución diaria con curvas y explicación, servicios) y Pagos pendientes ordenables (prioridad, más antiguos, más recientes, monto).
- **Listas compactas**: Ingresos, Gastos y Pagos pendientes muestran máximo 5 tarjetas con "Ver más"; al abrir una se ve toda la información. Ingresos se filtra con chips de estado y "Más filtros".
- **Clientes**: el detalle se abre como popup, con historial de 3 servicios y filtros de hasta 3 servicios.
- **Calendario**: tarjetas compactas (nombre, servicio y estado de pago grande), días separados en la vista Semana, y máximo 3 citas por día en Mes (2 en celular).
- **Barra inferior** (en escritorio, menú a la izquierda): Inicio · Calendario · Clientes · Dinero. En celular **Ajustes** se abre desde el saludo y ahí está **Cerrar sesión**; en escritorio ambos están abajo en el menú lateral.
- **Ajustes** es una lista de botones, cada uno con su página: Datos del negocio, Reservas, Horario de atención, Días cerrados, Servicios, Configuración de IA y Configuración con WhatsApp.
- Cada pantalla tiene su dirección (`#/ajustes`...) y el botón "atrás" del teléfono funciona.

## Las 10 heurísticas de usabilidad

| # | Heurística | Cómo se aplica a lo que ya existe |
| --- | --- | --- |
| 1 | Visibilidad del estado | Ítem activo en azul suave, título de la sección en el encabezado, "Cargando…", mensajes de guardado con icono |
| 2 | Lenguaje del usuario | Etiquetas con unidades, "Zona horaria" en lugar de "IANA", estados en español, iconos reconocibles |
| 3 | Control y libertad | Cerrar y Cancelar siempre visibles; Esc y clic fuera cierran; el tour se puede omitir |
| 4 | Consistencia | Un solo sistema de botones, campos, chips e iconos; lima = acción principal, rojo = destructivo |
| 5 | Prevención de errores | Límites en los campos, confirmaciones, asterisco en lo obligatorio, campos inválidos en rojo antes de enviar |
| 6 | Reconocimiento | Etiquetas siempre visibles, icono + texto en el menú, filtros a la vista, vista previa del estilo del asistente |
| 7 | Flexibilidad y eficiencia | Menú fijo, vistas Mes/Semana/Día, foco visible, objetivos táctiles de 44 px, tablas que se vuelven fichas en el celular |
| 8 | Diseño minimalista | Fondo blanco, un solo marco por bloque (sin cajas dentro de cajas), una acción principal por pantalla |
| 9 | Recuperarse de errores | Mensajes en rojo con icono que dicen qué pasó y qué hacer |
| 10 | Ayuda y documentación | Textos de ayuda bajo los campos delicados, tooltips en los botones, tour de primeros pasos |

## Identidad de iguana.ec y reparto del color

Tomado del sitio, con medida: títulos en Anton, la iguana (`images/iguana-roca.webp`, de https://iguana.ec) en el acceso,
la bienvenida y Tutoriales, y el azul y el lima de la web. Reglas (bloque `v11` al final de `styles.css`):

- **Gris** para textos y estructura (sin negro).
- **Azul** acompaña (el principal es el lima): lo seleccionado, las lupas, los iconos de sección, el widget y los gastos en los gráficos.
- **Lima** para la acción principal.
- **Iconos** de accesos y cifras todos iguales: fondo gris carbón y trazo lima.

## Archivos

| Archivo | Qué contiene |
| --- | --- |
| `index.html` | Estructura y lógica del panel (la del original, sin cambios de lógica) |
| `styles.css` | Estilos, construidos sobre el design system |
| `design-system/` | Iguana Design System: tokens, iconos y documentación (ver su README) |
| `demo-api.js` | Datos de ejemplo que reemplazan a la API (solo para diseño) |
| `whatsapp-settings.js` | Lógica de "Configuración con WhatsApp" (la del original) |
| `panel-iguana.html` | El panel completo en un solo archivo (generado) |
| `images/` | Logo e íconos de Iguana (tomados de iguana.ec) |

## Más adelante: conectar la API real

Quita la línea `<script src="demo-api.js">` de `index.html`. El panel ya llama a los endpoints `/api/...` del Worker;
fuera de `*.workers.dev` apunta a `http://127.0.0.1:8787` o a lo que definas en `window.APPOINTMENTS_API_BASE_URL`.

## Inicio personalizable

**Mantén pulsado** un bloque debajo de los accesos y arrástralo; una mini-guía a la izquierda muestra dónde queda. En escritorio amplio los bloques van en dos columnas. El orden se guarda en el navegador (`Restablecer` vuelve al original).

## Widget de Inicio

Arriba de los accesos. **Mantén pulsado** (o clic derecho; con teclado, el botón "Cambiar widget") para elegir:
Siguiente cita (por defecto, con lo que falta cobrar y el botón Cobrar), Por cobrar, Agenda de hoy, Ganancia del mes o
Fotos. La elección se recuerda en el navegador (`iguanaWidget`). Usa las mismas citas y cifras que ya carga el panel.

## Escritorio

Menú lateral con el saludo, las secciones y abajo **Ajustes** y **Cerrar sesión**. En Inicio el widget va a la izquierda
y los accesos a la derecha; en Dinero la lista va a la izquierda y el registro, la búsqueda y los filtros a la derecha.

## Días cerrados y servicios

**Días cerrados** tiene un calendario: se toca el primer y el último día (o se usan **Desde** y **Hasta**) y se guardan
todos los días del rango; los ya cerrados se listan y se pueden volver a abrir. Las fechas se guardan como antes.
**Servicios** es una lista con un desplegable por servicio.

## Calendario

Mes y Semana muestran solo **cuántas citas** tiene cada día; al tocar un día se abre la vista Día con el detalle de cada cita.

## Onboarding y tutoriales

- **Primeros pasos**: 6 pasos con lo esencial; se puede omitir y repetir.
- **Ajustes → Tutoriales**: guía de primeros pasos y tutoriales paso a paso (registrar un gasto, cobros, calendario, clientes, personalizar el Inicio, IA y WhatsApp, días cerrados), cada uno con un botón para ir a esa pantalla.

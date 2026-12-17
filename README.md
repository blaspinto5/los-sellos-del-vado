# Los Sellos del Vado

Juego de estrategia medieval en tiempo real para un jugador. Dirige un ejército desde una vista cenital, disputa tres villas y lleva **dos sellos** a tu campamento antes que el rival.

**Versión 0.4.6** · Prototipo jugable · Interfaz en español · JavaScript, Canvas 2D y Web Audio

## Jugar

Descarga el repositorio con **Code → Download ZIP**, extrae la carpeta y abre [Jugar.html](Jugar.html) en Chrome o Edge. Puedes jugar sin conexión y sin instalar dependencias.

Para la primera partida, elige **Escaramuza** y conserva el ejército inicial. Antes de iniciar, selecciona una compañía y haz clic derecho en El Molino. Envía un segundo grupo al puente. Cuando capturas una villa, el portador vuelve al campamento automáticamente. Una orden nueva reemplaza esa ruta.

## Qué ocurre en el campo de batalla

- Cuatro casas, diez clases de tropa y 14 compañías por bando en el despliegue inicial.
- Los arqueros y ballesteros alternan entre tiro y espada. Una vez lanzados, los proyectiles siguen su trayectoria y pueden alcanzar aliados.
- La caballería busca espacio lateral para golpear. Los árboles, las casas, las murallas y las orillas condicionan el movimiento.
- Las compañías se retiran cuando queda un 15 % o menos de sus efectivos. Pueden recibir disparos durante la retirada.
- La música cambia con el número de combatientes activos visibles.

## Controles

| Entrada | Acción |
|---|---|
| Clic izquierdo o arrastre | Seleccionar una o varias compañías |
| Clic derecho | Atacar a un rival visible o marchar a un punto |
| Arrastre derecho | Definir la orientación final |
| Mayús + clic derecho | Encolar destinos de marcha |
| Espacio / V | Pausar para dar órdenes / cambiar la velocidad |
| WASD / rueda / F | Mover la cámara / acercar / centrar la selección |
| M | Alternar Mixto, Espadas y Distancia para tiradores |
| Q + clic izquierdo / T | Mantener fuego sobre una zona / suspender o reactivar el tiro |
| B / Tab | Ver colisiones y pasos / alternar la vista táctica |

Consulta el [manual](LEEME.md) y las [notas de la versión](CAMBIOS.md). Los guardados son locales y dependen del navegador, de la versión y de la ubicación del HTML. No hay guardado automático.

## Desarrollo

Usa Node.js 22 o posterior desde la raíz. Edita los archivos de `src/` y reconstruye el HTML antes de confirmar los cambios. El ensamblado sobrescribe `Jugar.html`.

```sh
node build.cjs
node tests/arms.cjs
node tests/riders.cjs check
node tests/shore.cjs
```

Para probar la interfaz y el audio instala Playwright como dependencia local de desarrollo. Estas pruebas usan Chrome instalado en el equipo.

```sh
npm install --no-save --package-lock=false playwright@1.62.1
node tests/browser.cjs
node tests/audio.cjs
```

| Archivo | Responsabilidad |
|---|---|
| `src/sim.js` | Simulación, rutas, colisiones, combate y objetivos |
| `src/land.js` y `src/render.js` | Terreno, tropas, cámara e indicadores |
| `src/play.js` | Controles, interfaz, laboratorio, audio y guardado |
| `src/layout.html` | Plantilla de la interfaz |
| `build.cjs` | Ensambla un HTML autónomo |
| `tests/` | Escenarios de simulación y pruebas de navegador |
| `src/Vado.cs` | Código del lanzador opcional de Windows |

## Estado del prototipo

Hay un mapa, partidas contra la computadora y un laboratorio de combate con semilla configurable. Queda por medir la congestión en pasos estrechos y ampliar las pruebas de equilibrio. El juego todavía no incluye campaña persistente ni multijugador.

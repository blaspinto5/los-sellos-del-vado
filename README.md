# Los Sellos del Vado

## Primera escaramuza · El Molino y el puente

Después de extraer el ZIP, abre [Jugar.html](Jugar.html) en Chrome o Edge. Elige **Escaramuza** y conserva el despliegue inicial.

1. Antes de iniciar, selecciona una compañía y haz clic derecho en El Molino. Envía otra al puente.
2. Al capturar la villa, deja que el portador vuelva solo. Observa qué ruta toma y si alcanza el campamento.
3. Repite la maniobra y da una orden al portador durante el regreso. La nueva orden reemplaza la ruta automática. Si el sello deja de avanzar, revisa primero la última orden.

Para informar un atasco, indica la compañía, el punto del mapa, la última orden y si el portador iba de regreso. Consulta el [manual](LEEME.md) para los controles y la [arquitectura](ARQUITECTURA.md) para las reglas de la simulación. El [diseño de convoyes](CONVOY-Y-ALDEA.md) documenta un escenario aparte.

[Impacto · Batalla, derribos y memoria de testigos](IMPACTO.md) · El laboratorio externo simula soldados individuales. Aquí se documentan las reglas de captura y la integración futura con compañías.

[Azahar · Combate, aldeas y convoyes](AZAHAR.md) · Ejercicio de custodia de doce troncos, relevos y recuperación tras una caída. El escenario conectado es una propuesta separada de la partida 0.4.8.

[Aldeas, rutas y suministros](ALDEAS-Y-PROYECCIONES.md) · Escenario experimental, balance de carga, criterios de aceptación y estimaciones de trabajo para la siguiente iteración.

Juego de estrategia medieval en tiempo real para un jugador. Dirige un ejército desde una vista cenital, disputa tres villas y lleva **dos sellos** a tu campamento antes que el rival.

**Versión 0.4.8** · Prototipo jugable · Interfaz en español · JavaScript, Canvas 2D y Web Audio

[Manual](LEEME.md) · [Arquitectura y tecnologías](ARQUITECTURA.md) · [Historial](CAMBIOS.md)

**1.368 figuras en el despliegue estándar.** Cada bando tiene 14 compañías y cada compañía incorpora un capitán de su propia clase. Los bloques de infantería reúnen 60 efectivos, la caballería 24 y los carros con escolta 12. Selecciona arqueros y pulsa **G** para localizar a su capitán.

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
| 1 / 2 / 3 | Línea, columna o bloque |
| G / N | Enfocar al capitán seleccionado / mostrar rutas individuales |
| B / Tab | Ver colisiones y pasos / alternar la vista táctica |

Consulta el [manual](LEEME.md) y las [notas de la versión](CAMBIOS.md). Los guardados son locales y dependen del navegador, de la versión y de la ubicación del HTML. No hay guardado automático.

## Arquitectura y tecnologías

El juego vive en un único HTML. La simulación calcula 20 pasos por segundo de juego y el navegador dibuja posiciones interpoladas. El mismo motor se ejecuta en pruebas sin interfaz.

| Área | Tecnologías utilizadas |
|---|---|
| Motor y navegación | JavaScript, matrices tipadas, A* y partición espacial |
| Interfaz y gráficos | HTML5, CSS, DOM, Canvas 2D y requestAnimationFrame |
| Música y efectos | Web Audio API con síntesis y mezcla adaptativa |
| Guardado y trazas | localStorage, JSON y Blob |
| Construcción y pruebas | Node.js, CommonJS, assert, Playwright y Chrome |
| Lanzador opcional de Windows | C# y .NET Framework |

La [guía de arquitectura](ARQUITECTURA.md) describe el recorrido de una orden, los datos de cada figura, el ciclo de combate, la construcción y las pruebas. Incluye una propuesta para migrar la presentación a 3D. El prototipo actual utiliza gráficos 2D.

## Desarrollo

Usa Node.js 22 o posterior desde la raíz. Edita los archivos de `src/` y reconstruye el HTML antes de confirmar los cambios. El ensamblado sobrescribe `Jugar.html`.

```sh
node build.cjs
node tests/commander.cjs
node tests/convoy60.cjs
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

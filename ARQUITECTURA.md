# Arquitectura de Los Sellos del Vado

[Inicio](README.md) · [Manual](LEEME.md) · [Cambios](CAMBIOS.md) · Versión 0.4.8

El juego se ejecuta en una pestaña. Una instancia de `Battle` mantiene el estado de la partida. La interfaz le entrega órdenes y consulta sus resultados para dibujar las tropas, actualizar el panel y mezclar el sonido. La simulación también se puede ejecutar desde Node.js sin crear una ventana.

## 1. Flujo de una partida

```mermaid
flowchart TD
  A["Ratón, teclado o IA"] --> B["Órdenes y objetivos"]
  B --> C["Battle.step · 50 ms"]
  C --> D["Escena, panel y audio"]
  C --> E["Guardado manual y trazas"]
```

El diagrama muestra el flujo lógico. Guardar requiere una acción del jugador y la traza completa pertenece al laboratorio. Todo el juego del navegador comparte el hilo principal. Una búsqueda costosa o demasiados contactos pueden retrasar el dibujo.

### Ejemplo de una orden de ataque

1. En [play.js](src/play.js), la cámara transforma el clic en coordenadas del mundo. `pickTroop` comprueba visibilidad, bandera y cuerpo orientado.
2. En [sim.js](src/sim.js), `attackUnit` fija el identificador del objetivo. `track` revisa la distancia, el modo de arma y la vigencia del objetivo. Una orden manual puede cambiar la marcha.
3. `move` avanza el centro de la compañía. `bodies` calcula los puestos y resuelve los desplazamientos de las figuras. El centro es una referencia para la orden.
4. Un tirador apto suelta su flecha en `volley`. La flecha conserva un destino fijo y `flight` prueba su recorrido. Si el rival se mueve, puede errar o alcanzar a otra figura. En contacto, `clash` resuelve la preparación, alcance, bloqueo y daño.
5. `wound` registra la baja. Si la compañía llega al umbral de retirada, puede soltar el sello. La escena y el audio reflejan el resultado en la siguiente actualización.

## 2. Componentes y tecnologías

| Componente | Tecnologías | Responsabilidad y dependencia |
|---|---|---|
| [Interfaz](src/layout.html) | HTML5, CSS y elementos del DOM | Distribuye el menú, lienzos, panel de órdenes, cartas, laboratorio y diálogos. Contiene el marcador de ensamblado. |
| [Motor de reglas](src/sim.js) | JavaScript, clases, matrices tipadas y CommonJS para pruebas | Define facciones, unidades, mundo, IA, colisiones, armas, moral y victoria. Exporta `Battle` y funciones puras de consulta en Node.js. |
| [Mapa](src/land.js) | Canvas 2D, trazados y texturas procedimentales | Pinta el fondo en un lienzo auxiliar y dibuja río y parapetos. Usa coordenadas y geometría de la simulación. |
| [Controles y sesión](src/play.js) | DOM, Pointer Events, teclado, rueda, JSON, Web Storage y Blob | Selección, conversión de coordenadas, cámara, órdenes, guardado, laboratorio y exportación de trazas. |
| [Sonido](src/play.js) | Web Audio API | Sintetiza música y efectos. Separa buses de mezcla, filtra ruido y usa retardo, paneo y compresión. |
| [Escena](src/render.js) | Canvas 2D, Map, requestAnimationFrame | Ejecuta el bucle, interpola posiciones y dibuja niebla, cuerpos, proyectiles, insignias y minimapa. Reutiliza uniformes en caché. |
| [Construcción](build.cjs) | Node.js, CommonJS, node:fs | Lee las fuentes, comprueba la sintaxis del bloque concatenado e inserta el código en la plantilla. |
| [Pruebas](tests/) | Node.js, assert, child_process, Playwright y Chrome | Comprueba reglas, ejecuta escenarios en procesos independientes y automatiza la interfaz real. |
| [Lanzador opcional](src/Vado.cs) | C#, .NET Framework, Windows Forms y Process.Start | Busca Chrome o Edge y abre el HTML contiguo en modo aplicación. Se distribuye el código fuente. |

La ruta de ejecución del juego no requiere servidor, npm, base de datos externa ni un motor gráfico instalado. Playwright es una dependencia de desarrollo. El lanzador x64 delega la ejecución al navegador.

## 3. Estado y reglas que deben mantenerse

| Entidad | Campos principales | Invariante |
|---|---|---|
| Partida | `tick`, `t`, `seed`, `units`, `v`, `score`, `shots`, `over` | La semilla gobierna las decisiones aleatorias del combate. Los identificadores de compañía indexan `units`. |
| Compañía | `id`, `s`, `k`, `count`, `total`, `squad`, `officer`, `orderIds` | `count` debe coincidir con las figuras vivas. Cambiar de formación modifica los puestos, preservando la identidad. |
| Figura | `uid`, `j`, `life`, `maxLife`, `captain`, `x/y`, `px/py`, `heading`, `nav` | El capitán pertenece a la dotación. `squad[officer]` apunta al mismo puesto de identidad aunque cambie su fila. Un carro sin escoltas es la excepción. |
| Proyectil | `owner`, `from`, `x0/y0`, `tx/ty`, `age`, `duration`, `arc` | La trayectoria queda fijada al disparar. Cada tirador vivo aporta un proyectil por descarga. |
| Villa y sello | `owner`, `token`, `carrier`, `drop`, `cap` | El estado de un sello pasa de disponible a transportado, caído o entregado. Dos entregas ganan la partida. |

La compañía estándar de infantería tiene 60 efectivos. En bloque forma 10 × 6, en línea 15 × 4 y en columna 5 × 12 en terreno abierto. La caballería reúne 24 figuras y el carro con escolta suma 12. La retirada se calcula con `floor(total × 0.15)`. Para 60 efectivos son 9 supervivientes. La moral y el número de supervivientes se registran por separado.

## 4. Tiempo, IA y física

`frame(ms)` acumula tiempo según la velocidad elegida y llama a `Battle.step()` en incrementos de 0,05 segundos. Son 20 pasos por segundo simulado. El navegador decide la frecuencia de presentación. El motor interpola la posición anterior y la actual para suavizar el movimiento.

En cada paso se revisan los cambios del río. Cada cinco pasos se ejecuta la IA de batalla, práctica o laboratorio. Luego se actualizan objetivos individuales, marcha, cuerpos, disparos y combate, en ese orden. La práctica mide bajas y el escenario normal comprueba los sellos y el desempate. Cambiar este orden puede alterar quién alcanza a disparar antes de recibir un golpe.

| Escala | Implementación | Qué revisar si falla |
|---|---|---|
| Ruta de compañía | `route`, `trail`, `ground`, `clearLine` y búsqueda A* | Margen disponible para el tipo de tropa, punto de llegada y estado del paso. |
| Figura | `rankWidth`, `slots`, `navFrame`, `navigate`, `recoverRoute` | Puesto bloqueado, estimación del cruce de aliados y ruta temporal. La figura evalúa hasta nueve direcciones. El presupuesto compartido es de cinco búsquedas de recuperación por paso. |
| Contacto | `separateRanks`, `bound`, `riverside` | Cuadrícula de celdas de 16 unidades, vecinos, ejes orientados, radios y proyección contra terreno. |
| Combate | `rideDuel`, `clash`, `ranged`, `volley`, `flight` | Fases de ataque, escudo, recarga, alcance y trayectoria. |

Para reproducir un atasco, selecciona la compañía, pulsa **N** para las rutas y **B** para el relieve. Registra semilla, paso, orden, identificador de compañía y figura. Distingue el tiempo que tarda el centro en llegar del tiempo que queda rezagado un soldado.

## 5. Persistencia y diagnóstico

El guardado manual serializa `battle`, `roster`, `cam` y `version` en la clave `vado.save.48` de localStorage. La carga comprueba la versión y restaura el estado en una instancia de batalla. Los índices espaciales temporales se reconstruyen. Cambiar la ruta del archivo o el perfil de navegador puede hacer que el guardado deje de estar disponible. Las versiones antiguas conservan su propia clave.

El laboratorio exporta JSON con configuración, órdenes, eventos y muestras por segundo. Para investigar una regresión conserva el archivo junto con la revisión de código. La traza no sustituye una partida guardada.

## 6. Desarrollo y validación

Ejecuta desde la raíz con Node.js 22 o posterior. El ensamblado sigue el orden `sim → land → play → render`. Los scripts comparten el ámbito global del HTML. Evita nombres duplicados y edita siempre las fuentes. La comprobación de sintaxis no detecta todas las colisiones de nombres ni los fallos de interacción.

```sh
node build.cjs
node tests/commander.cjs
node tests/convoy60.cjs
node tests/physics.cjs
node tests/arms.cjs
git diff --exit-code -- Jugar.html
```

La última orden sirve en una copia limpia para detectar divergencia entre el HTML confirmado y las fuentes. Durante el desarrollo revisa y confirma ambos juntos.

Para las pruebas de interfaz se usaron Chrome instalado, Node.js 24.22.1 y Playwright 1.62.1.

```sh
npm install --no-save --package-lock=false playwright@1.62.1
node tests/leaderUI.cjs
node tests/ordersUI.cjs
node tests/doctrine.cjs
node tests/browser.cjs
node tests/legionPerf.cjs
```

- **Cambios de tamaño o rango.** Comprueba la composición, las bajas, los relevos y las descargas con `commander`, `contact` y `morale`.
- **Cambios de terreno.** Ejecuta `convoy60`, `shore`, `crossings` y `navigation`. Este último simula seis partidas y puede tardar. Su opción histórica `--old` requiere una copia hermana de 0.4.6.
- **Rendimiento.** `legionPerf` mide la lógica con pasos consecutivos en Chrome. `browser` toma una muestra de cuadros durante la presentación. Las cifras dependen del equipo y la fase del combate.

## 7. Evolución a 3D propuesta

El renderizador actual es cenital en Canvas 2D. El primer cambio útil sería separar el reloj de `render.js` y publicar una vista de lectura por figura con identidad, clase, rango, orientación, posiciones y fase de ataque. Así se podrían comparar dos presentaciones con la misma simulación.

Después convendría traducir las coordenadas del terreno a una superficie con altura, definir la selección con la nueva cámara y agrupar modelos repetidos por clase y nivel de detalle. Antes de cambiar las reglas de altura, repetir el convoy, los duelos y las descargas con la misma semilla y comparar bajas, impactos y entregas. La elección del motor 3D queda abierta.

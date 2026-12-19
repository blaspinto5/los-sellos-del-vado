# El convoy y la aldea · Diseño de escenario experimental

**Base de comparación 0.4.8 · 18 de diciembre de 2026.** Este documento propone una prueba futura. La versión jugable conserva su mapa, órdenes, reglas de combate, audio y objetivo de dos sellos. Mantener la partida independiente, sin depender del motor nativo ni de un servicio en línea.

## Dos escenarios separados

| Escenario | Comprobación |
|---|---|
| Batalla de referencia | Conservar las 1.368 figuras iniciales, 14 compañías por bando, capitanes, orientación, marcha, proyectiles, retirada y portador. Usar la misma semilla y secuencia de órdenes al comparar revisiones |
| Aldea y puente | En un mapa nuevo, probar población civil, leva, abastecimiento y retorno. Medir primero con 10, 50 y 200 agentes antes de escalar |

La aldea es una opción de diseño. Una escena voxel de referencia muestra un paso estrecho, casas en obra, cultivos, empalizada, torre y un camino al almacén. En una segunda vista se distinguen infantería, arqueros, estandartes, patrullas y mandos montados. El arte sirve para evaluar legibilidad y escala. No implica migrar el cliente Canvas 2D.

## Regla del escenario propuesto

Cada soldado movilizado conserva la identidad de un habitante. El registro mantiene oficio, hogar, carga, salud, puesto y compañía. Un habitante tiene una única responsabilidad activa. Una baja permanente libera la plaza sin crear un reemplazo ficticio. Heridos y ausentes siguen en el censo según su estado.

1. Registrar una orden de leva con ID único. Comprobar disponibilidad y equipo. Respetar un mínimo configurable de personal civil esencial.
2. Al terminar o suspender una tarea, transferir la carga a un depósito o a un relevo con recibo. Si no hay destino seguro, aplazar la incorporación. Conservar lo ya construido.
3. En el mismo paso, liberar el puesto civil, descontar el equipo una vez e incorporar al habitante a la compañía. Una orden repetida debe devolver el resultado anterior.
4. Calcular producción a partir de trabajo acreditado. Un carpintero en marcha no fabrica tablones a la vez. Comida, equipo y tiempo de transporte afectan al abastecimiento.
5. Al licenciar la unidad, devolver el equipo recuperable, revisar el oficio y reanudar o reasignar la tarea. El puesto puede estar ocupado. Conservar vínculos y recuerdos relevantes.

## Decisiones y tránsito

La compañía elige destino y ruta regional. Sus miembros resuelven separación local, acceso y formación. Para cruzar un puente estrecho, reservar el sentido, formar columna y despejar la salida. Alternar lotes para no bloquear transportistas. Un carro puede requerir un desvío donde cabe un soldado. Una orden de demolición voluntaria espera a que se evacúe el paso. Si un evento destruye el puente, invalidar el tramo, resolver la situación física y buscar un desvío sin teletransportar unidades ni entregar la carga a distancia.

Lejos del jugador, una formación puede simularse por tramos. Transferir una sola vez el mando, la lista de integrantes, suministros, bajas y encargos. Al volver a la simulación individual, reconstruir posiciones válidas. Cambiar el zoom o la cámara nunca determina una baja o una producción.

## Prueba de aceptación propuesta

| Paso | Acción | Resultado esperado |
|---|---|---|
| A1 | Inicializar 50 habitantes civiles, incluidos dos carpinteros, y una obra de seis troncos | 50 identidades únicas, materiales trazables |
| A2 | Movilizar ocho personas, incluido un carpintero con carga. Repetir la orden después del relevo | 42 civiles y 8 movilizados. Un único traspaso y una sola entrega de equipo |
| A3 | Trabajar por lotes con dos troncos acopiados, cuatro en tránsito y uno que entrega el jugador | Se instalan seis y se devuelve uno. La obra no avanza por un trabajador ausente |
| A4 | Guardar con la columna a medio cruzar. Solicitar demolición y recargar | Se conserva el turno y se aplaza la obra hasta la evacuación. Ninguna identidad duplicada |
| A5 | Registrar una baja y un herido entre los ocho. Licenciar a los seis sanos | 48 civiles, un herido y una baja registrada. El censo vivo suma 49 |
| A6 | Repetir con cámara lejana y cercana y comparar al mismo paso lógico | Igual censo, saldos, bajas, portador y tareas. Registrar diferencias incluso si el dibujo coincide |

## Comparación con el motor

[Contrato del mundo y NPC](https://github.com/blaspinto5/motor-multiplataforma/blob/main/02_VADO.md). Mantener la frecuencia de referencia del convoy de 20 Hz en la primera comparación con el reloj de 60 Hz. Medir CPU de decisiones, navegación y dibujo por separado, p95 y p99, esperas, rutas anuladas y bloqueos. No atribuir al motor nuevo el rendimiento de este juego. Mantener la lógica de leva y combate en el proyecto de juego.

Registrar revisión, plataforma, semilla, órdenes y resultados por escenario. Los casos A1–A6 quedan pendientes hasta que exista una simulación ejecutable del nuevo escenario.

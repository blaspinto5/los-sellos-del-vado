# Aldeas, rutas y suministros · especificación jugable

**Estado al 19 de diciembre de 2026.** Esta propuesta amplía [Convoy y aldea](CONVOY-Y-ALDEA.md). Mantiene la [arquitectura](ARQUITECTURA.md), los controles y la condición de victoria de la versión 0.4.8. La demostración WebGL está en el [laboratorio del motor](https://github.com/blaspinto5/motor-multiplataforma/blob/main/03_INTEGRACION.md). Esta revisión documental no modifica Jugar.html ni convierte la demo en una versión publicada del juego de estrategia.

## De la carta al convoy

Objetivo de la siguiente prueba: que cerrar un puente produzca consecuencias observables en un pueblo. El jugador debe poder descubrir el problema, elegir entre reparación y desvío, observar el consumo de recursos y verificar el resultado después de cargar.

| Experiencia | Disponible en la demo 3D | Extensión por implementar en el escenario estratégico |
|---|---|---|
| Recorrido | Cámara aérea, marcha en tercera persona, control táctil, minimapa y guía | Seleccionar la compañía de escolta y asignar un destino logístico. |
| Red | Plazas, aristas terrestres, cruces y conexiones a puertas | Capacidad, turnos, mantenimiento, cierre y desvíos por tipo de unidad. |
| Habitantes | Caminantes en trayectos y figuras en puestos | Oficios, reservas, memoria y prioridades de abastecimiento persistentes. |
| Entregas | Contador local por semilla y destino sucesivo | Manifiesto con origen, receptor, mercancía, identidad y recibo. |
| Obra | Editor de parcela independiente | Construir y reparar en el mismo mapa, respetando ocupantes y tránsito. |

El seguimiento guiado de la demo puede devolver al jugador al camino. En la simulación estratégica queda prohibido desplazar mercancía de esa forma. El inventario acompaña al portador o permanece en un depósito identificado.

## 1. Modelo del asentamiento

El generador debe construir la geografía, localizar agua y suelo útil, colocar plazas, trazar corredores y reservar accesos antes de aceptar edificios. La orientación de cada fachada deriva de su acceso. Una casa sin salida transitable se reubica o descarta. Auditar la red con los perfiles de peatón, montura, carro y formación en columna.

| Entidad | Datos mínimos | Regla |
|---|---|---|
| Pueblo | id, región, plaza, almacenes, población y reservas esenciales | Un habitante pertenece a un solo censo. |
| Edificio | id, plano, fase, integridad, accesos y puestos | El progreso visual no habilita producción antes de terminar. |
| Tramo | extremos, revisión, distancia, anchura, altura libre, pendiente, coste y estado | La reserva expira si cambia la revisión o vence su plazo. |
| Orden | id, emisor, destino, cantidad, plazo y prioridad | Repetir una orden confirmada devuelve su recibo. |
| Carga | id, cantidad, propietario, ubicación y estado | Exactamente un responsable hasta la entrega o pérdida registrada. |
| Agente | id, hogar, oficio, salud, tarea, memoria y compañía opcional | Al movilizarse conserva su identidad y deja el puesto civil. |

Variación propuesta de las aldeas: una ribera concentra almacén y carpintería junto al cruce. Un paso alto reserva un patio de giro y una torre. Una bahía habilita desembarco si existe conexión con el almacén. Una comunidad agrícola necesita acceso entre huerto y depósito. Calcular producción a partir del trabajo y de los recursos disponibles. Cambiar solo el color del tejado no modifica la función.

## 2. Secuencia de simulación

Usar el reloj lógico del escenario. En la comparación propuesta a 20 Hz, un paso dura 50 ms de tiempo simulado. Los 50 ms no son un permiso para bloquear la presentación. Aplicar en orden estable por tick, prioridad y actor.

1. Incorporar órdenes válidas y resultados de pasos anteriores. Rechazar duplicados o revisiones caducadas.
2. Resolver daño, cortes y evacuación. Marcar aristas y puestos afectados antes de asignar trabajo.
3. Actualizar existencias, compromisos y necesidades esenciales. El material reservado sigue dentro del inventario hasta la recogida.
4. Repartir tareas por capacidad y tiempo estimado. Reservar plaza de trabajo, recursos y próximo paso estrecho. Evitar retener una cadena de puentes.
5. Ejecutar movimiento y trabajo con presupuesto. Acreditar únicamente operaciones completadas. Registrar incidentes.
6. Emitir eventos para interfaz, sonido, memoria y trazas. Las vistas leen una instantánea final.

### Selección de tarea y memoria

Elegir primero objetivos urgentes por seguridad, comida y obligaciones. Filtrar candidatos por oficio, accesibilidad y capacidad. Entre tareas compatibles minimizar tiempo de viaje + espera prevista + duración + penalización por cambiar de tarea. Desempatar por id. Comparar contra la primera tarea libre bajo congestión. Una reserva vencida debe reencolar su cantidad pendiente.

Los hechos compartidos almacenan objeto, revisión, emisor y fecha. La memoria privada conserva un conjunto limitado de referencias y su grado de confianza. Una observación reciente de un puente reparado reemplaza un rumor antiguo. Las deudas y la custodia de una carga pertenecen al estado durable. Nunca desaparecen al expulsar un recuerdo de la caché.

## 3. Incidente de referencia

Comenzar con 12 troncos en A, almacén B vacío y una reparación que necesita seis. Dos porteadores retiran dos troncos cada uno. Una tercera persona entrega dos por la ruta alternativa. Registrar el siguiente balance antes de instalar.

| Momento | A | En tránsito | B | Instalados | Total |
|---|---:|---:|---:|---:|---:|
| Inicial | 12 | 0 | 0 | 0 | 12 |
| Dos retiradas | 8 | 4 | 0 | 0 | 12 |
| Entrega alternativa desde A | 6 | 4 | 2 | 0 | 12 |
| Relevo tras el cierre y recepción | 6 | 0 | 6 | 0 | 12 |
| Reparación terminada | 6 | 0 | 0 | 6 | 12 |

Si el puente se cierra antes del cruce, suspender nuevas entradas. Ante demolición voluntaria, esperar la salida de los ocupantes. Ante destrucción forzada, registrar la última posición válida, heridos y cargas recuperables. La ruta alternativa debe existir o la obra quedará bloqueada con una causa visible. La interfaz mostrará por separado stock disponible, reservado, transportado e instalado.

La pérdida real requiere un asiento de pérdida. Repetir una recepción tras un corte no descuenta ni acredita dos veces. Guardar estado del turno, revisiones, identificadores de órdenes, recibos y posición de la formación. Restaurar antes de aceptar nuevas órdenes. Probar el relevo civil y militar con los casos A1–A6 del documento de convoy.

## 4. Qué medir

El control de la semilla 997 del atlas incluye cinco plazas, 39 viviendas, tres puentes y cuatro entregas. El número de puentes puede ser inferior al de trayectos por reutilización de aristas. En 511373 se observaron seis plazas, 45 viviendas y cinco entregas. Ambas son referencias para la futura importación de rutas. El juego 2D conserva su propio mapa.

| Escenario propuesto | Carga | Criterio para avanzar |
|---|---|---|
| S0 Batalla | Referencia de 1 368 figuras y 14 compañías por bando | Igual secuencia de eventos de combate, portador y victoria al reproducir órdenes. |
| S1 Dos pueblos | 10 habitantes, un carro y dos accesos | Ninguna puerta inaccesible ni saldo negativo. |
| S2 Cierre | 50 habitantes con peatones y tropas en sentidos opuestos | Evacuación, replanificación y conservación de las 12 unidades tras recarga. |
| S3 Región | 100 y 200 habitantes, 5 o 6 plazas | Comparar agentes individuales y grupos por tramo. Cero duplicados y mismo censo al mismo tick. |
| S4 Red opcional | 1, 4, 8 y 16 clientes en una adaptación separada | Un recibo por operación, reconexión sin duplicados y rechazo de órdenes inválidas. |

Medir CPU de decisión, búsqueda de ruta, movimiento y dibujo por separado. Registrar mediana, p95, p99, memoria máxima, esperas por sentido, tareas completadas y órdenes anuladas. Repetir con cámara próxima, remota y pausa. Si reducir la frecuencia de dibujo altera las bajas o la producción, detener el escalado.

## 5. Proyección incremental para el juego

Estimación para un escenario aislado con el cliente actual. Una persona a 20 horas efectivas semanales. Son paquetes adicionales, excluyen la reescritura del motor y la adaptación de Roblox.

| Paquete | Horas de planificación | Evidencia para cerrar |
|---|---:|---|
| Contratos y escenario mínimo | 16–28 | Cargar el grafo y validar entradas. |
| Reservas, carga y recibos | 24–44 | Tabla de balance reproducible con reintentos. |
| Tránsito, daño y reparación | 32–60 | Prueba de cierre y recuperación con dos rutas. |
| Movilización y simulación agregada | 24–48 | A1–A6 y comparación de censos. |
| Interfaz, guardado y regresión | 24–40 | Diagnóstico visible, recarga y pruebas de batalla. |
| Total propuesto | 120–220 | 6–11 semanas a la dedicación indicada. |

Reestimar al terminar el primer paquete. Si el grafo no conserva accesibilidad entre formatos, resolver esa discrepancia antes de desarrollar el resto. La primera entrega puede funcionar con datos sintéticos y una partida separada. Activarla mediante una opción experimental y conservar los guardados existentes sin migración automática.

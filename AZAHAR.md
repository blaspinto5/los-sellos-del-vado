# Azahar y Los Sellos del Vado · Diseño de un escenario conectado

Revisión del 20 de diciembre de 2026. Este documento desarrolla el caso de [aldeas y suministros](ALDEAS-Y-PROYECCIONES.md) y [convoy](CONVOY-Y-ALDEA.md). La versión de estrategia 0.4.8 mantiene su ejecución, cámara, controles, unidades y victoria por dos sellos. El [laboratorio Azahar HD](https://github.com/blaspinto5/motor-multiplataforma/blob/main/04_AZAHAR_HD.md) permite explorar problemas de escala, acceso y contacto antes de llevarlos al juego de estrategia.

## 1. Qué debe poder entender el jugador

Un puente cerrado tiene que producir una cadena de consecuencias legible. El encargado del almacén conoce la cantidad que salió. El porteador sabe dónde quedó la carga. La cuadrilla ve cuánto material le falta. El jugador puede elegir entre esperar, desviar el convoy o enviar ayuda sin perder la pista de la mercancía.

El primer escenario propuesto usa una plaza, dos depósitos, un paso estrecho y una cuadrilla. El mapa táctico y la cámara a pie pueden representar los mismos hechos cuando exista un adaptador de estado. Hoy se ejecutan por separado. El prototipo web no carga partidas de estrategia.

| Acción en el laboratorio | Evidencia que aporta | Pendiente en estrategia |
|---|---|---|
| Subir del puente a la plaza | El desnivel puede afectar la llegada y la visibilidad | Coste por pendiente, tipo de carga y capacidad de la vía |
| Abrir una puerta o levantar la reja | El paso depende del estado de una barrera | Permisos, cola y revisión del enlace |
| Cerrar el puente en el plano | Se puede evaluar una ruta alternativa | Custodia y replanteo de entregas activas |
| Derribar a un caminante | La reacción local interrumpe su desplazamiento | Interrupción de tarea, rescate y relevo |
| Romper una caja | El objeto puede dejar de bloquear el paso | Contenido, daño, pérdida y salvamento verificables |
| Restaurar una superficie | Se pueden retirar diferencias locales | Historial por intervención y dependencias de otras obras |

## 2. Cómo reproducir el ejercicio a pie

Descargar [azahar.html](https://github.com/blaspinto5/motor-multiplataforma/blob/main/azahar.html) y abrirlo en un navegador con WebGL 2. Alternativamente, abrir el [sitio privado](https://vado-azahar-998.solidtortoise8.chatgpt.site) con la cuenta permitida. Usar la semilla inicial 998 y un origen sin modificaciones guardadas.

1. Desde la posición inicial, pulsar G o Agarrar. Observar el desplazamiento del compañero y el choque con la caja. Anotar por separado la caída, la destrucción y la reincorporación.
2. Volver con P o Patio. Pulsar K o Fuerte. Ante el aviso dorado, usar B o Desviar y después J o Hacha. Repetir con una defensa anticipada y registrar la diferencia.
3. Con R, caminar desde el puente y abrir la reja con E. Observar que una barrera local y la disponibilidad de la ruta del plano son estados distintos.
4. Abrir la vista aérea y el plano. Comparar la ruta antes y después del cierre. Comprobar si el grafo ofrece otro paso antes de prometer un desvío.
5. Volver a pie y comparar el acceso a una vivienda con la orientación de su fachada. La entrada al solar es un objetivo más útil que el centro del edificio.

El contador de golpes es una ayuda de práctica. No debe traducirse en bajas, experiencia ni recursos de la campaña. Las ventanas de ataque y el paso de 120 Hz pertenecen al laboratorio.

## 3. Contrato futuro entre presentación y simulación

La simulación estratégica conserva la autoridad sobre objetivos, formación, inventario, bajas, titularidad y órdenes. La presentación 3D decide pose, polvo, sonido, cámara y nivel de detalle. El adaptador convierte un hecho confirmado en un evento de campaña y entrega una sola versión de cada resultado.

| Dato | Identidad propuesta | Regla |
|---|---|---|
| Mundo | partida, versión del generador, semilla, revisión del mapa | La semilla aislada no identifica una campaña |
| Paso | id de arista y revisión | Una ruta planificada contra una revisión antigua se revalida al entrar |
| Poblador | id de actor, rol, tarea y estado | Evitar que exista simultáneamente como civil y soldado |
| Carga | id de lote, cantidad y custodio | El único custodio cambia al retirar, entregar o recuperar |
| Orden | id, actor, tick previsto, objetivo y revisión | Los reintentos devuelven el resultado registrado |
| Obra | id, fase, progreso, recibos y huella | Separar la entrega de la instalación |

Ejemplo propuesto de un hecho durable tras interrumpir una tarea. Este formato aún no forma parte del guardado 0.4.8.

```json
{
  "schema": 1,
  "eventId": "cam-7:184:porteador-2:1",
  "tick": 184,
  "kind": "CargaEnRecuperacion",
  "actorId": "porteador-2",
  "lotId": "A-02",
  "quantity": 2,
  "edgeId": "puente-sur",
  "edgeRevision": 5,
  "lastSafeNode": "ribera-sur",
  "cause": "caida"
}
```

Aplicar una vez por eventId y comprobar el custodio esperado. Una repetición idéntica conserva el resultado. El mismo identificador con contenido distinto debe generar una alerta. Los fragmentos dibujados pueden desaparecer antes o después del evento sin cambiar el saldo.

### Relojes y prioridad

Conservar como hipótesis el paso estratégico de 50 ms descrito en el documento de aldeas. A 120 Hz nominales se obtienen seis subpasos locales por intervalo estratégico. Un navegador puede perder tiempo al suspenderse. Para reproducir decisiones, asociar cada orden al tick lógico y registrar el orden de resolución sin usar el número de cuadros dibujados.

1. Aplicar cambios confirmados en accesos, daño e incapacitación.
2. Resolver ocupantes y custodia antes de conceder nuevas entradas.
3. Cancelar reservas caducadas y publicar rutas incompatibles.
4. Asignar relevos disponibles y procesar recibos únicos.
5. Avanzar trabajos, registrar el saldo final y publicar una instantánea de presentación.

Si una entrega y el cierre ocurren en el mismo intervalo, gana el estado confirmado del cruce. Una carga que ya llegó al nodo de recepción puede entregarse. Una que seguía en la entrada debe esperar o buscar alternativa. La animación de caminar carece de autoridad para resolver el empate.

## 4. Ejercicio contable reproducible

Partir de 12 troncos en A y una obra que consume 6 en B. Dos personas retiran 2 cada una. La primera llega al punto seguro. La segunda cae antes de cruzar. Una tercera traslada otros 2 por la ruta alternativa. Un relevo recupera el lote caído y completa el envío.

| Paso | A | En tránsito | Recuperable | B | Instalado | Perdido | Total |
|---|---:|---:|---:|---:|---:|---:|---:|
| Inicio | 12 | 0 | 0 | 0 | 0 | 0 | 12 |
| Dos retiros | 8 | 4 | 0 | 0 | 0 | 0 | 12 |
| Interrupción | 8 | 2 | 2 | 0 | 0 | 0 | 12 |
| Primera entrega | 8 | 0 | 2 | 2 | 0 | 0 | 12 |
| Envío alternativo recibido | 6 | 0 | 2 | 4 | 0 | 0 | 12 |
| Relevo retira el lote | 6 | 2 | 0 | 4 | 0 | 0 | 12 |
| Recepción completa | 6 | 0 | 0 | 6 | 0 | 0 | 12 |
| Instalación | 6 | 0 | 0 | 0 | 6 | 0 | 12 |

Una reserva forma parte de las existencias del almacén. Sumarla de nuevo rompería el balance. Si se destruyen dos unidades irrecuperables, transferirlas de su columna a Perdido y generar una necesidad adicional de dos. Al guardar en cada fila y recargar, la siguiente operación debe conducir al mismo saldo.

## 5. NPC, memoria y escalado

Cada actor necesita una tarea activa, un objetivo, una revisión de ruta, su último nodo seguro, un identificador de lote opcional, disponibilidad y un pequeño conjunto de recuerdos recientes. Los saldos, daños durables y recibos viven en registros compartidos. Así se puede olvidar un rumor sin perder propiedad de la carga.

| Distancia funcional | Simulación propuesta | Motivo para aumentar detalle |
|---|---|---|
| En contacto | Cuerpo, obstrucciones, reacción e interacción | Impacto, entrada a puerta o uso de puesto |
| Activo fuera de cámara | Segmento, tiempo estimado, reserva y eventos | Cambio de vía, vencimiento o llegada |
| Aldea distante | Lotes de trabajo, recursos y agenda de eventos | Presencia del jugador, conflicto o incidente |

Antes de reducir detalle, registrar el custodio y liberar solo reservas que puedan reconstruirse. Al volver, validar el tramo y la última revisión. Una carga bloqueada no aparece al otro lado por el hecho de que la cámara se acerque. El escalado debe conservar el saldo y los estados de los actores relevantes.

## 6. Criterios de aceptación y proyección

| Caso | Acción | Resultado que debe observar QA |
|---|---|---|
| A1 | Cerrar el paso con dos personas esperando | Cola detenida y explicación de la causa |
| A2 | Impacto sobre un porteador cargado | Un lote recuperable y una sola tarea de relevo |
| A3 | Repetir el evento tras recargar | Identidades y cantidades invariantes |
| A4 | Volver de vista aérea a pie | Mismo ocupante, lote y lado del puente |
| A5 | Reclutar a un porteador | Transferir custodia antes de admitirlo en la formación |
| A6 | Demoler el paso ocupado | Esperar evacuación o registrar el resultado de la destrucción forzada |
| A7 | Restaurar acceso y reconstruir | Invalidar rutas afectadas una sola vez por revisión |
| A8 | Ejecutar la batalla original | Conservar victoria, órdenes y controles de 0.4.8 |

Primera entrega propuesta. Reproducir el balance sin gráficos, con eventos duplicados y carga desde cada fila. Segunda entrega. Conectar un paso, un lote y una cuadrilla al [contrato de construcción](https://github.com/blaspinto5/vado-construccion/blob/main/AZAHAR.md). Tercera entrega. Probar 10, 50 y 200 agentes con la misma secuencia y registrar tiempo de simulación mediano y p95, memoria por actor, rutas recalculadas, tiempo de bloqueo y divergencias contables. Esas cantidades son objetivos de ensayo, no capacidad demostrada.

Para aceptar el enlace con el juego, exigir cero duplicaciones de lotes, cero actores simultáneamente en dos roles y la conservación de los resultados tras cargar. La regresión [verificar-azahar.cjs](https://github.com/blaspinto5/motor-multiplataforma/blob/main/verificar-azahar.cjs) cubre la interacción local. Esta tabla continúa siendo un plan de pruebas de integración.

# Cordillera · Batalla del Paso y memoria de aldea

[HTML autónomo](https://github.com/blaspinto5/motor-multiplataforma/blob/main/cordillera.html) · [Prueba automatizada](https://github.com/blaspinto5/motor-multiplataforma/blob/main/verificar-cordillera.cjs) · [Contabilidad de la obra](https://github.com/blaspinto5/vado-construccion/blob/main/OBRA-CORDILLERA.md)

## Alcance

Cordillera es un laboratorio WebGL 2 del motor. Esta página registra las reglas para contrastarlas con Los Sellos. La campaña de este repositorio continúa independiente. El HTML permite elegir aldea o batalla con la misma semilla. Cada modo crea una escena distinta. El resultado militar no modifica el inventario civil.

## Batalla del Paso

El jugador lucha con los escudos azules. Cada bando entra con tres filas de doce combatientes y añade una fila de doce al cumplirse 22 segundos de simulación. Se crean 96 soldados durante una partida que llega al refuerzo, además del jugador. Los derrotados dejan de combatir y su representación desaparece tras la caída. El contador de cada bando indica desplegados menos bajas.

| Orden | Decisión fuera del combate inmediato |
|---|---|
| 1 · Avanzar | Buscar al rival más próximo, acercarse al paso si está lejos |
| 2 · Seguirme | Reunirse en filas junto a la posición actual del jugador |
| 3 · Defender | Mantener posiciones escalonadas al sur del centro |

El botón de orden muestra la actual y recorre las tres. Las teclas numéricas se admiten en ambas vistas. A menos de 2,5 m de un rival, el combate cercano tiene prioridad. La formación es un conjunto de destinos locales, sin planificación de escuadras ni cadena de mando persistente.

### Resolución

Cada soldado elige al rival más cercano, aplica separación de vecinos y orienta su cuerpo. Los rojos incluyen al jugador entre los objetivos. La preparación ocupa medio segundo y el contacto se comprueba cuando restan menos de 0,19 s. El tiempo entre ataques oscila entre 1,38 y 1,90 s según el identificador. El objetivo debe seguir en alcance. Los golpes del jugador afectan a rojos. Las piedras y las proyecciones también respetan el bando.

Un soldado tiene cuatro puntos de salud. Un golpe normal resta uno y una proyección potente resta tres. Un impacto al jugador resta nueve de cien y activa una protección breve de 0,65 s. Una defensa frontal a tiempo abre un contraataque. La esquiva evita impactos durante su fase activa. El cálculo de contacto de la demo utiliza alcance y ángulo en el instante de impacto. Falta el barrido volumétrico del diseño nativo.

### Control territorial

La bandera central tiene un radio de seis metros. Cada azul dentro aporta +1 y cada rojo −1. El jugador aporta +4. Se limita la variación por segundo al intervalo de −4 a +4 y se integra en tiempo de simulación. Un empate conserva los puntos acumulados. Con +100 se conquista el paso y con −100 se pierde. Llegar a cero de vida o perder los 48 soldados aliados implica derrota. Derrotar a los 48 rivales implica victoria. A los 150 segundos decide el signo del marcador, con tregua si es cero.

La vista táctica mantiene la simulación. El diario la pausa. Un fotograma lento puede dilatar el tiempo real del encuentro. Los agentes buscan vecinos por pares, con coste cuadrático. Antes de ampliar el límite conviene medir el coste por paso e introducir una grilla espacial con desempate por identificador. Las fuerzas pueden atravesar parcialmente otros cuerpos, y los elementos decorativos del borde carecen de colisión.

## Memoria civil

En la aldea, Inés y Tomás tienen identidades 0 y 1. Los peatones usan el índice de vía más dos. Una orden a la cuadrilla, una recogida, una entrega o un golpe genera una noticia con secuencia, texto y paso. El actor afectado y las personas a menos de cuatro metros pueden conocerla. Esta aproximación por radio aún no consulta oclusión para los testigos.

Cada persona conserva seis entradas. Cada dos segundos simulados puede comunicar su noticia más reciente a una persona situada a menos de 2,4 m durante el primer minuto de vida de la noticia. Se evita reinsertar un ID mientras siga en la lista. El orden del recorrido puede permitir varios saltos en un mismo ciclo. La deduplicación caduca al expulsar el recuerdo. El diario muestra ocho acontecimientos globales y el diálogo E consulta el recuerdo individual más reciente.

Para comprobar la diferencia, da la orden junto al puente, habla a un trabajador y después a un peatón distante que no recibió la noticia. Si la entrega tiene prioridad, aléjate del punto de carga antes de hablar. No todos sabrán lo mismo.

### Límites de la memoria

Los índices de calles pueden cambiar de significado tras rediseñar la aldea. Antes de integrar la campaña necesitamos identidad independiente de la geometría, procedencia de cada testimonio, antigüedad, confianza y una bandeja de entrega por ciclo para impedir transmisión instantánea en cadena. La fase de prototipo no usa Utility AI, GOAP, emociones ni generaciones familiares. No hay servicios externos ni texto generado por un modelo.

## Validación

La regresión del motor comprueba ambos cambios de orden, el refuerzo, la existencia de bajas, un impacto dirigido, el cambio de vista y una resolución. También comprueba una noticia repetida en la aldea. No acredita equilibrio táctico. Para medirlo se necesitan partidas con varios jugadores de prueba y una comparación por estrategia, duración, bajas y tiempo en el radio. Para un futuro convoy de campaña se debe conservar cada lote una sola vez al convertir una compañía agregada en agentes físicos.

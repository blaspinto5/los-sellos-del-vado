# Los Sellos del Vado · 0.4.8 · Capitanes y compañías ampliadas

17 de diciembre de 2026 · Codex por encargo de Blas. Base local 0.4.7 conservada. Esta versión reemplaza el comandante montado independiente. Integración en el repositorio privado.

## Probar la versión

Abre Jugar.html en Chrome. Inicia una partida y selecciona Arqueros desde la cuarta carta. G acerca la cámara a su capitán sin separar a la figura ni sustituir las órdenes. Acerca más con la rueda. Observa la corona, el arco, la espada al cinto y la vida en el panel de moral. Vuelve a una vista general con la rueda. En Laboratorio coloca 60 lanceros contra 60 guardias. Las teclas 1, 2 y 3 cambian la formación. N muestra rutas individuales y B el terreno.

## Reglas de la compañía

| Dotación | Composición por compañía |
|---|---|
| Milicia, guardia, lanceros, arqueros, ballesteros e ingenieros | 59 soldados y un capitán a pie |
| Exploradores, jinetes de posta y caballería | 23 monturas de tropa y una de mando |
| Carro | Un vehículo, diez escoltas y un capitán |

Cada ejército estándar despliega 684 figuras en 14 compañías. El ejemplo de las legiones inspira la disposición de filas y columnas. Se mantienen las cuatro facciones y las armas medievales. En campo abierto el bloque de 60 tiene 10 de frente por 6 de fondo, la línea 15 por 4 y la columna 5 por 12. Se estrechan en los pasos y se reorganizan con las bajas. La retirada continúa al 15 %, es decir 9 supervivientes de 60.

Cada capitán comienza en la primera fila de la formación inicial estándar. Tiene 180 PV, un 30 % adicional de daño cuerpo a cuerpo, preparación de 3 pasos y recuperación base de 6 a 9. El resto tiene 100 PV, preparación de 5 a 7 y recuperación base de 10 a 17. Un paso son 50 ms. El capitán conserva el escudo solo en clases que lo usan, con 46 % de probabilidad de bloqueo frontal elegible. Conserva el arma de clase, la espada al cinto es un distintivo. Arqueros y ballesteros siguen sus modos de combate. No hay proyectiles adicionales ni bonificación de daño a distancia. La muerte del capitán no deshace las órdenes. El campamento puede sanar al mando vivo, pero no lo repone si cae. En el laboratorio un carro sin escolta no tiene capitán.

## Implementación y continuidad

- src/sim.js conserva un índice officer en la compañía y los campos captain y maxLife en la figura. El índice es estable aunque cambie su puesto. Salvar y cargar mantiene vida, rango y baja. La clave vado.save.48 es independiente de la anterior.
- src/render.js distingue el rango en la caché de uniformes, dibuja coraza, cimera, capa, vaina, carcaj, escudos, martillo y sombras. La selección sigue las dimensiones de la formación nominal. La insignia junto al capitán es informativa. Para impartir órdenes se selecciona la figura, la bandera o la carta.
- src/land.js añade hierba y piedras con una semilla visual independiente. src/play.js controla cámara, contador y estado. Se conserva Canvas 2D. Para un futuro motor 3D puede leerse uid, posición anterior y actual, heading, k de compañía, captain, arma activa y fase de movimiento desde la simulación. Falta desarrollar modelos, rigging, iluminación, altura real del terreno y renderizado 3D.

## Evidencia reproducible

Ejecutar node build.cjs y luego node tests/commander.cjs, node tests/convoy60.cjs y node tests/leaderUI.cjs. Las pruebas de navegador requieren Chrome y Playwright. Los registros locales se excluyen de Git.

- La prueba commander verifica 28 mandos en 1.368 figuras, las formaciones, una descarga de 60 y una de 59 tras la baja, persistencia y salida desde un muro por ambos lados. Se actualizaron pruebas previas que usaban 28 flechas fijas o daño letal inferior a los PV del nuevo capitán.
- En convoy60 las tres compañías de guardias conservaron posiciones válidas, terminaron sus rutas en 20,5, 20,75 y 25 segundos y el portador conservó el sello. Es un cruce controlado sin enemigos.
- Pasaron reglas, armas, física, combate, moral, regreso, identidad, laboratorio, contacto, convoy, cruces, objetivos, movimiento, jinetes y controles. Chrome verificó selección de capitanes, baja, carga, modos de tiro y laboratorio.
- legionPerf midió 45 s simulados en Chrome con dos bandos automáticos. De 900 pasos se omitieron los 60 iniciales para medir tiempos. Mediana de 6,9 ms, p95 de 13,8 ms, máximo de 31 ms. El máximo de integrantes de compañías en contacto fue 316. La prueba mide lógica sin renderizado y depende del equipo.
- Pendiente validar con jugadores el daño acumulado de las descargas, el balance de 24 jinetes frente a 60 infantes y el tráfico de varios ejércitos. Las reducciones porcentuales de atascos de 0.4.7 no se extrapolan a este tamaño.

## 0.4.7 · Navegación individual

Se incorporaron rutas de recuperación, predicción de cruces entre aliados, prioridades de paso y visualización con N. El comandante montado independiente de esa iteración quedó sustituido por los capitanes de compañía en 0.4.8.

---

# Los Sellos del Vado 0.4.6 · Armas, retirada, caballería y partitura

17 de diciembre de 2026 · Codex · Solicitud de Blas sobre 0.4.5. Prototipo de juego local, sin publicación comercial.

## Control rápido

Selecciona arqueros o ballesteros y pulsa M o el botón del modo. Con una selección mixta cambia la doctrina de los tiradores. Usa el botón derecho sobre una figura o bandera visible para fijar una compañía. Alto cancela la persecución. T regula el disparo automático. Q permite ordenar fuego continuo al suelo en los dos modos de tiro.

| Modo | Al fijar objetivo | Al entrar en contacto |
|---|---|---|
| Mixto, inicial | Dispara desde 20. Si el rival activo está más cerca, cierra con espada. Vuelve al tiro al recuperar distancia. | Defiende con espada. |
| Espadas | Avanza para combatir a corta distancia incluso con un enemigo lejano. | Mantiene el arma secundaria hasta cambiar de modo. |
| Distancia | Busca una posición de tiro si el objetivo está a menos de 36 y existe una salida transitable. | Se defiende con espada mientras está trabado. |

El mínimo se calcula entre centros. El alcance máximo sigue en 195 para arqueros y 151 para ballesteros. No se dispara marchando ni en contacto. El modo Mixto elimina el retroceso obligatorio al recibir una orden de ataque. Una unidad sin orden directa conserva el tiro automático y se defiende si entra en contacto. La espada tiene alcance de 8,4 y 8,8 respectivamente y aplica el 84 % y el 90 % del daño base calculado. Se evita alternar armas continuamente mediante una separación de salida de 27 en el cierre mixto.

## Retirada y disparos

En 0.4.5 la selección, la adquisición automática, el barrido de proyectiles y el daño excluían a quienes huían. Ahora se puede fijar una retirada visible desde Mixto y Distancia. El automático prioriza enemigos activos, luego retiradas. También las tropas propias en retirada pueden recibir impactos. La orden dirigida admite fuego amigo. El cálculo de adelanto usa la velocidad observada al soltar la cuerda. Ningún proyectil cambia el punto de destino en vuelo.

Se mantiene la retirada al 15 % y el reagrupamiento en campamento con supervivientes. Si cae el último, la compañía queda eliminada, pierde la visión y desaparece del mapa. No se ha añadido persecución a espada contra tropas que huyen. La puntuación por sellos no cambia.

## Caballería

La lista de contactos se borraba antes de calcular el movimiento de cada figura. Se conserva hasta completar ese cálculo y después se reconstruye a partir de las colisiones. Afecta a la reacción local de todas las clases. El alcance montado sube de 11 a 12,4 para cubrir la separación real entre monturas.

Los exploradores, jinetes de posta y caballería evalúan los dos costados del rival más cercano y consideran espacio, compañeros y obstáculos. Mantienen la elección un breve intervalo, giran, presionan, golpean y se abren tras atacar. En el puente reducen el desplazamiento lateral. La orientación cambia la cápsula física. Las patas y el arma se animan por separado del tronco. El movimiento conserva el ancla de compañía. No hay derribo por carga ni simulación completa de la marcha equina en esta versión.

## Música

Cuatro frases originales de ocho compases alternan armonía y motivos. Laúd, campanas y viento melódico dejan espacio a cuerdas graves, metales, redobles y coro sintetizado a medida que aumentan los combatientes visibles. La mezcla sigue teniendo controles independientes. La muestra WAV usa el mismo generador con una curva de intensidad programada. Es instrumental y dura 73,48 s con la cola de audio. Se puede regenerar con node tests/scorePreview.cjs.

## Pruebas locales y límites

- tests/arms.cjs y tests/focus.cjs validaron el cambio de arma, el regreso al tiro, la retirada, el último superviviente y el vuelo independiente. tests/moving.cjs ensayó 12 semillas por clase con cuatro guardias sanos en fuga durante 4,5 s. Se registraron 19 impactos de arco y 55 de ballesta sumados en sus respectivas series, sin bajas en ese intervalo. Poder herir no garantiza rematar una unidad.
- tests/riders.cjs check pasó 18 escenarios con 1, 6 y 18 monturas por lado en dos terrenos. Para la caballería de 18 por bando en campo abierto, el máximo consecutivo de pasos en contacto sin desplazamiento de ningún duelista por encima de 0,07 pasó de 272 a 0, con 119 golpes frente a 48. Es una medida de grupo, no una garantía para cada jinete. La medición previa está en baseline/0.4.5/riders-before.log y se tomó antes de cambiar la caballería, con las mejoras de tiro ya aplicadas.
- La prueba de separación del puente ahora cuenta solo compañías con supervivientes. Antes medía también la coordenada residual de una formación eliminada. Se mantuvo la exigencia superior a 12 y se observaron 13. Las pruebas de orillas registraron 1.450.752 muestras perimetrales y 549.883 observaciones en marcha sin posición inválida.
- Chrome pasó controles en tres resoluciones, persistencia de blanco en retirada, tecla M, botón y audio. Se comprobaron 32 compases en calma e intensidad alta con 485 y 1.664 eventos de síntesis respectivamente. El render estéreo de 44,1 kHz registró pico de 0,378 antes de normalizar.
- Seis escaramuzas automáticas terminaron 3 a 3. Hubo 204 muestras de marcha lenta frente a 166 en 0.4.5. El laboratorio reflejado registró 39 victorias oeste y 33 este. Falta separar esperas de congestión por minuto y probar con personas. No se acredita balance competitivo.
- Partidas nuevas con vado.save.46. Las anteriores conservan su propia edición. Para reconstruir usar node build.cjs. Las pruebas de interfaz requieren Chrome y Playwright.

## Extensiones propuestas

1. Guardia con radio de persecución ajustable y punto de regreso. Evita que una retirada arrastre a tus tiradores fuera de la línea. Medir distancia de persecución y tiempo fuera de cobertura.
2. Carga y contracarga. Medir velocidad de aproximación real, orientación de lanza, cansancio y espacio libre antes de conceder impacto o derribo. Evitar acumular daño de carga estando quieto.
3. Munición y carros de suministro opcionales, con contador y motivo explícito de pausa para no confundir falta de flechas con un error.
4. Motivos musicales por casa y transiciones al capturar sellos. Probar que avisos tácticos y golpes sigan siendo audibles.

El motor separa perfiles de armas (kits), modos (doctrines y setMode), visibilidad, cálculo de tiro, movimiento montado (rideDuel) y estructura de partitura (scoreFrame). Las extensiones anteriores quedan como propuestas.

## Referencias consultadas

- [Total War Academy, Armies](https://academy.totalwar.com/category/armies/) y [Thrones of Britannia](https://academy.totalwar.com/thrones-of-britannia/) para distinguir actitud de combate, conservación de posición, persecución y control de fuego.
- [Audiokinetic, Wwise Fundamentals](https://www.audiokinetic.com/files/?get=2015.1.9_5624%2FWwise_Fundamentals_en.pdf#page=21) para combinar variación de secuencias y capas musicales. El juego usa Web Audio y síntesis propia.

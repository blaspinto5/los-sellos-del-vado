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

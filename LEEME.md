# Los Sellos del Vado · 0.4.8

Juego original de estrategia cenital. Partida local para un jugador contra la computadora. Textos en español. No requiere conexión.

## Para jugar ahora

Abre **Jugar.html** con Chrome o Edge en un PC. Si recibiste un ZIP, extrae los archivos antes. Si compilaste el lanzador de Windows también puedes abrir **Vado.exe**, un lanzador x64 opcional que busca Chrome o Edge y abre la misma página en una ventana. Mantén ambos juntos. La simulación y los gráficos se ejecutan en el navegador.

## Qué probar en esta edición

Selecciona una compañía y pulsa **G** para ver a su capitán. El bloque de infantería forma diez por seis. Pulsa **N** para ver la navegación individual y usa la rueda para controlar el zoom. Consulta CAMBIOS.md para las reglas del mando y las pruebas.

Selecciona tiradores, pulsa M y haz clic derecho sobre un enemigo para entrar con espadas. En Laboratorio prueba 18 de caballería por lado y acerca la cámara con C. Abre ♫ Mezcla para ajustar la nueva partitura.

Selecciona una compañía y haz clic derecho sobre una figura o bandera enemiga. El círculo naranja y la línea discontinua muestran el objetivo. El fuego directo y el de zona pueden alcanzar aliados. Alto cancela el objetivo. T suspende el tiro. Los arqueros y ballesteros en Mixto o Distancia pueden apuntar a enemigos en retirada. Portadores y tropas en fuga no reciben órdenes de ataque propias. Consulta CAMBIOS.md.

En Laboratorio prueba 30 guardias por lado. La retirada ocurre con cuatro supervivientes. Observa el contador de vivos y la moral por separado. La rueda acerca los taludes del río y el relieve de los campamentos.

Pulsa **B** para superponer los límites del terreno. Usa la rueda para ver las huellas individuales. Consulta CAMBIOS.md para revisar las orillas, caminos, campamentos y pruebas de esta edición.

- En Práctica del puente, pulsa Espacio para pausar y V para cambiar la velocidad. Las flechas en vuelo son líneas negras. Selecciona los arqueros para ver cuántos dispararon en la última descarga.
- Abre ♫ Mezcla. El contador registra combatientes activos que puedes ver. Las capas musicales se suman de forma gradual. Música y efectos tienen reguladores independientes. Sonido silencia ambos.
- Selecciona una compañía para ver el motivo de los cambios de moral. En una selección múltiple el panel sigue a la primera compañía.
- Para un encuentro intenso, en Laboratorio elige 40 arqueros en cada lado y 72 de distancia inicial al centro. Inicia con Espacio. Sube a 1× y sigue el medidor de la mezcla.

## Prueba de 30 contra 30

Abre **Laboratorio de combate** y pulsa **Preparar encuentro**. Entra en pausa, con 30 guardias por bando y semilla 7031. Pulsa Espacio, espera seis segundos del reloj de juego y usa C para ver el frente. Al pausar, el punto del teclado avanza 50 ms. Pasa el cursor sobre una figura para ver su identidad, salud y estado.

- Configura las dos casas, clase, cantidad, energía, distancia inicial, duración, formación, densidad y semilla. Invertir lados intercambia las fichas iniciales. Reiniciar recupera la configuración inicial.
- Alterna **Cerrada**, **Normal** y **Dispersa** en la cabecera con una compañía seleccionada. Se conserva el control de línea, columna y bloque.
- Abre Capas de análisis para examinar contactos, puestos, orientación, rival, carriles y espera por retraso de la fila. Los carriles dibujados son referencias espaciales.
- Exportar JSON descarga configuración, órdenes, eventos y resúmenes. El archivo es un registro de diagnóstico. La carga de repeticiones se planificó para otra etapa.

**Para ver el combate de cerca**, entra en Práctica del puente. Comienza a media velocidad, con la guardia seleccionada y cámara cercana. Pulsa C para alternar entre la vista general del puente y el frente. Las chispas doradas marcan contacto y los arcos celestes indican bloqueo. La barra naranja anticipa una ruptura. Pulsa V para pasar a tiempo normal. Son 60 segundos de simulación. El informe final separa impactos en rivales, aliados, agua y suelo. Esta práctica no se guarda.

## Partida por los sellos

1. Elige tu casa y el rival. Para la primera partida conserva el ejército inicial y el modo de 5 minutos. Son tiempos máximos antes de una posible prórroga. Dos entregas terminan el duelo inmediatamente.
2. Pulsa **Desplegar ejército**. El tiempo empieza en pausa. Tu campamento está a la izquierda.
3. Selecciona compañías con un rectángulo. Haz clic derecho en El Molino. Repite con un segundo grupo sobre El Peaje. Conserva alguna compañía para responder a los cambios en el mapa.
4. Pulsa **Espacio** o **Iniciar**. Una compañía apta reclama el sello si nadie disputa el círculo durante 8 segundos, o 6 con milicia. El portador regresa automáticamente. Cada nueva orden sustituye su ruta de regreso. Usa **Volver** si lo desviaste.
5. Espera dos segundos dentro del campamento para entregar. Gana quien entregue dos de los tres sellos. El aro indica progreso y la corona señala al portador.

## Controles

| Entrada | Función |
|---|---|
| Clic izquierdo / arrastrar | Selección simple / múltiple |
| Mayús + clic izquierdo | Añadir o quitar |
| Clic derecho / arrastrar | Atacar al rival visible o marchar al suelo / fijar orientación final |
| Mayús + clic derecho | Encolar hasta diez destinos adicionales |
| Rueda, WASD, arrastrar con botón central | Acercar y desplazar el mapa |
| F / Tab / Esc | Centrar la selección / vista táctica / deseleccionar |
| Espacio / V | Pausa con órdenes / alternar 1×, 2×, 4×, 0,5× y 0,25× |
| Q y clic izquierdo | Mantener descargas en esa zona hasta cambiar la orden o suspender el tiro |
| M | Alternar Mixto, Espadas y Distancia para los tiradores |
| T | Suspender o activar el disparo automático |
| 1 / 2 / 3 | Línea, columna y bloque |
| Doble clic sobre tarjeta | Centrar la cámara en esa compañía |
| Guardar | Reemplazar el único guardado local del navegador |
| Menú → Continuar partida guardada | Recuperar la partida en pausa |

El guardado depende del perfil, navegador y ubicación del HTML. Mover el archivo, borrar datos del navegador o usar modo privado puede dejarlo inaccesible. No hay guardado automático. Los guardados de 0.1.0, 0.2.0, 0.3.0, 0.4.1, 0.4.2, 0.4.3, 0.4.4 y 0.4.5 se mantienen aparte y requieren su edición original.

## Leer el campo

- El verde indica moral y el azul energía. La compañía se retira con un 15 % o menos de efectivos vivos y suelta el sello. Para volver debe estar en su campamento con un 35 % de efectivos y 48 de moral tras al menos siete segundos.
- Elige línea para desplegar un frente ancho. Las descargas pueden fallar o alcanzar a compañeros. Tras lanzar, cada proyectil sigue su propia trayectoria aunque el rival cambie de sitio. La columna mejora la marcha a cambio de fuerza. El bloque quieto recibe un bono de fuerza.
- El vado sur cierra en 01:00 y reabre en 01:50 en escaramuza. En batalla cierra en 01:30 y reabre en 03:30. El puente y el vado norte permanecen disponibles. Envía ingenieros al símbolo de herramientas junto al río y espera 12 segundos sin disputa para abrir un cuarto paso.
- El presupuesto es de 1.200 coronas. Cada clase tiene una función en **Ejército**. El carro y los exploradores no pueden reclamar villas.
- En empate de sellos cuentan las villas. Si sigue el empate, hay 60 segundos de prórroga. Mantén el puente 10 segundos sin oposición. Si nadie lo logra, se declara empate.
- Música y efectos se sintetizan localmente después de una interacción. El botón de sonido los activa o silencia.

## Desarrollo

La versión 0.4.8 usa JavaScript y Canvas 2D. No necesita paquetes para jugar. Desde esta carpeta, con Node 22 o posterior, ejecutar `node build.cjs` para ensamblar Jugar.html desde src. Probar con `node tests/rules.cjs`, `node tests/melee.cjs`, `node tests/physics.cjs` y `node tests/balance.cjs`. La prueba opcional `node tests/browser.cjs` necesita Playwright y Chrome, crea capturas temporales de la partida y usa un perfil de prueba.

En Windows, para reconstruir el lanzador opcional, usar el compilador C# de .NET Framework con `csc.exe /platform:x64 /target:winexe /out:Vado.exe src\Vado.cs`. No es necesario para jugar.

El prototipo tiene un mapa, una batalla por partida y cuatro facciones seleccionables. No tiene campaña persistente, multijugador, soporte táctil completo ni instalador. La infantería se representa por compañías con figuras animadas y la IA es determinista. Los resultados automáticos no sustituyen pruebas de balance con personas.

# Impacto · Reglas de la batalla y consecuencias sociales

[Probar en Chrome](https://github.com/blaspinto5/motor-multiplataforma/raw/refs/heads/main/VADO-Impacto.html) · [Física y pruebas](https://github.com/blaspinto5/motor-multiplataforma/blob/main/IMPACTO.md) · [Memoria de Cordillera](CORDILLERA.md)

## Alcance verificado en el laboratorio web

Los Sellos mantiene su propia simulación de compañías. Esta revisión documenta una prueba externa de combate individual en la estepa patagónica. Las figuras del juego estratégico siguen sin ejecutar estas articulaciones. El HTML arranca en batalla y permite cambiar al puente de La Araucanía. Las bajas de una ronda no se importan a la aldea.

### Cómo se decide el paso

Entran 36 soldados por bando. A los 22 segundos se despliegan otros 12 por lado si sigue la partida. Son 96 apariciones acumuladas, incluso cuando ya hay bajas. El héroe azul cuenta aparte. Las órdenes 1, 2 y 3 indican avance, seguimiento y defensa. Un aliado puede dejar la formación para enfrentarse a un rival cercano. La orden no congela su posición.

En cada paso, dentro de un radio estricto de 6 m, el jugador aporta cuatro puntos de presencia y cada soldado azul o rojo aporta +1 o −1. Se excluyen muertos, cuerpos articulados y soldados levantándose. Se limita el saldo por segundo a ±4 y el marcador a ±100. Mantener +4 desde cero exige 25 segundos para conquistar. La muerte del héroe, llegar al extremo del marcador o perder 48 soldados decide el resultado. A los 150 segundos se resuelve por signo del marcador, con tregua en empate.

### Ejemplo de lectura de una jugada

Con el héroe, dos azules y cinco rojos dentro del círculo, el saldo por segundo es +1. Si una patada derriba a dos rojos que siguen dentro, pasa a +3 mientras ambos están articulados o se levantan. Si la segunda víctima es azul, el saldo se mantiene en +1. El impacto secundario puede alcanzar a compañeros de cualquier bando. En esta versión interrumpe o derriba sin descontar salud adicional.

| Acción | Resultado programado | Límite |
|---|---|---|
| J, J, K | Tercer golpe circular dentro de la cadena | Interrumpir la cadena cambia el remate |
| L | Empuje con lanzamiento | Depende de ángulo, alcance y línea libre |
| G y giro de cámara | Proyección automática a los 0,62 s | Requiere objetivo elegible |
| B frente al atacante | Desvío y oportunidad de respuesta | La amenaza fuera de guardia sigue siendo peligrosa |
| Golpe entre soldados | Resta uno de salud, interrumpe brevemente y activa caída física al morir si hay cupo | No hay heridas por extremidad |

El soldado elige al adversario válido más cercano y separa vecinos. Inicia ataque si la distancia cuadrada es menor que 3,45 m² y terminó su espera. La anticipación dura aproximadamente 0,31 s antes de reevaluar alcance. El daño al héroe es 9 con inmunidad posterior de 0,65 s. El golpe a otro soldado exige menos de 2,3 m al resolver. Una intención ya iniciada requiere una prueba específica al levantarse la víctima.

## Riesgo de diseño y decisión propuesta

Hoy agotar ocho cuerpos o iniciar el golpe a más de 23 m evita crear el cuerpo articulado. Un soldado aturdido por la respuesta simple puede seguir puntuando. Esto cambia táctica y propagación. Por esa razón el piloto todavía no sirve como arbitraje cooperativo.

Separar en la siguiente versión la condición lógica de derribo de su representación. La autoridad debería emitir un evento por víctima con identificador de ataque, objetivo estable, tick, origen, dirección cuantizada, duración y causa. Resolver primero el impacto directo y luego contactos secundarios ordenados por instante e identificador. Registrar la pareja ataque y víctima antes de aplicar efectos. Limitar por regla la profundidad de la cadena y descontar el impulso transferido. La calidad gráfica solo elige qué pose reproducir.

## Enlace futuro con la memoria de NPC

1. El combate confirma daño o caída e interrumpe la tarea con motivo. La custodia permanece hasta una transferencia registrada.
2. El testigo recibe solo la parte visible o audible. Si ve caer al compañero sin identificar al agresor, registra autor desconocido.
3. Una conversación comparte el identificador del suceso y la fuente original. Tres versiones del mismo testimonio cuentan como una fuente.
4. La cuadrilla decide entre ayudar, retirarse y reanudar. Una baja se cuenta una vez aunque se repita el evento tras cargar.
5. Al pasar a compañía lejana se conserva el saldo de activos, incapacitados y muertos. Al volver, los identificadores ya presentes no se vuelven a crear.

## Pruebas antes de integrar

- Repetir una secuencia con cero, dos y ocho cuerpos visibles. Exigir igual marcador por tick, salud y orden de recuperación. Pendiente de separar el estado lógico.
- Registrar una caída con dos testigos y una persona detrás de un muro. Esta última solo debe aprender la autoría por una ruta de información válida.
- Guardar durante una interrupción y repetir el recibo al cargar. Exigir una sola baja y una sola transferencia de carga.
- Comparar vista táctica y a pie con entradas de autoridad equivalentes. V debe permitir observar el avance del reloj. M debe detenerlo.

La regresión publicada en el motor cubre la cadena física básica y el despliegue. Las pruebas de memoria, persistencia de batalla y equivalencia entre niveles siguen siendo criterios de integración.

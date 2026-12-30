# Nostrum & Flesh — progresión, hitos y campaña

Estado: **borrador para aprobar.** No se programa nada hasta que este documento
esté aprobado. Después sigue el plan de implementación.

Escrito en castellano porque es el documento que se lee junto con el juego, igual
que `game-design-doc.md`. El código, los comentarios y los commits siguen en inglés.

---

## 1. Intención

Un laboratorio clandestino que empieza en un sótano alquilado, con una sola
bancada y un solo cliente dudoso, y que termina siendo una red que hace cosas
que nadie debería poder hacer. Siempre del lado ilegal. Siempre creciendo.

El motor de química y fisiología ya existe y es difícil de copiar. Lo que le falta
al juego es **un camino visible**: el jugador tiene que saber qué viene después,
sentir que lo que hizo lo acercó, y querer ver el próximo escalón aunque sea para
mezclar algo más.

La progresión es el motor. La historia es el combustible que le da sentido a
cada escalón. Ninguna de las dos alcanza sola.

## 2. Referencias y qué tomamos de cada una

Lo que mostró la investigación, en una línea por juego:

- **Satisfactory.** Los *hitos* se completan entregando recursos concretos y cada
  *tier* abre edificios, recetas y equipo. Siempre hay un próximo objetivo visible,
  y la narrativa es mínima: la jugabilidad carga el interés. Tomamos: hitos con
  entregas, tiers que desbloquean herramientas, y un objetivo siempre a la vista.
- **Factorio.** Un árbol de investigación donde cada tecnología consume lo que
  producís. Tomamos: que lo que investigás salga de lo que ya hiciste, no de un
  contador de tiempo.
- **Two Point Hospital / Campus.** Una campaña corta que enseña las mecánicas de a
  poco y que bloquea el modo libre hasta terminarla. Tomamos: tutorial dentro de la
  campaña, y el modo libre como premio, no como punto de partida.
- **Prison Architect.** La campaña es floja, pero la simulación genera problemas
  sola (incidentes, crisis). Tomamos: que el mundo se mueva aunque el jugador
  no haga nada. Ya lo tenemos con los días y los sujetos; falta darle más eventos.

Lo que **no** tomamos: la paleta alegre de Two Point (nuestra estética es de
oficina y clínica), la narrativa de fondo casi nula de Satisfactory (acá la historia
sí cuenta), y el modo libre sin ninguna meta (queremos que mezclar sin contrato
también tenga un motivo).

## 3. Metas, no metas, antimetas

**Metas**

- Que el jugador sepa siempre cuál es su próximo escalón y cuánto le falta.
- Que cada escalón abra algo que cambia *cómo* se juega, no solo un número más grande.
- Que la trama avance con los hitos y no en paralelo a ellos.
- Que el laboratorio crezca de sótano a red en una partida de duración razonable
  (ver sección 9).
- Que el modo libre sea una elección, no una obligación, y tenga suficiente cuerda
  para seguir jugando después del final.

**No metas**

- No es un juego de historia con mecánicas de relleno. Si la trama se puede
  saltear sin perder nada del sistema, la trama está mal escrita.
- No es un juego de reflejos ni de tiempo real. Los días siguen siendo el ritmo.
- No cambia la regla de que el reactivo declara propiedades y nunca efectos.

**Antimetas (lo que haría fracasar el juego aunque técnicamente funcione)**

- Un hito que pide algo arbitrario, como "tener 37 sujetos". Tiene que pedir algo
  que el jugador entienda como un logro del laboratorio.
- Una campaña que castiga al jugador que quiere experimentar. Si probar algo nuevo
  cierra una puerta para siempre, la campaña le enseña a no tocar nada.
- Una historia que se explica en pantallas de texto largas. La trama llega por
  correo, por encargos y por las consecuencias de lo que hiciste, no por cinemáticas.

## 4. Enfoques considerados

Hay tres formas de meter progresión. Se eligió una combinación.

| Enfoque | Qué da | Qué cuesta | Decisión |
|---|---|---|---|
| **A. Campaña de capítulos** (tipo Two Point) | Un arco claro, tutorial natural | Escribir capítulos enteros; si el jugador se salta uno, pierde el hilo | Se usa, pero como estructura de actos, no como lista rígida |
| **B. Hitos de sistema** (tipo Satisfactory) | Progresión sin depender de texto; siempre hay un objetivo medible | Sin trama, la progresión se siente como una tabla de logros | Se usa como el motor de avance |
| **C. Prestigio y expediente** (lo que ya existe) | Se conecta con `bandaOfrecida` y `nivelPorPrestigio`; cada cliente pesa | Solo, no da arco narrativo | Se usa como el sistema que decide qué encargos llegan |

**La combinación:** los hitos (B) son el camino, el prestigio (C) decide qué clientes
aparecen y qué encargos se ofrecen, y los actos (A) le ponen historia a cada tramo.
Cada hito cumplido puede disparar una escena, pero la escena nunca bloquea el
sistema: si el jugador ignora el correo, el hito igual cuenta.

## 5. Escalera de hitos (los tiers del laboratorio)

Un hito es una condición que se cumple con lo que el laboratorio ya hizo: encargos
entregados, sujetos que sobrevivieron, dinero que entró, calor que no subió. Nunca
se cumple con un texto que el jugador tiene que leer.

Cada hito tiene tres partes: **lo que pide**, **lo que abre**, **la escena que dispara**
(opcional).

Hay seis tiers. Cada tier termina en un hito grande que marca un acto.

| Tier | Nombre en el juego | Qué lo define | Hito de cierre (ejemplo) |
|---|---|---|---|
| 0 | **Sótano** | Una bancada, una camilla, un cliente. Todo es un mandado | Entregar 5 encargos de nivel 0 y 1 sin que un sujeto muera |
| 1 | **Local** | Se alquila un depósito, entra un segundo empleado | 10 encargos completados y un ingreso acumulado de $1.000.000 |
| 2 | **Clínica de fondo** | Camillas propias, cámara de cultivo, primer sujeto que vuelve | Un encargo de nivel III sin dejar ningún rastro visible |
| 3 | **Laboratorio** | Centrífuga, sala de descanso, sujetos con historia larga | Sostener calor bajo durante 30 días seguidos con 3 sujetos vivos |
| 4 | **Red** | Varios sitios, clientes de otras ciudades, rival en el mercado | Completar un encargo de nivel IV entre dos sitios |
| 5 | **Corporación fantasma** | El laboratorio es una fachada legal que tapa lo que hace | Cerrar el acto final (ver sección 7) |

Los números son ejemplos para calibrar, no decisiones finales. Se ajustan con la
simulación, no con intuición.

### Qué abre cada tier

Los hitos desbloquean cinco cosas, todas medibles en el juego que ya existe:

1. **Reactivos.** Entran al catálogo del banco. Un reactivo nuevo siempre cae en una
   familia que ya conocés, para que el descubrimiento sea de variante y no de
   reglas nuevas.
2. **Equipo.** Bancadas, camillas, cámaras, centrífuga. Cada equipo sube un límite
   real (cuántas pruebas en paralelo, cuántos sujetos a la vez).
3. **Personal.** Roles que hoy son porcentajes (ver `game-design-doc.md`, sección de
   empleados) pasan a ser decisiones concretas: quién atiende la bancada, quién
   lleva los expedientes.
4. **Clientes.** Cada cliente nuevo trae su propio tipo de encargo y su propio
   umbral de prestigio.
5. **Modos de operación.** Por ejemplo, un tier abre la posibilidad de **repartir
   una pauta en dos sitios**, lo que obliga a mirar dos monitores.

## 6. Prestigio y calor: los dos marcadores

Ya existen dos marcadores en el diseño (prestigio y notoriedad). Se propone usarlos
como motores de la progresión, no como decoración:

- **Prestigio** (`prestigio`) decide qué clientes llegan y qué banda de encargos
  se ofrece (`bandaOfrecida`). Sube con encargos bien hechos, baja con encargos
  que salen mal o que dejan rastro.
- **Calor** es el **expediente** que ya existe en el juego (`G.expediente`,
  `nivelCalor()`, `game-design-doc.md`, "Dos marcadores que tiran para lados
  opuestos"). No se agrega un marcador nuevo. Sube con sujetos muertos, con rasgos
  visibles que nadie pidió y con sujetos sin papeles. Cuando sube demasiado llegan
  **inspecciones** y se cierran clientes. La `notoriedad` es otra cosa: es un
  atributo del sujeto, no del laboratorio.

Prestigio y calor tiran para lados distintos a propósito: el encargo más rentable
suele ser el que más calor genera. Esa es la tensión del juego.

## 7. La trama

### Premisa

En 2030, en Detroit, después de que una cadena de clínicas privadas quebró por una
demanda que nadie quiso ver, un técnico de laboratorio sin título (el jugador) alquila
un sótano en un barrio que perdió a la mitad de sus fábricas. Tiene una bancada
prestada, un contacto que le trae clientes y una deuda que no puede pagar de otra
forma. Todo lo que hace es ilegal, y la ilegalidad es lo que lo mantiene en pie:
nadie que trabaja en serio le va a dar un papel.

Detroit se eligió porque tiene lo que la historia necesita: industria que se fue,
edificios vacíos baratos para alquilar sin preguntas, y una ciudad acostumbrada a
que las instituciones lleguen tarde. Los nombres de lugares y personas son en inglés;
los textos que lee el jugador siguen en castellano.

La pregunta de la campaña no es "¿vas a ganar?" sino **"¿hasta dónde estás dispuesto
a llegar para no volver a estar en el sótano?"**.

### Personajes

Todos son propuestas, con su función en el sistema.

- **El jugador.** El técnico. Su nombre lo elige el jugador (pendiente, ver sección 10).
  No tiene voz propia en el texto: el juego le habla por correo, y sus respuestas son
  decisiones de encargo, no diálogos.
- **Ray Dolan, el corredor.** Trae clientes. Es el primero del Correo, el que
  escribe los encargos del Sótano. Su interés es cobrar; su riesgo es hablar de más.
  Es quien baja el calor cuando el laboratorio se calienta, a cambio de un porcentaje.
- **Dr. Helen Marsh, médica sin matrícula.** Era jefa de una clínica que cerró. Es la
  que sabe qué sujeto aguanta qué. Aparece en el Tier 2 y es quien pide que los
  sujetos no se usen sin cuidado; el jugador puede hacerle caso o no, y eso cambia su
  lealtad. Si la ignorás demasiado, se va.
- **Inspector Dana Keller, de la Agencia de Control Sanitario.** Es el peligro del
  sistema. Escribe las inspecciones del Correo. No es una villana de cartón: si el
  jugador le da motivos, vuelve; si no, aprende a no volver. Su aparición marca los
  picos de calor.
- **Helix Biosciences, el laboratorio legal.** La competencia. Aparece en el Tier 3
  como un rival que compra clientes. Puede ofrecerte un trato (absorberte) o
  intentar arruinarte. Nunca se muestra su interior: se ve por lo que hace.
- **Los sujetos.** Personas con nombre, historia clínica y reserva orgánica, como
  ya existen. Son los personajes que más pesan: un sujeto que sobrevivió a tres
  encargos aparece en el Correo como alguien con nombre propio. Ese es el mecanismo
  más fuerte de la trama, porque el jugador ya se encariña con lo que construyó.

### Actos

Cada acto corresponde a un tier y tiene un hito de cierre.

1. **Acto I — El sótano.** Ray trae los primeros encargos. El jugador aprende el
   banco con mandados chicos. Cierra cuando el laboratorio se sostiene solo.
2. **Acto II — El local.** Se mudan a un depósito. Aparece Helen, con una ficha
   clínica en la mano. El primer sujeto que vuelve es un hito de historia.
3. **Acto III — La clínica de fondo.** Llegan los encargos que nadie más acepta.
   Aparece el inspector Keller. El jugador tiene que elegir entre seguir creciendo o
   bajar el perfil.
4. **Acto IV — El laboratorio.** Helix aparece como competencia. Se pide el primer
   encargo que no se puede explicar en una frase sin mentir. Desbloquea el sandbox.
5. **Acto V — La red.** Varios sitios, clientes de otras ciudades, decisiones sobre
   quién queda adentro. El final depende de qué sujetos siguen vivos, de cuánta
   lealtad se ganó, y de cuánto calor se acumuló.

### Finales

Son tres, y se deciden con el estado del juego, no con una elección final de
diálogo:

- **Final limpio.** El laboratorio se cierra con poco calor y con la mayoría de los
  sujetos vivos. Es el más difícil de lograr.
- **Final de red.** El laboratorio absorbe a Helix o lo quiebra. Es el final
  "exitoso" del mercado.
- **Final de sótano.** La inspectora cierra el caso y el jugador vuelve, con menos
  dinero, a empezar de cero. Es el final más triste y el que más invita a jugar de nuevo.

Después del final se habilita el **modo libre completo** (sandbox), con todos los
reactivos y equipos desbloqueados.

## 8. El bucle de sesión

Lo que hace que el jugador diga "una más" es que siempre haya algo esperando:

- Un **hito en curso** con su barra de progreso visible en el Correo, con lo que
  falta escrito en números (por ejemplo, "3 de 5 encargos de nivel 1").
- Un **encargo nuevo** que llega cada pocos días con su cliente, y que sirve de
  pretexto para probar algo que el jugador todavía no tiene.
- Un **resultado pendiente**: un sujeto en tratamiento cuyo destino se conoce
  mañana. Los días siguen siendo el ritmo; el jugador no tiene que hacer nada
  durante el tratamiento, pero sí quiere ver cómo termina.
- Una **pregunta sin responder** en el Correo: un personaje que escribe, o una
  inspección que anuncia que viene.

Todo lo anterior se muestra con sus unidades y sus números (regla 6 de `CLAUDE.md`).

## 9. Duración

Una campaña completa tiene que caber en una cantidad de horas que se pueda contar.
Propuesta, para calibrar:

- Acto I: 1 a 2 horas.
- Actos II y III: 3 a 4 horas en total.
- Actos IV y V: 3 a 4 horas en total.
- Total de campaña: entre 8 y 10 horas, con el modo libre aparte.

El tiempo de cada acto sale de la cantidad de hitos y de encargos, no de un
cronómetro. Eso se puede verificar con una prueba de simulación.

## 10. Preguntas que tenés que responder vos

Estas son las que cambian lo que se construye. El resto lo decido yo y lo marco como
decisión mía en el documento.

Aprobadas (con el cambio de nombres y ciudad, sección 7):

1. **Texto:** correos cortos (3 a 6 líneas) y una escena por hito.
2. **Jugador:** tiene nombre elegido, pero no habla. Sus respuestas son decisiones
   de encargo.
3. **Muerte de sujetos:** sí se puede morir durante la campaña, y la muerte queda en
   el Correo con su nombre.
4. **Sandbox:** se abre en el Acto IV (laboratorio), para que el jugador pueda
   experimentar mientras la trama sigue.

Decisiones que tomé yo, para revisar: la ciudad (Detroit) y los nombres de los
personajes en inglés, con los textos del juego en castellano.

## 11. Lo que ya existe y lo que hay que agregar

Lo que ya sirve:

- Cláusulas de encargo (`CL` en `clauses.js`): los hitos se pueden escribir como
  encargos especiales con cláusulas.
- Prestigio y bandas (`bandaOfrecida`, `nivelPorPrestigio`): alimentan la oferta.
- Notoriedad y discreción (`notoriedad`, `sinVisibles`): base del calor.
- Correo (`mail.js`): ya es el canal de escenas, inspecciones y resultados.
- Sujetos con historia (`G.historial`): base de los sujetos que vuelven.
- Personal (`staff.js`): base de los roles del Tier 1 en adelante.

Lo que hay que agregar:

- **Estado de campaña** (`G.campana`): tier actual, hitos cumplidos, banderas de
  historia. Debe guardarse y cargarse junto con el resto del juego.
- **Definición de hitos como datos** (un archivo nuevo, por ejemplo
  `src/data/milestones.js`), no como código. Cada hito declara lo que pide con
  las mismas cláusulas que los encargos.
- **Calor:** no hay marcador nuevo. Se usa `G.expediente` existente; lo que se agrega
  son las inspecciones disparadas por sus umbrales y los picos que marca Keller.
- **Escenas** (`src/data/scenes.js`): textos de correo en castellano, asociados a
  hitos y a banderas.
- **Sujetos que vuelven**: un sujeto que sobrevive queda marcado y puede aparecer
  en un encargo nuevo.

Lo que no cambia:

- El motor de química y fisiología no se toca. La progresión se apoya en lo que ya
  mide, no lo reemplaza.
- La regla de que los reactivos declaran propiedades y nunca efectos.

## 12. Riesgos

- **Hitos que el jugador no entiende.** Mitigación: cada hito muestra lo que pide
  con números y una frase de por qué importa.
- **Campaña que se vuelve una lista de tareas.** Mitigación: las escenas tienen que
  cambiar algo del sistema, no solo contar.
- **Calor que castiga sin avisar.** Mitigación: el calor se muestra siempre, con su
  umbral y su tendencia.
- **Balance de hitos.** Mitigación: una prueba que simule una partida completa y
  verifique que cada hito se puede cumplir en el tiempo previsto.
- **Muertes de sujetos que frustran.** Mitigación: el Tier 0 tiene un sujeto
  "de cortesía" que no puede morir por un encargo de nivel 0.

## 13. Qué se prueba

- Una prueba por hito: se puede cumplir con una partida simulada en el tiempo previsto.
- Una prueba de campaña completa: un jugador simulado llega a los tres finales.
- Una prueba de calor: el calor sube y baja con las decisiones que deberían moverlo.
- Un recorrido en el celular (`tools/clickthrough.py`) por cada tier, para verificar
  que lo desbloqueado aparece.

## 14. Plan por etapas (esquema, no el plan final)

1. **Etapa 1 — Tier 0 y el primer hito.** Campaña mínima: Sótano, Ray Dolan, un
   hito, una escena. Sirve para probar el mecanismo.
2. **Etapa 2 — Calor y prestigio conectados.** Inspecciones reales, clientes que
   se cierran.
3. **Etapas 3 a 5 — Tiers 1 a 3.** Cada tier con sus hitos, equipo y personajes.
4. **Etapa 6 — Actos IV y V, finales.** Helix y la red.
5. **Etapa 7 — Sandbox desbloqueado después del acto IV.**

Cada etapa se diseña en detalle antes de programarse, como manda `CLAUDE.md`.

## 15. Decisiones tomadas por mí (para que las revises)

- La progresión es por tiers con hitos de entrega, no por tiempo.
- El calor es el expediente que ya existía. Corregí mi primera versión, que lo
  presentaba como marcador nuevo.
- Los personajes son cinco: Ray Dolan, Dr. Helen Marsh, el inspector Dana Keller,
  Helix y los sujetos. Ciudad: Detroit.
- Los finales se deciden con el estado del juego, no con diálogos.
- Los números de hitos y de duración son ejemplos para calibrar con simulación.

## 16. Cómo quedó resuelto (manda sobre las secciones anteriores si se contradicen)

Al leer el código para implementarlo cambiaron varias cosas. Se mejoró lo que
había y se descartó lo que no convenía.

**Hitos que se reclaman.** Un hito tiene una condición (algo que el laboratorio
hizo) y un costo de instalación. Cuando la condición se cumple, se paga y se abre
lo que promete. Es el mecanismo de la terminal de Satisfactory: la plata gana un
destino y el desbloqueo es un momento que el jugador elige. Dentro de un tier se
completan en cualquier orden; cuando están todos, se pasa de acto.

**Una aplicación propia, "Laboratorio".** Los hitos no viven en el Correo, que se
llena y se pierde. La pantalla de inicio muestra siempre el próximo objetivo.

**El tablero solo ofrece lo que se puede hacer.** Con reactivos bloqueados podían
llegar encargos imposibles. Ahora un encargo se ofrece solo si por cada pedido
hay en el estante un reactivo que lo mueve en esa dirección y, si hace falta
construir, un andamio para ese tejido. Una prueba lo verifica tier por tier.

**Qué se bloquea.** Reactivos (en paquetes), lugares del plantel (1 en el sótano,
4 desde el laboratorio), compra de bancadas y camillas, y el laboratorio libre
(acto IV). Los sujetos y el modelo no cambian.

**Calor.** El expediente ahora tiene consecuencias: con 40 o más, el inspector
Keller avisa y después multa cada 15 días y llegan menos encargos; con 70 o más
la multa crece y cuesta prestigio; con 100 hay allanamiento. Baja solo 1 punto
cada 5 días, para que no sea una pendiente sin salida.

**Finales.** Allanamiento: final de sótano, se pierde lo desbloqueado. Cerrar el
último hito: final limpio (expediente menor a 15 y como mucho 2 muertes) o final
de red.

**Lo que se descartó.** Los "dos sitios" con dos monitores del acto V: es un
sistema entero para un solo hito. La red se expresa con más capacidad, encargos
altos y la decisión sobre Helix.

**Partidas anteriores.** Se cargan con todo desbloqueado: nadie pierde lo que ya
tenía. Para jugar la campaña hay que empezar de nuevo (Oficina, Partida).

**Nombres.** Clientes, plantel y sujetos pasan a nombres en inglés. El nombre de
un sujeto sale de su código, así vale también para partidas guardadas.

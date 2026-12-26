# Nostrum & Flesh — diseño del juego

25 dic 2026 · @Guille

## Qué tiene que pasar cuando alguien juega

El jugador dirige un laboratorio chico que modifica cuerpos humanos por encargo, en 2030, con un modelo químico y fisiológico que no miente. La gracia no es ganar: es entender.

La diversión sale de tres lugares distintos, y el rediseño tiene que alimentar a los tres.

1. **Descifrar el modelo.** Los reactivos declaran propiedades, nunca efectos. Nadie te dice “esta combinación alarga falanges”: lo deducís de afinidad, potencia, vida media y ventana de pH. Cada fracaso enseña algo concreto.
2. **Optimizar.** Una vez que sabés *cómo*, empieza lo bueno: el mismo resultado con menos plata, menos daño al hígado, menos días, sin que se note. Repartir la dosis en más tomas es el primer truco que descubre todo el mundo; tiene que haber veinte más.
3. **Cargar con lo que hiciste.** El sujeto es una persona con nombre, reserva orgánica y una historia clínica que se acumula. El cliente a veces pide algo que al sujeto le va a arruinar la vida, y paga bien.

### El bucle, minuto a minuto

Leer el encargo → buscar el rasgo en el catálogo → armar la fórmula en el banco → probarla en tejido, barato, las veces que haga falta → elegir un sujeto cuyos números cierren → aplicar → mirar y decidir día a día → dictamen.

Hoy ese bucle funciona hasta el paso de probar en tejido. Se rompe después: elegir sujeto es trivial, mirar es pasivo y el dictamen es binario.

### La prueba que tiene que pasar el diseño

> ℹ️ Si un jugador pierde un contrato y no puede explicar en una frase por qué, el juego falló. Si lo gana y no puede explicar por qué, falló igual.

Y una segunda, que es la que pide el modo sandbox: un jugador sin ningún contrato encima tiene que querer seguir mezclando, solo para ver qué pasa.

## Por qué el juego actual se agota

El motor está bien. Lo que está mal es todo lo que lo rodea: hay un solo puzzle, disfrazado de seis.

**Un reactivo resuelve dos tercios del juego.** Hay 6 rasgos y solo 2 reguladores. El ácido retinoico tiene afinidad 0,80 sobre los tres cartílagos y 0,55 sobre la dermis, así que cuatro de los seis rasgos se hacen con la misma receta: retinoico + hidroxiapatita, apuntá, ajustá la dosis. La eritropoyetina hace el quinto. El sexto es el único con mecanismo inhibidor. No hay decisión de química: hay una decisión de puntería.

**El cuerpo tiene ocho compartimentos y dos están de adorno.** Nada apunta al músculo salvo el colágeno con afinidad 0,30, y la víscera hepatorrenal solo existe para recibir daño. No hay rasgo muscular, metabólico ni sensorial.

**Los reactivos están en orden arbitrario.** La lista va vehículo, vehículo, vehículo, regulador, inhibidor, andamio, andamio, regulador, protector, inhibidor, vehículo. Un jugador nuevo ve once nombres sin estructura y no tiene forma de saber cuáles son intercambiables.

**Los empleados son cuatro porcentajes y ninguna decisión.** Materiales 18% más baratos, margen de error a la mitad, reserva 12% más alta, costos fijos 25% más bajos. Uno de cada uno como máximo, y dos se pagan solos. No hay elección: juntás plata, contratás los cuatro, no volvés a pensar en el tema. Peor: no cambian *qué podés hacer*, solo cuánto cuesta hacerlo.

**Los sujetos son descartables.** Después de un tratamiento real el sujeto queda marcado como gastado y desaparece. Comprás una persona por $0 a $170.000, la usás una vez y la tirás. No hay forma de encariñarse ni de arrepentirse.

**El monitor es una película.** Treinta días de datos preciosos que el jugador mira pasar sin poder tocar nada. La única decisión posible ya se tomó antes de apretar el botón.

**No hay dónde jugar sin contrato.** Todo el juego son cinco expedientes fijos con cláusulas. Nadie puede sentarse a mezclar por curiosidad, que es exactamente lo que este motor hace mejor.

## El cuerpo: de 8 compartimentos a 14

Un compartimento es un tejido en una región. Es la unidad que el motor usa para repartir la dosis, y es también el límite de lo que el juego puede pedir: no hay rasgo muscular porque no había dónde ponerlo.

| Compartimento | Qué es | Para qué lo necesitamos |
| --- | --- | --- |
| cartílago / distal | Manos y pies | Falanges (ya existe) |
| cartílago / axial | Costillas y columna | Caja torácica (ya existe) |
| cartílago / craneal | Mandíbula y cara | Mandíbula (ya existe) |
| **óseo / general** | Hueso cortical, no cartílago | Densidad ósea; freno a la masa muscular |
| **muscular / esquelético** | Músculo voluntario (hoy `muscular/general`) | Masa, fibras rápidas, resistencia |
| **muscular / cardíaco** | Corazón | Blanco involuntario de casi todo estimulante |
| dérmico / general | Dermis | Piel, pigmento, cicatrización |
| **adiposo / general** | Tejido graso blanco y pardo | Masa grasa, termogénesis |
| hematopoyético / médula | Médula ósea | Eritrocitosis (ya existe) |
| **vascular / general** | Lecho capilar | Vascularización; habilita la masa muscular |
| nervioso / central | Cerebro | Dolor, memoria de trabajo |
| **nervioso / periférico** | Nervios y mielina | Velocidad de conducción |
| **ocular / retina** | Retina | Agudeza en poca luz |
| visceral / hepatorrenal | Hígado y riñón | Capacidad de depuración (rasgo nuevo) |

En negrita los seis que hay que agregar, más el renombre de `muscular/general`.

### Un órgano de carga nuevo

Hoy la toxicidad se acumula en cuatro órganos: hígado, riñón, inmune y nervioso. Se agrega **corazón**, porque casi todo lo que estimula músculo o metabolismo lo castiga, y porque hace falta un órgano cuya crisis sea rápida y no perdone. El hígado avisa; el corazón no.

> ⚠️ El mapa corporal del monitor está dibujado a mano en SVG con los 8 compartimentos actuales. Hay que redibujarlo entero: es la tarea visual más cara del rediseño.

## Catálogo de rasgos: de 6 a 19

Trece rasgos nuevos, repartidos en siete sistemas. El criterio para entrar: cada uno tiene que abrir un encargo que antes no se podía pedir, y tener un contra.

| Rasgo | Compartimento | Mec. | Andamio | Visible desde |
| --- | --- | --- | --- | --- |
| Falanges alargadas | cartílago/distal | regulador | sí | etapa 3 |
| Caja torácica engrosada | cartílago/axial | regulador | sí | etapa 2 |
| Prominencia mandibular | cartílago/craneal | regulador | sí | etapa 1 |
| **Densidad ósea** | óseo/general | regulador | sí | nunca |
| **Masa muscular** | muscular/esq. | regulador | sí | etapa 2 |
| **Fibras rápidas (fuerza)** | muscular/esq. | regulador | no | nunca |
| **Resistencia a la fatiga** | muscular/esq. | regulador | no | nunca |
| Eritrocitosis | médula | regulador | no | nunca |
| **Vascularización** | vascular/general | regulador | no | etapa 4 |
| Umbral de dolor elevado | nervioso/central | inhibidor | no | nunca |
| **Velocidad de conducción** | nervioso/perif. | regulador | sí | nunca |
| **Memoria de trabajo** | nervioso/central | regulador | sí | nunca |
| Piel engrosada | dermis | regulador | no | etapa 2 |
| **Pigmentación** | dermis | regulador | no | etapa 2 |
| **Cicatrización acelerada** | dermis | regulador | sí | nunca |
| **Masa grasa reducida** | adiposo | inhibidor | no | etapa 2 |
| **Termogénesis** | adiposo | regulador | no | nunca |
| **Capacidad de depuración** | visceral/hep. | regulador | sí | nunca |
| **Agudeza en poca luz** | ocular/retina | regulador | sí | nunca |

“Nunca” quiere decir que solo aparece en un análisis: nadie lo nota mirándolo. Eso importa para las cláusulas de discreción.

### Las tres que el jugador pidió, y cómo quedan

**Fuerza** no es un rasgo, son dos. *Masa muscular* es sección transversal: se ve, necesita material y oxígeno, y es la que un cliente pide cuando quiere que se note. *Fibras rápidas* es fuerza por unidad de sección: invisible, barata en material, y es la que pide alguien que necesita rendir sin llamar la atención. Separarlas da dos encargos distintos con la misma palabra en el expediente.

**Inteligencia** entra como *memoria de trabajo*, que es lo único honesto que un laboratorio podría vender. Es cara, lenta, necesita andamio (fosfolípidos) y el sistema nervioso tiene la reserva más baja de los cinco órganos. Es el rasgo de final de campaña.

**Masa muscular** es el rasgo bisagra del diseño: es el único que exige otros dos para funcionar, y eso lo explica la sección siguiente.

### Reversibilidad

Los rasgos de tejido blando y de sangre revierten solos si se corta el tratamiento: masa muscular, fibras, resistencia, eritrocitosis, vascularización, pigmento, grasa, termogénesis, depuración, agudeza. Los de cartílago, hueso, piel engrosada y nervio no revierten nunca. Esa diferencia es lo que hace que la cláusula “reversible” valga algo.

## Lo que convierte la lista en sistema

Diecinueve rasgos sueltos son diecinueve puzzles separados y aburridos. Lo que los ata son cuatro reglas que se aplican sobre el resultado del motor, después de calcular las etapas.

### 1. Dependencias: un rasgo no crece sin otro

Si el rasgo exigido no llegó a su etapa mínima, el crecimiento del rasgo pedido se multiplica por 0,4 y el exceso de señal se convierte en carga.

| Rasgo | Exige | Si falta |
| --- | --- | --- |
| Masa muscular | Vascularización ≥ 1 | Crece al 40%, carga cardíaca |
| Masa muscular | Densidad ósea ≥ etapa − 1 | Riesgo de fractura (evento) |
| Fibras rápidas | Eritrocitosis ≥ 1 | Crece al 40% |
| Memoria de trabajo | Vascularización ≥ 2 | Crece al 40%, carga nerviosa |
| Agudeza en poca luz | Vascularización ≥ 1 | Crece al 40% |

Esto hace que un encargo de “más músculo” deje de ser una fórmula y pase a ser un **plan de tres tratamientos**: primero el lecho capilar, después el hueso, recién después el músculo.

### 2. Antagonismos: empujar uno baja el otro

La suma de etapas de un par antagonista no puede pasar de 5. Al pasarse, el que menos señal recibió ese día retrocede.

- Fibras rápidas ↔ Resistencia a la fatiga
- Masa grasa reducida ↔ Termogénesis
- Piel engrosada ↔ Cicatrización acelerada
- Umbral de dolor ↔ Velocidad de conducción

### 3. Rasgos colaterales: lo que aparece sin que lo pidas

Ya existen los subproductos químicos. Faltan los **fisiológicos**: un rasgo que crece porque la señal se derramó donde no debía.

- Regulador de cartílago sin guía → prominencia mandibular, siempre. Es el colateral emblático del juego y el que arruina las cláusulas de “sin visibles”.
- Masa muscular por encima de etapa 2 con somatotropina → prominencia mandibular.
- Eritrocitosis ≥ 3 sin vascularización → carga cardíaca creciente cada día.
- Cualquier regulador con afinidad dérmica ≥ 0,5 → piel engrosada de arrastre.

### 4. Sinergias: por qué vale la pena volver al mismo sujeto

Dos rasgos no se venden casi nunca, pero mejoran al sujeto para todo lo que venga después.

- **Capacidad de depuración** sube la reserva hepática y renal, un 12% por etapa. Un sujeto con depuración 3 aguanta protocolos que mataron a otros.
- **Vascularización** sube la fracción de dosis que llega a cada tejido, un 8% por etapa, en todos los tratamientos siguientes.

> ℹ️ Acá está la decisión económica más linda del rediseño: gastar un contrato entero y treinta días en preparar a un sujeto que todavía no te dio un peso, para poder aceptar los encargos que pagan de verdad.

## Catálogo de reactivos: de 11 a 38, ordenado

### El criterio de orden

Hoy la lista está mezclada. El orden nuevo es el orden en que se arma una fórmula, no el alfabético ni el de precio:

**Reguladores → Inhibidores → Andamios → Potenciadores → Protectores → Vehículos.**

Primero qué quiero cambiar, después qué quiero frenar, después con qué material, después con cuánta fuerza, después cómo protejo al sujeto, y al final cómo lo llevo adónde va. Dentro de cada familia, ordenados por sistema diana siguiendo el mismo orden que el cuerpo: esqueleto, músculo, sangre, nervio, piel, metabolismo, sentidos.

### Reguladores (14)

| Reactivo | Diana | Qué lo hace distinto |
| --- | --- | --- |
| Ácido retinoico | cartílago ×3, dermis | Barato y sucio: pega en los tres cartílagos a la vez |
| **Somatotropina** | cartílago craneal/axial, músculo, hueso | Potente y amplio; trae mandíbula de regalo |
| **Mecasermina (IGF‑1)** | músculo, hueso | La versión limpia de la anterior, al triple de precio |
| **Oxandrolona** | músculo (fibras rápidas) | La única que funciona por vía oral; castiga hígado |
| **Clenbuterol** | músculo rápido, adiposo | Dos rasgos de una; carga cardíaca alta |
| **Calcitriol** | hueso | Lento y baratísimo; carga renal |
| Eritropoyetina | médula | Sin hierro no construye nada |
| **VEGF recombinante** | vascular | Vida media corta: exige muchas tomas |
| **Factor de crecimiento nervioso** | nervio periférico | El más caro del catálogo |
| **Citicolina** | nervioso central | Lenta, limpia, para memoria de trabajo |
| **Melanotán II** | dermis (pigmento) | Barata; produce náuseas que el cliente va a notar |
| **Becaplermina (PDGF)** | dermis (cicatrización) | Tópica, casi sin carga |
| **Levotiroxina** | adiposo (termogénesis) | Acelera todo el metabolismo y el corazón |
| **Ácido obeticólico** | visceral hepatorrenal | Sube la depuración del sujeto para el futuro |

### Inhibidores (4)

| Reactivo | Diana | Qué lo hace distinto |
| --- | --- | --- |
| Colchicina | todo por igual (0,45) | Freno general sucio; castiga hígado y riñón |
| Sulfato de magnesio | nervioso, músculo | Barato y suave |
| **Finasterida** | cartílago craneal, dermis | Frena justo donde aparecen los colaterales |
| **Orlistat** | adiposo | Para bajar masa grasa sin tocar nada más |

### Andamios (7)

| Reactivo | Diana | Qué lo hace distinto |
| --- | --- | --- |
| Hidroxiapatita | cartílago, hueso | El material por defecto |
| **Colágeno tipo II** | cartílago | Más caro, rinde más por unidad |
| Colágeno tipo I | dermis, músculo | Lento y voluminoso |
| **Leucina** | músculo | Barato, vida media corta |
| **Creatina** | músculo | Barata; infla el volumen sin dar fuerza |
| **Hierro sacarosa** | médula | Sin esto la eritropoyetina no sirve |
| **Fosfolípidos** | nervio central y periférico | Mielina; imprescindible y lento |

### Potenciadores (3) — familia nueva

El motor ya tiene el mecanismo declarado y ningún reactivo lo usa.

| Reactivo | Efecto | Riesgo |
| --- | --- | --- |
| **Folistatina** | Señal muscular ×1,6 | Cara; no construye nada por sí sola |
| **Insulina** | Toda señal anabólica ×1,4 | Crisis nerviosa si la nutrición del sujeto es baja |
| **Pentoxifilina** | Mejora el reparto a todos los tejidos | Suave, barata, casi siempre conviene |

### Protectores (4)

| Reactivo | Protege | Nota |
| --- | --- | --- |
| Deferoxamina | general (quela hierro) | Pelea con el hierro sacarosa |
| **N‑acetilcisteína** | hígado | Barata, la primera que compra todo el mundo |
| **Alopurinol** | riñón | Útil con calcitriol y colchicina |
| **Dexametasona** | inflamación general | Protege tres órganos y castiga el inmune |

### Vehículos (6)

| Reactivo | Qué hace |
| --- | --- |
| Solución salina | Diluye: baja el pico sin bajar la exposición total |
| Citrato de sodio | Tampón: corre el pH de la mezcla hacia 7 |
| Dimetilsulfóxido | Arrastra todo consigo; cruza cualquier barrera |
| Hialuronidasa | Dispersa la dosis en el sitio de inyección |
| **Ciclodextrina** | Hace soluble lo lipofílico: habilita la vía oral |
| **Liposomas pegilados** | Vida media larga y sesgo hacia un tejido |

### Lo que cambia en el motor

Nada estructural. Los reactivos ya declaran propiedades y no efectos, así que agregar 27 es llenar una tabla. Las dos excepciones: **potenciador** hay que implementarlo de verdad, y la **finasterida** solo funciona si los rasgos colaterales de la sección anterior existen.

## Empleados: de porcentajes a verbos

Los cuatro multiplicadores actuales se borran enteros. La regla nueva:

> ℹ️ Un empleado habilita **acciones que sin él no existían**. Si sacarlo del plantel solo cambia un número, el empleado está mal diseñado.

Seis roles, cuatro lugares en el plantel. Ahí recién hay una decisión.

| Rol | Sueldo | Qué te deja hacer |
| --- | --- | --- |
| Químico de síntesis | $38.000 | **Purificar un lote**: sube la pureza de un reactivo y corta sus subproductos. **Encargar fuera de catálogo**: mecasermina, folistatina y NGF solo existen si está él |
| Fisióloga | $42.000 | **Estudio completo**: convierte los rangos del sujeto en números exactos. **Biopsia** a mitad de tratamiento |
| Médico de guardia | $46.000 | **Intervenir en una crisis**, una vez por tratamiento. **Suspender el protocolo** a mitad y conservar lo que creció |
| Administrativa | $30.000 | **Negociar el plazo**: +10 días por −15% del pago. **Rechazar un encargo** sin perder prestigio. **Archivar** un expediente para bajar el calor |
| Técnico de cultivos | $26.000 | **Ensayo con tejido del sujeto real** en vez de tejido estándar. **Ensayo paralelo**: tres variantes de una |
| Gestor | $52.000 | **Cerrar un caso**: hace desaparecer el expediente de un sujeto muerto. Consigue sujetos sin papeles decentes |

### Los dos que cambian el juego

**La fisióloga convierte el monitor en información cara.** Sin ella, el monitor muestra *estimaciones con margen*: carga hepática “entre 38 y 52”. Con ella, el número exacto. Eso reencuadra toda la pantalla de informe: los datos dejan de ser un regalo y pasan a ser algo que compraste.

**El técnico de cultivos arregla el bucle central.** Hoy el ensayo en tejido usa un sujeto de referencia, así que el sujeto real siempre se desvía y el jugador no sabe cuánto. Con el técnico, el ensayo usa los parámetros del sujeto que vas a tratar. Por $26.000 al mes, pasás de adivinar a planificar.

### Nivel y carácter

Cada empleado tiene **nivel 1 a 3**, que sube cada tres contratos cumplidos mientras esté contratado. El nivel abarata y acelera sus acciones; nunca toca un número global.

Y al contratarlo se sortea **un rasgo de carácter**, visible antes de firmar:

- *Pide adelanto*: el primer mes cobra un 25% más
- *No trabaja con sujetos sin documentación*
- *Rápida pero descuidada*: sus acciones tardan la mitad y fallan una de cada siete
- *Metódico*: sus acciones tardan un día más y no fallan nunca
- *Tiene contactos*: desbloquea un reactivo extra
- *Se lleva mal con \[otro rol\]*: si ambos están en el plantel, los dos pierden un nivel

El último es el que hace que armar el plantel sea un rompecabezas y no una lista de compras.

## Sujetos que duran

Hoy el sujeto se marca como gastado y desaparece después de un tratamiento. Eso se borra. Un sujeto se queda en el laboratorio hasta que se muere, se va, o lo dejan inservible.

### Qué lo limita, entonces

Cuatro cosas, todas visibles en su ficha:

1. **La reserva no vuelve entera.** Cada tratamiento le deja daño residual: la reserva de cada órgano baja de forma permanente un 8% del pico de carga que alcanzó. Un sujeto al que exprimiste tres veces ya no aguanta nada.
2. **Los rasgos irreversibles se acumulan.** Después de dos encargos de cartílago, el sujeto tiene la cara cambiada y ya no sirve para ningún contrato con cláusula de discreción.
3. **Envejece.** Cada tratamiento son 30 días. Pasados los 55 años la sensibilidad a la señal empieza a caer.
4. **Firmó por una cantidad de tratamientos.** Tres, en general; uno los sin papeles. Pasado ese número hay que renegociar y el precio lo pone él.

### Por qué esto hace mejor al juego

Un sujeto deja de ser un insumo y pasa a ser **la inversión más cara del laboratorio**. El sujeto con vascularización 2 y depuración 3 que preparaste durante dos meses es el único con el que podés aceptar el encargo de memoria de trabajo que paga $900.000.

Y cuando se muere en la camilla, ya no pierde un renglón del historial: perdés dos meses de trabajo, el contrato en curso, y te queda un expediente abierto. Eso es lo que hacía falta para que la muerte de un sujeto signifique algo mecánicamente, y no solo en el texto.

### La ficha

La pantalla de sujetos pasa a mostrar, por cada uno: edad, procedencia, los tres multiplicadores, reserva actual **contra** reserva original, rasgos ya instalados con su etapa, tratamientos usados contra firmados, y el historial completo de lo que le hiciste.

## Decisiones durante el tratamiento

El monitor es la mejor pantalla del juego y es la única donde el jugador no puede hacer nada. Treinta días de datos excelentes para mirar pasar.

### Cómo funciona ahora

El tratamiento se detiene solo cuando pasa algo, muestra qué pasó y ofrece entre dos y cuatro opciones. El jugador elige y sigue corriendo.

| Evento | Cuándo | Opciones |
| --- | --- | --- |
| Un órgano va camino a la crisis | La carga proyectada supera la reserva | Seguir · Saltear la próxima toma · Inyectar protector (cuesta plata y un día) |
| El sujeto pide parar | Dolor acumulado alto | Seguir · Suspender · Analgesia, que suma carga nerviosa |
| Crisis en curso | La carga supera la reserva | Con médico: **intervenir**. Sin médico: mirar |
| Fractura | Masa muscular por encima de la densidad ósea | Suspender · Seguir y aceptar la lesión |
| Rasgo colateral asomando | El colateral llega a etapa 1 | Seguir · Agregar finasterida · Suspender |
| El cliente cambia de opinión | Día aleatorio, 1 de cada 5 contratos | Aceptar la cláusula nueva por más plata · Rechazar |
| Inspección | Con el expediente caliente | Esconder al sujeto · Dejar pasar · Sobornar |

**Suspender** siempre está disponible y siempre conserva lo que creció hasta ese día. Es la decisión más importante del juego: cobrar menos y que el sujeto siga vivo.

### Lo que hay que cambiar en el motor

Esta es la única parte del rediseño que toca el cálculo. Hoy `tratar()` corre los 30 días enteros y devuelve el registro completo.

Tiene que pasar a ser reanudable: `tratar(sujeto, plan, desdeDia, estado)`. Como el modelo es determinista y todo el estado vive en el objeto del sujeto, alcanza con partirlo en tramos y volver a entrar con el plan modificado. No cambia ni una fórmula, solo dónde empieza y termina el bucle.

> ⚠️ Los 21 tests actuales llaman a `tratar()` de corrido. La firma nueva tiene que mantener ese uso funcionando, o hay que reescribir las once pruebas de campaña.

## Contratos, prestigio y expediente

Cinco contratos fijos escritos a mano no alcanzan para 19 rasgos. Pasan a generarse.

### El tablero

Tres ofertas a la vez. Toms una y las otras siguen disponibles hasta que vencen. Cada oferta se arma con cuatro piezas: un **cliente**, un **rasgo objetivo** con su etapa, entre una y cinco **cláusulas**, y un **pago** calculado a partir de la dificultad real — umbral en UR, cuántas dependencias arrastra, cuántas cláusulas y qué tan corto es el plazo.

Que el pago salga de la dificultad y no de una tabla escrita a mano es lo que permite generar contratos sin que queden rotos.

### Los clientes importan

| Cliente | Qué quiere | Qué le da lo mismo | Calor |
| --- | --- | --- | --- |
| Taller u oficio | Rendimiento, ya | Que se note, los colaterales | Bajo |
| Clínica privada | Discreción total | El precio | Bajo |
| Equipo deportivo | Indetectable en análisis | Casi todo lo demás | Medio |
| Seguridad privada | Irreversible y resistente | El sujeto | Alto |
| Particular | Algo chico y barato | — | Ninguno |
| Grupo de investigación | Datos honestos, incluso de un fracaso | El resultado | Bajo |

El de investigación es el único que paga por un tratamiento fallido, siempre que el informe sea completo. Es la red de seguridad del jugador que se está fundiendo.

### Dos marcadores que tiran para lados opuestos

**Prestigio** sube al cumplir y baja al fallar o al rechazar una oferta. Abre los niveles de contrato: I es piel y pigmento, IV es memoria de trabajo y sistemas múltiples.

**Expediente** es el calor. Sube con cada sujeto muerto, con cada rasgo visible que nadie pidió y con cada sujeto sin papeles que entra al laboratorio. Alto, trae inspecciones, multas y clientes que dejan de llamar.

> ℹ️ La tensión central de la campaña: los contratos que mejor pagan son los que más calientan el expediente, y el calor se baja gastando plata o renunciando a trabajo. Una partida es la administración de esa curva.

## Modo sandbox

Este motor es, antes que un juego de gestión, un juguete químico muy bueno. El sandbox es la pantalla que lo admite.

Se entra desde la pantalla de título, como partida aparte. No comparte guardado con la campaña.

### Qué saca

Contratos, cláusulas, plazos, dinero, sueldos, calendario. No hay nada que cumplir ni nada que perder.

### Qué agrega

- **Todo desbloqueado**: los 38 reactivos, las seis vías, la guía de expresión sin costo.
- **Editor de sujeto**: los tres multiplicadores y la reserva de cada órgano a mano, con un botón de sujeto patrón para comparar contra algo fijo.
- **Resultado instantáneo**: los 30 días se calculan de una y el monitor queda disponible completo. Sin esperar, sin gastar días.
- **Comparador**: dos protocolos lado a lado, con la diferencia de cada número marcada. Es la herramienta que convierte el sandbox en laboratorio de verdad.
- **Cuaderno**: cada corrida queda guardada con su fórmula y su resultado, y se puede volver a cargar.
- **Barrido**: elegís un parámetro — dosis, tomas, pH, intervalo — y un rango, y el juego corre diez variantes y las grafica. Es cómo un jugador descubre solo que repartir la dosis baja el pico.

### Por qué vale la pena construirlo

Tres razones. Es la mejor manera de aprender el modelo, así que funciona de tutorial para la campaña. Es donde un jugador que ya terminó la campaña sigue jugando. Y es la herramienta de balanceo que necesitamos nosotros para afinar 19 rasgos y 38 reactivos sin volvernos locos.

## Interfaz

La barra de abajo se queda en cinco pestañas, porque es un teléfono. Lo nuevo entra por otro lado.

### El banco, con 38 reactivos

Seis familias plegables, cerradas por defecto salvo la que estás usando. El encabezado de cada una dice cuántos reactivos tiene y cuántos están activos: *Reguladores 14 · 2 en uso*.

Arriba de la lista, dos cosas nuevas: un buscador y una fila de fichas para **filtrar por tejido diana**. Tocar “músculo” deja ocho reactivos a la vista en vez de treinta y ocho.

### El vademécum

La pantalla que falta. No es una pestaña: es una hoja a pantalla completa, como el glosario pero grande, que se abre desde el nombre de un rasgo en el expediente, desde el banco y desde el glosario.

Por cada rasgo muestra dónde vive, con qué mecanismo se dispara, si necesita andamio, los cuatro umbrales en UR, de qué rasgos depende, con cuál pelea, y **qué reactivos llegan a su tejido**, calculado de las afinidades. Ese último dato hoy el jugador lo tiene que reconstruir a mano abriendo reactivo por reactivo.

### El monitor

Dos cambios. Los eventos interrumpen con una tarjeta de decisión. Y sin fisióloga, los números se muestran como rangos: *carga hepática 38 a 52* en vez de *44,1*. Que la precisión se compre cambia por completo cómo se lee esa pantalla.

### La oficina

Suma dos medidores arriba de todo, prestigio y expediente, y el plantel pasa a mostrar nivel, carácter y las acciones que cada empleado habilita, con su botón para usarlas.

### Casos

La primera pestaña pasa a tener dos estados: sin contrato activo muestra el tablero de tres ofertas; con contrato activo muestra el expediente como ahora.

## Plan de implementación

Seis etapas. Cada una deja el juego jugable y los tests en verde; ninguna depende de que la siguiente exista.

| # | Etapa | Qué toca | Riesgo |
| --- | --- | --- | --- |
| 1 | Contenido | `tissues.js`, `traits.js`, `reagents.js` + agrupar y filtrar en el banco + vademécum | Bajo: son tablas de datos |
| 2 | Sandbox | Pantalla nueva, comparador, barrido | Bajo, y nos da la herramienta de balanceo |
| 3 | Sistemas | Dependencias, antagonismos, colaterales, sinergias | Medio: capa nueva después de `simulate` |
| 4 | Sujetos y plantel | Sujetos persistentes, seis roles con acciones | Medio: cambia el formato de guardado |
| 5 | Motor reanudable | `tratar()` por tramos + eventos del monitor | **Alto**: es el único cambio en el cálculo |
| 6 | Campaña | Contratos procedurales, clientes, prestigio, expediente | Medio: hay que regenerar las pruebas |

### Hacer la etapa 1 primero, y el sandbox segundo

La etapa 1 sola ya multiplica por tres el juego y no toca una línea del motor. Y el sandbox conviene adelantarlo: afinar 19 rasgos y 38 reactivos a mano es inviable, y el barrido de parámetros es exactamente la herramienta que hace falta para eso. Construirlo antes de las etapas 3 a 6 nos ahorra el triple de trabajo después.

### Lo que se va a romper

- **Las once pruebas de campaña** afirman que los cinco contratos actuales se resuelven con ≥ 75% de éxito. Las dependencias de la etapa 3 los pueden volver imposibles. Hay que recalibrar los umbrales en UR contra el sandbox, no a ojo.
- **El mapa corporal** del monitor está dibujado a mano para 8 compartimentos. Con 14 hay que redibujarlo entero. Es la tarea visual más cara.
- **El guardado** cambia de forma en las etapas 4 y 6. Igual que con el salto de 1987 a 2030, hay que migrar las partidas viejas al cargar, no romperlas.
- **La pureza** ya está en el modelo y casi no se usa. La acción de purificar del químico la vuelve relevante; conviene revisar que el cálculo de subproductos la esté usando bien antes de cobrar por ella.

### Lo que queda sin decidir

- Si el jugador conoce los umbrales en UR de cada rasgo desde el principio, o los descubre tratando. Hoy los conoce. Esconderlos daría una progresión de conocimiento, pero choca con el pedido de mostrar más información sobre los elementos, no menos.
- Si la muerte de un sujeto termina la partida en algún caso, o siempre es solo calor y plata.
- Cuántos contratos dura una campaña y si tiene final.

## Corrección de fondo: partes y propiedades

Todo lo anterior tiene un error de diseño en la base, y conviene decirlo sin vueltas.

Un rasgo con nombre pegado a un tejido solo puede ir para un lado y solo existe donde alguien lo escribió. Por eso el juego sabe alargar falanges pero no acortarlas, sabe dar fuerza pero no quitarla, y sabe de dedos pero no de nariz, orejas ni lengua. Eso no es un catálogo incompleto: es el modelo mal planteado. Un modelo realista no tiene una lista de milagros, tiene un cuerpo y magnitudes que se mueven en las dos direcciones.

### Lo que reemplaza a los rasgos

Tres tablas en lugar de una.

**Piezas.** El cuerpo pasa a ser una lista de partes, cada una con la mezcla de tejidos que la compone y si viene de a pares. Nariz, orejas, lengua, mandíbula, cráneo, ojos, cuello, caja torácica, abdomen, columna, brazo, antebrazo, mano, dedos de la mano, muslo, pantorrilla, pie, dedos del pie — y las sistémicas, que no se pueden apuntar por separado: piel, corazón, hígado, riñón, médula, cerebro, lecho capilar, tejido adiposo. Las pares existen por izquierda y por derecha, así que el encargo del luthier es sobre su mano izquierda y no sobre “las manos”.

**Propiedades.** Seis magnitudes que cualquier pieza puede tener, si está hecha del tejido correspondiente:

| Propiedad | Qué mide | Vive en |
| --- | --- | --- |
| Tamaño | Longitud o volumen | cartílago, hueso, músculo, grasa |
| Dureza | Resistencia estructural | hueso, cartílago, dermis |
| Fuerza | Tensión que puede generar | músculo |
| Movilidad | Recorrido y velocidad | músculo, nervio, cartílago |
| Sensibilidad | Lo que siente | nervio |
| Irrigación | Sangre que le llega | vascular, hematopoyético |

Cada propiedad de cada pieza vale cero en una persona sin tratar, y se mueve de **−4 a +4**. Negativo es tan alcanzable como positivo: la nariz se achica, el dedo se acorta, el hueso se vuelve frágil, el músculo pierde tensión.

**Ejes.** Un reactivo ya no declara un mecanismo abstracto: declara sobre qué propiedad actúa y en qué dirección. El ácido retinoico es tamaño hacia arriba en cartílago; la colchicina es tamaño hacia abajo; la toxina botulínica es fuerza hacia abajo; el cortisol es tamaño hacia abajo en músculo y dureza hacia abajo en hueso. Un reactivo puede tener dos ejes: la adrenalina sube fuerza y movilidad a la vez.

> ℹ️ Esto es lo que arregla el problema de raíz. No hay que escribir “falanges acortadas” como rasgo nuevo: acortar es el mismo eje que alargar, con el signo al revés, y vale para cualquier pieza con cartílago.

### Dos asimetrías que el modelo tiene que respetar

Crecer necesita material y encoger no. El andamio sigue haciendo falta, pero solo para el lado positivo del tamaño; la colchicina no precisa que le des nada.

Y romper es más fácil que construir. Bajar dureza cuesta alrededor de la mitad de señal que subirla, porque deshacer una matriz mineralizada es más rápido que depositarla. Lo mismo con fuerza: atrofiar es barato, hipertrofiar es caro.

### Apuntar deja de ser abstracto

La guía de expresión y la vía ya no apuntan a un compartimento sino a **una pieza concreta**. “Intramuscular en el antebrazo izquierdo” quiere decir eso. Lo que se escapa a circulación afecta a todo lo demás en proporción a su composición, que es de donde salen los efectos no buscados: un regulador de cartílago inyectado en la mano también le toca la nariz y las orejas, porque están hechas de lo mismo.

### Lo que el jugador lee al final

De las propiedades de las piezas se calculan cinco lecturas de cuerpo entero, y cada una puede subir o bajar:

- **Fuerza** — tensión sumada, pesada por masa muscular de cada pieza
- **Destreza** — movilidad y sensibilidad de manos y dedos, penalizada por tamaño desviado
- **Movilidad** — recorrido general, penalizado por dureza baja y por volumen de más
- **Resistencia** — irrigación, médula y corazón
- **Notoriedad** — cuánto se le nota encima, de cada desvío por lo visible que sea esa pieza

Esas cinco son el informe que el cliente lee, y son lo que reemplaza a la lista de rasgos del expediente. Un contrato pide ahora “dedos de la mano izquierda, tamaño +2, sin que la notoriedad pase de 1”, y eso se entiende sin glosario.

### Qué cuesta

Es reescribir el centro del juego: desaparece `traits.js`, el motor cambia de qué lee y qué escribe, las cláusulas pasan a hablar de pieza y propiedad, y el mapa corporal pasa a ser la interfaz principal en vez de un dibujito. El catálogo de reactivos se conserva casi entero: cada uno gana un eje y algunos cambian de signo.

A cambio, de 18 rasgos escritos a mano se pasa a 26 piezas por 6 propiedades por 2 direcciones, y ninguna de esas combinaciones hubo que escribirla.

## El aparato y el tiempo compartido

Hasta acá una prueba se comía treinta días enteros: apretabas el botón y el calendario saltaba un mes con nada posible adentro. Eso no es un laboratorio, y convertía la mesa en una fila de uno.

**El tiempo avanza de a un día.** `avanzarDia()` mueve el calendario un día y hace avanzar adentro de él a todas las corridas en curso. `avanzarHasta()` sigue hasta que algo te necesita: una decisión, una corrida que termina, el alquiler del mes.

**Una corrida es un registro, no una pila de llamadas.** `G.corridas` guarda cada protocolo en curso con su sujeto, su mezcla, su vía, su estado y el contrato bajo el que arrancó. El motor ya era reanudable: `tratar` toma `opc.estado` y `opc.hasta` y avanza exactamente un día, así que una corrida se puede pausar, guardar, recargar y seguir. Hay pruebas que fijan que una corrida paso a paso termina donde la corrida entera, y que dos corridas alternadas no se contaminan.

**El plato corre acelerado; una persona no.** Un cultivo avanza 15 **ciclos** por día de calendario, así que sus treinta ciclos entran en los dos días que el ensayo siempre dijo que tardaba. El informe dice *ciclo*, nunca *día*: un ciclo es más o menos una hora y media de reactor. Una persona avanza un día por día.

**El límite real es la capacidad.** Dos bancadas de cultivo y una camilla al empezar, ambas comprables en la oficina. Un sujeto que ya está en tratamiento no puede arrancar otro.

**Una decisión frena su corrida, no las demás.** Cuando salta un evento, esa corrida queda esperando y el día no avanza hasta que respondas; todo lo demás se queda donde está. La insignia de Corridas es lo único que insiste.

### La PDA

La interfaz es el celular de la empresa. La pantalla de inicio es un escritorio de iconos sobre un fondo de papel cuadriculado, cada pantalla del juego es una aplicación, y el dock tiene el botón de inicio y nada más.

La ficción sostiene el diseño. La empresa es de mercado negro, así que el aparato se entrega *en lugar de* un rastro: sin señal, sin mensajería, sin ir al laboratorio. Tiene dos servicios propios: **Correo**, que trae el alta, los resultados y las inspecciones, y **Transferencias**, que trae el capital inicial y cada movimiento desde entonces. El primer mensaje que leés te pasa $250.000 y te aclara que es capital, no sueldo.

### La economía de arranque

|  | Antes | Ahora |
| --- | --- | --- |
| Capital inicial | $2.000.000 | $250.000 |
| Alquiler | $120.000 por mes | $60.000 por mes |

Un contrato de nivel I paga entre $180.000 y $250.000 contra una fórmula de $14.000 y un sujeto de $28.000 a $95.000, así que la primera entrega es la primera plata de verdad. Cuatro sueldos suman $182.000 por mes contra un colchón de $250.000, y por eso no hizo falta tocar nada más para que no contrates a todos el primer día.

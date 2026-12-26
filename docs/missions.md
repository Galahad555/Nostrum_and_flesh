# El banco de trabajos

Este documento es para escribir encargos. Está en castellano porque es el único
documento del proyecto que se lee mirando el juego: todo lo que hay acá tiene
que coincidir con lo que lee el jugador.

Los encargos están escritos a mano, uno por uno, en `src/data/jobs.js`. El
nivel y el pago **no** se escriben: salen de las cláusulas, en
`src/game/difficulty.js`. Un número escrito a mano al lado de un encargo
envejece mal — un dedo que antes costaba cinco veces más señal, un freno que se
movió — y el día que envejece, el juego le ofrece a alguien que recién empieza
algo que no puede hacer.

---

## Qué es un nivel

El nivel contesta una sola pregunta: **¿a quién se le ofrece esto?** Un
laboratorio nuevo recibe mandados; uno con nombre recibe encargos que nadie más
agarra. Lo que hace difícil a un trabajo no es la plata que paga ni lo feo que
suena: es lo que hay que hacerle al cuerpo.

| Nivel | Nombre | Qué pide | Ejemplo |
|---|---|---|---|
| **0** | Mandado | Una pieza, una propiedad, poca cantidad, nadie mirando | Alargar un meñique 3 mm |
| **I** | Simple | Una pieza, una cantidad en serio, una o dos condiciones fáciles | Piel más dura para la colada |
| **II** | Con condiciones | Pasa algún freno del cuerpo, o trae un límite de carga o de aspecto | Un centímetro de índice (la sangre de un dedo no alcanza) |
| **III** | Fino | Medida exacta, o varias piezas, o que no se le vea nada. Normalmente dos de las tres | El mismo dedo, pero el sujeto atiende al público |
| **IV** | Difícil | Varias piezas lejos, con discreción y techo de carga al mismo tiempo | Que una mano deje de servirle y nadie vea por qué |
| **V** | Casi imposible | Lejos de todo freno, varias piezas, sin tocar nada más, con el cuerpo entero bajo techo | Que no quede nada reconocible |

Hoy hay **20 encargos de cada nivel**: 120 en total. Una prueba falla si alguno
queda por debajo de 20.

---

## Cómo se calcula el nivel

`puntos(cl)` suma lo que cuesta cada cláusula y `nivelDe` lo parte en bandas.
Las bandas están calibradas contra los 120 encargos escritos: si se mueve una,
hay que revisar el banco entero, y la prueba avisa.

| Banda | Puntos |
|---|---|
| 0 | menos de 2,8 |
| I | 2,8 |
| II | 6,7 |
| III | 12 |
| IV | 22 |
| V | 38 |

### Lo que suma cada cosa

**El pedido** (`puntosObjetivo`). Lo que más pesa es *cuánto* se pide, no de
qué tamaño es la pieza: `0,85 × pasos^1,35`, más `√UR / 6` por la señal que hay
que meter. Un +4 es difícil en un dedo y en un muslo; el muslo sólo necesita un
vaso más grande. Después:

- **×1,25** si hay que construir (crecer necesita andamio; achicar no).
- **+3,2** si se pide crecimiento más allá de `HOLGURA` en una pieza que no
  tiene riego propio, **+2,0** si lo tiene: pasado ese punto hay que traer
  irrigación en la misma mezcla o no hay caso. **+0,8** más si tampoco tiene
  hueso que lo sostenga.
- **+2,0** si la medida es exacta y no un mínimo.
- **+1,2 por cada pieza extra**: hacer dos cosas a la vez no es hacer una cosa
  dos veces.

**Las condiciones** (`puntosClausula`):

| Cláusula | Suma |
|---|---|
| `sinVisibles` | 1,2 + 3,4 × lo visible que sea la pieza más visible del pedido |
| `notoriedad(m)` | (2,6 − m) × 2,2 |
| `exclusivo` | 4,2 — con 54 slots, no mover nada más es durísimo |
| `integridad(m)` | (80 − m) / 14 |
| `sinCrisis` | 1,0 |
| `cualidad(k, n)` | 1,4 + 1,6 × \|n\| |
| `plazo(d)` | 2,2 si d < 18 · 1,1 si d < 22 · 0,3 el resto |
| `reversible` | 0,6 |

### El pago

`pagoDe` = (55.000 + puntos × 34.000) × (1 + nivel × 0,07), redondeado a los
5.000. Nadie escribe un precio: sale de ahí. Hoy va de 85.000 por un mandado a
4.270.000 por el peor encargo del banco.

---

## Cómo se escribe un encargo

En `src/data/jobs.js`, con el helper `J`:

```js
J("n2-dedolargo", 2, "Consorcio Brandt (sin membrete)", 2,
  "Quieren el índice derecho un centímetro más largo. Un centímetro de dedo es " +
  "más de lo que la sangre de un dedo alimenta sola.",
  [CL.minimoReal("indice:d","tamano",1), CL.plazo(24)]),
```

1. **clave** — `n<nivel>-<algo>`, única en todo el banco.
2. **nivel que pretendés** — tu intención. Una prueba la compara con lo que dan
   las cláusulas y falla si no coinciden. Si no coinciden, está mal una de las
   dos: o el encargo no es lo que creías, o hay que cambiarle una cláusula. **No
   se arregla moviendo la banda.**
3. **cliente** — de los que ya existen, o uno nuevo si el encargo lo pide.
4. **calor** — cuánto expediente suma tomarlo. 0 para un oficio o una clínica,
   2 para deporte o un intermediario, 4 para los que no dan nombre.
5. **el texto** — una o dos frases, en argentino, desde el lado del cliente:
   qué quiere y por qué. Nunca cómo se hace.
6. **las cláusulas** — `CL.*`. Lo único que define el encargo.
7. **extras** — `{pagaFallo:1}` si pagan el informe aunque salga mal (los de
   investigación), `{pago:…}` sólo si hay una razón para pisar el cálculo.

### Cláusulas disponibles

- `minimo(slot, prop, pasos)` — "a +2 o más", "a −3 o menos".
- `minimoReal(slot, prop, medida)` — en lo que mide la pieza y sin techo:
  "alargar el índice 1 cm o más". Se chequea contra el cuerpo del sujeto, así
  que el mismo centímetro es más pasos en un dedo corto que en uno largo. Es la
  forma natural de pedir un mandado: el cliente no piensa en pasos.
- `objetivo(slot, prop, pasos)` — exacto, con la tolerancia de `TOL_OBJ`.
- `exclusivo(slot, prop)` — que no se mueva ninguna otra pieza de forma medible.
- `reversible(slot, prop)` — que vuelva solo al suspender.
- `sinVisibles([permitidos])` — que no se le note nada a simple vista, salvo lo
  que figure en la lista.
- `notoriedad(max)`, `integridad(max)`, `sinCrisis()`, `cualidad(k, min)`,
  `plazo(dia)`.

### Lo que el cuerpo no puede hacer

Una prueba lo verifica, pero conviene saberlo antes de escribir:

- Una propiedad existe en una pieza sólo si comparten tejido. **No hay
  sensibilidad en el muslo ni en la pantorrilla** (no tienen nervio ni dermis),
  **no hay irrigación en el cerebro** (es puro nervioso), no hay fuerza donde no
  hay músculo.
- **Los dedos de cartílago no tienen riego propio**: cualquier crecimiento de
  más de dos pasos necesita que la mezcla traiga irrigación. Por eso "un
  centímetro de dedo" es nivel II y no nivel 0.
- **Lo que se pide tiene que poder ganarse.** Antes de dar por cerrado un
  encargo de nivel III o más, conviene correrlo: `tests/campaign.test.js` tiene
  el patrón, y los cinco encargos que enseñan el juego están ahí con el
  protocolo con el que se ganan, probados contra 400 sujetos distintos.

---

## Cómo se ofrecen

`bandaOfrecida(prestigio)` devuelve **dos niveles**: el del laboratorio y el de
abajo. Un laboratorio nuevo ve 0 y I; uno de 95 de prestigio ve IV y V, y ya
nadie le ofrece mandados. Las bandas abren en 8, 20, 42, 66 y 88 de prestigio.
`reponerOfertas` saca tres al azar de esas dos bandas, sin repetir los ya
tomados (`G.usados` guarda la clave del trabajo además del código). Cuando se
terminan los 120, el generador de `contracts.js` sigue fabricando con las
mismas piezas.

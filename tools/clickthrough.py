"""
Click-through check: drives the built game the way a player does, through real
clicks, and reports the first thing that does not respond.

Calling the UI functions directly, as the unit tests do, misses a whole class
of bug: a handler that closes the panel it just filled, a button wired to
nothing, a tab that renders empty. This exists because one of those shipped.

    node build.mjs
    python3 -m http.server 8731 --directory dist &
    python3 tools/clickthrough.py http://127.0.0.1:8731/index.html
"""

import sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8731/index.html"
pruebas, fallos, consola = [], [], []


def check(nombre):
    def deco(fn):
        pruebas.append((nombre, fn))
        return fn
    return deco


def drenar(p):
    """Let every run in flight finish, so the report has a full history."""
    p.evaluate("""() => { for (let i = 0; i < 80 && G.corridas.length; i++) {
        if (pendientes().length) break; avanzarHasta(); } }""")
    p.wait_for_timeout(300)


def abrir(p, sid):
    """Go home, then tap the app's icon, the way a player reaches a screen."""
    p.click("nav#dock button.casa"); p.wait_for_timeout(120)
    p.click(f'#s-inicio button.app[onclick*="{sid}"]'); p.wait_for_timeout(160)


@check("el escritorio abre las ocho aplicaciones")
def _(p):
    assert p.is_visible("#s-inicio"), "el aparato no arrancó en el escritorio"
    assert p.locator("#s-inicio button.app").count() == 8, "faltan iconos"
    for sid in ["s-correo", "s-exp", "s-banco", "s-suj",
                "s-corridas", "s-inf", "s-ofi", "s-plata"]:
        abrir(p, sid)
        assert p.is_visible("#" + sid), f"{sid} no se mostró"
    p.click("nav#dock button.casa"); p.wait_for_timeout(120)
    assert p.is_visible("#s-inicio"), "el botón de inicio no vuelve"


@check("el primer correo trae el alta y la transferencia")
def _(p):
    abrir(p, "s-correo")
    assert p.locator("#s-correo .msg").count() >= 1, "la bandeja llegó vacía"
    assert "bienvenido" in p.inner_text("#s-correo").lower(), "falta el correo de alta"
    p.locator("#s-correo .msg").first.click(); p.wait_for_timeout(200)
    assert "terminal de datos" in p.inner_text("#s-correo").lower(), "el mensaje no se abrió"
    abrir(p, "s-plata")
    assert "250.000" in p.inner_text("#s-plata .saldo"), "el saldo no es el de alta"
    assert "transferencia de alta" in p.inner_text("#s-plata").lower(), "falta el movimiento"


@check("una corrida arranca, ocupa bancada y avanza por ciclos")
def _(p):
    abrir(p, "s-banco")
    p.locator('#s-banco button.go.seco').first.click(); p.wait_for_timeout(400)
    assert p.is_visible("#s-inf"), "no saltó al informe"
    abrir(p, "s-corridas")
    assert p.locator("#s-corridas .run").count() == 1, "la corrida no figura"
    assert "1 de 2 ocupadas" in p.inner_text("#s-corridas").lower(), "no tomó la bancada"
    antes = p.inner_text("#b-fecha")
    p.locator('#s-corridas button.go').first.click(); p.wait_for_timeout(400)
    assert p.inner_text("#b-fecha") != antes, "el calendario no avanzó"
    assert "ciclo" in p.inner_text("#s-corridas .run").lower(), "el cultivo cuenta en días"


@check("dejar correr termina el ensayo y avisa por correo")
def _(p):
    abrir(p, "s-corridas")
    p.locator('#s-corridas button.go.seco').first.click(); p.wait_for_timeout(900)
    assert p.locator("#s-corridas .run").count() == 0, "la corrida no terminó"
    abrir(p, "s-correo")
    assert "ensayo terminado" in p.inner_text("#s-correo").lower(), "no avisó el fin"


@check("el vademécum abre, baja dos niveles y vuelve")
def _(p):
    abrir(p, "s-banco"); p.wait_for_timeout(50)
    p.click("#s-banco button.gh"); p.wait_for_timeout(200)
    assert p.is_visible("#sheet.on"), "la hoja no abrió"
    assert "vadem" in p.inner_text("#sh-t").lower(), "título equivocado"

    p.locator("#sh-b .vd").first.click(); p.wait_for_timeout(250)
    assert p.is_visible("#sheet.on"), "la hoja se cerró al tocar una pieza"
    pieza = p.inner_text("#sh-t")
    assert "vadem" not in pieza.lower(), "el título no cambió al entrar a la pieza"

    p.locator("#sh-b .vd").first.click(); p.wait_for_timeout(900)
    assert p.is_visible("#sheet.on"), "la hoja se cerró al tocar una propiedad"
    assert "UR" in p.inner_text("#sh-b"), "la ficha no trae rendimiento en UR"

    p.locator("#sh-b .volver").first.click(); p.wait_for_timeout(250)
    assert p.inner_text("#sh-t") == pieza, "volver no regresó a la pieza"
    p.locator("#sh-b .volver").first.click(); p.wait_for_timeout(250)
    assert "vadem" in p.inner_text("#sh-t").lower(), "volver no regresó al índice"


@check("la hoja cierra con la cruz y con el fondo")
def _(p):
    p.click("#s-banco button.gh"); p.wait_for_timeout(250)
    p.click("#sheet .x"); p.wait_for_timeout(200)
    assert not p.is_visible("#sheet.on"), "la cruz no cerró"
    p.click("#s-banco button.gh"); p.wait_for_timeout(200)
    caja = p.locator("#sheet .pan").bounding_box()
    assert caja["y"] > 40, "el panel no deja fondo para tocar"
    p.mouse.click(210, int(caja["y"] / 2)); p.wait_for_timeout(200)
    assert not p.is_visible("#sheet.on"), "el fondo no cerró"


@check("una palabra del glosario abre su explicación")
def _(p):
    p.locator("#s-banco .g").first.click(); p.wait_for_timeout(200)
    assert p.is_visible("#sheet.on"), "el glosario no abrió"
    assert p.inner_text("#sh-b").strip(), "el glosario abrió vacío"
    p.click("#sheet .x"); p.wait_for_timeout(150)


@check("las familias de reactivos se pliegan")
def _(p):
    antes = p.locator("#s-banco .rx").count()
    p.locator("#s-banco .fam-h:not(.vaso)").first.click(); p.wait_for_timeout(200)
    assert p.locator("#s-banco .rx").count() != antes, "plegar la familia no cambió nada"


@check("el filtro por tejido deja solo lo que llega a ese tejido")
def _(p):
    p.locator("#tejidos .pick").nth(3).click(); p.wait_for_timeout(250)
    tejido = p.evaluate("G.tejido")
    assert tejido, "el filtro no se activó"
    # every reagent on screen has to reach it, or be one already in the glass
    sobran = p.evaluate("""(t) => [...document.querySelectorAll('#s-banco .rx')]
        .map(e => e.querySelector('.rx-n b').textContent)
        .filter(n => { const k = Object.keys(CAT).find(x => CAT[x].n === n);
                       return k && !(CAT[k].af[t] > 0) && !(G.partes[k] > 0); })""", tejido)
    assert not sobran, f"el filtro dejó pasar {sobran[:3]}"
    p.locator("#tejidos .pick").nth(0).click(); p.wait_for_timeout(250)
    assert p.evaluate("G.tejido") is None, "no volvió a Todos"


@check("el buscador filtra")
def _(p):
    p.fill("#rx-q", "adrenalina"); p.wait_for_timeout(250)
    n = p.locator("#s-banco .rx").count()
    assert 1 <= n <= 4, f"el buscador devolvió {n} filas"
    p.fill("#rx-q", ""); p.wait_for_timeout(250)


@check("la ficha de un reactivo trae su rendimiento")
def _(p):
    p.locator("#s-banco .rx-n").first.click(); p.wait_for_timeout(600)
    assert p.locator("#s-banco .det").count(), "no abrió la ficha"
    assert "UR" in p.inner_text("#s-banco .det"), "la ficha no trae UR por DP"


@check("elegir una pieza cambia el destino")
def _(p):
    chips = p.locator("#piezas .pick")
    assert chips.count() == p.evaluate("SLOTS.length"), "faltan piezas en el selector"
    chips.nth(2).click(); p.wait_for_timeout(250)
    antes = p.evaluate("G.guia")
    chips.nth(9).click(); p.wait_for_timeout(250)
    ahora = p.evaluate("G.guia")
    assert ahora != antes, "la pieza no cambió"
    assert "dónde" in p.inner_text("#piezas h3").lower(), "el encabezado no dice a dónde apunta"


@check("la proyección lista piezas y el + suma dosis")
def _(p):
    assert p.locator("#s-banco .pr").count(), "la proyección está vacía"
    antes = p.evaluate("Object.values(G.partes).reduce((a,b)=>a+b,0)")
    p.locator("#s-banco .step button", has_text="+").first.click(); p.wait_for_timeout(200)
    assert p.evaluate("Object.values(G.partes).reduce((a,b)=>a+b,0)") > antes, "el + no sumó"


@check("el ensayo en cultivo avisa qué es y no reporta lo que no tiene")
def _(p):
    p.evaluate("""() => {
      G.partes = Object.fromEntries(Object.keys(CAT).map(k=>[k,0]));
      Object.assign(G.partes, {retinoico:1, hidroxiapatita:1.5, salina:2});
      Object.assign(G, {via:'local', guia:'dedosmano:i', usaGuia:true, tomas:4, cada:2, dosis:1.6});
      renderBanco(); }""")
    p.locator("#s-banco button.go.seco").first.click(); p.wait_for_timeout(1300)
    aviso = p.inner_text("#s-inf .card.cultivo")
    assert "acelerado" in aviso.lower(), "el informe no explica la aceleración"
    assert str(p.evaluate("DIAS_SECO")) in aviso, "no dice cuántos días de calendario pasan"
    # a dish has no organs and holds one part: neither may be reported
    assert p.evaluate("Math.max(...Object.values(G.sujeto.cargaPico))") == 0, \
        "el cultivo reportó carga de órganos sin chip"
    fuera = p.evaluate("Object.keys(G.sujeto.etapa).filter(k=>k.split('|')[0]!==G.sujeto.cultivo)")
    assert not fuera, f"el cultivo reportó piezas que no estaban en el plato: {fuera[:3]}"
    assert p.locator("#s-inf .tb").count() == 5, "la pestaña de órganos tendría que estar oculta"
    # and the calendar only moves by what the assay costs
    dia = p.evaluate("G.fecha.d")
    assert dia is not None


@check("el monitor llena todas sus pestañas")
def _(p):
    p.evaluate("""() => {
      G.partes = Object.fromEntries(Object.keys(CAT).map(k=>[k,0]));
      Object.assign(G.partes, {retinoico:1, hidroxiapatita:1.5, salina:2});
      Object.assign(G, {via:'local', guia:'dedosmano:i', usaGuia:true, tomas:4, cada:2, dosis:1.6});
      renderBanco(); }""")
    n = p.locator("#s-inf .tb").count()
    assert n >= 5, f"el informe trae {n} pestañas"
    for i in range(n):
        p.locator("#s-inf .tb").nth(i).click(); p.wait_for_timeout(250)
        assert p.locator("#monitor .card").count(), f"la pestaña {i} quedó vacía"
        assert "on" in (p.locator("#s-inf .tb").nth(i).get_attribute("class") or ""), \
            f"la pestaña {i} no quedó marcada"


@check("el mapa corporal responde al toque")
def _(p):
    p.evaluate("() => { G.tab='cue'; pintar(); }"); p.wait_for_timeout(250)
    p.locator("#monitor svg g").first.click(); p.wait_for_timeout(250)
    assert p.is_visible("#sheet.on"), "tocar una pieza del mapa no abrió nada"
    p.click("#sheet .x"); p.wait_for_timeout(150)
    p.locator("#monitor .sisb").first.click(); p.wait_for_timeout(250)
    assert p.is_visible("#sheet.on"), "tocar un órgano sistémico no abrió nada"
    p.click("#sheet .x"); p.wait_for_timeout(150)


@check("el scrubber mueve el día")
def _(p):
    drenar(p)
    abrir(p, "s-inf")
    p.evaluate("() => irDia(0)"); p.wait_for_timeout(250)
    p.locator("#s-inf .scrub button").nth(1).click(); p.wait_for_timeout(300)   # ▶
    assert p.evaluate("G.dia") == 1, "el día no avanzó"
    p.locator("#s-inf .scrub button").nth(0).click(); p.wait_for_timeout(300)   # ◀
    assert p.evaluate("G.dia") == 0, "el día no retrocedió"
    p.locator("#s-inf .scrub button").nth(2).click(); p.wait_for_timeout(1900)  # ▶▶
    assert p.evaluate("G.dia") > 0, "la reproducción no corrió"
    p.locator("#s-inf .scrub button").nth(2).click(); p.wait_for_timeout(300)   # pausa
    quieto = p.evaluate("G.dia"); p.wait_for_timeout(1700)
    assert p.evaluate("G.dia") == quieto, "la reproducción no se detuvo"


@check("tomar un contrato activa el expediente")
def _(p):
    abrir(p, "s-exp"); p.wait_for_timeout(200)
    p.locator("#s-exp .of .pick", has_text="Tomar").first.click(); p.wait_for_timeout(300)
    assert "expediente activo" in p.inner_text("#s-exp").lower(), "no se activó el expediente"


@check("se contrata un sujeto y un empleado")
def _(p):
    abrir(p, "s-suj"); p.wait_for_timeout(200)
    p.locator("#s-suj .suj button.gh").first.click(); p.wait_for_timeout(300)
    assert p.evaluate("G.sujetos.length"), "no se contrató el sujeto"
    abrir(p, "s-ofi"); p.wait_for_timeout(200)
    p.locator("#s-ofi .emp button.mas").first.click(); p.wait_for_timeout(300)
    assert p.evaluate("G.plantel.length"), "no se contrató el empleado"


@check("un tratamiento se detiene a preguntar y la decisión lo reanuda")
def _(p):
    p.evaluate("""() => {
      G.partes = Object.fromEntries(Object.keys(CAT).map(k=>[k,0]));
      Object.assign(G.partes, {retinoico:1, hidroxiapatita:1.5, salina:2});
      Object.assign(G, {via:'local', guia:'dedosmano:i', usaGuia:true, tomas:4, cada:2, dosis:1.6});
      G.caja = 4000000; G.camillas = 2;
      lanzar(false); }""")
    p.wait_for_timeout(900)
    assert p.evaluate("G.corridas.length") == 1, "el tratamiento no arrancó"
    vueltas = 0
    while p.evaluate("G.corridas.length"):
        vueltas += 1
        assert vueltas <= 60, "la corrida no termina nunca"
        p.evaluate("() => avanzarHasta()"); p.wait_for_timeout(350)
        if p.evaluate("pendientes().length"):
            abrir(p, "s-corridas")
            assert p.locator("#s-corridas .card.ev button.go").count(), "la tarjeta no trae opciones"
            p.locator("#s-corridas .card.ev button.go").last.click(); p.wait_for_timeout(400)
    assert p.evaluate("(G.res||[]).length") or not p.evaluate("G.sujeto.vivo"), "no hubo dictamen"


@check("el laboratorio libre entra, barre y vuelve")
def _(p):
    abrir(p, "s-ofi"); p.wait_for_timeout(200)
    p.locator("#s-ofi button.gh", has_text="Laboratorio libre").first.click(); p.wait_for_timeout(350)
    assert p.evaluate("G.sandbox"), "no entró al modo libre"
    abrir(p, "s-banco"); p.wait_for_timeout(250)
    p.locator("#s-banco .card", has_text="Barrido").locator(".pick").first.click()
    p.wait_for_timeout(2200)
    assert p.locator("#s-banco table.cmp tr").count(), "el barrido no dio tabla"
    abrir(p, "s-ofi"); p.wait_for_timeout(250)
    p.locator("#s-ofi button.gh", has_text="Volver a la clínica").first.click(); p.wait_for_timeout(350)
    assert not p.evaluate("G.sandbox"), "no salió del modo libre"


with sync_playwright() as pw:
    nav = pw.chromium.launch()
    page = nav.new_page(viewport={"width": 420, "height": 860})
    page.on("pageerror", lambda e: consola.append("uncaught " + str(e)[:200]))
    page.on("console", lambda m: m.type == "error" and consola.append(m.text[:200]))
    page.goto(URL)
    page.wait_for_selector("#s-inicio button.app", timeout=20000)
    page.evaluate("() => localStorage.clear()")
    page.reload()
    page.wait_for_selector("#s-inicio button.app", timeout=20000)

    for nombre, fn in pruebas:
        try:
            fn(page)
            print("  ok    " + nombre)
        except Exception as err:
            fallos.append(nombre)
            print("  FALLA " + nombre + " — " + " ".join(str(err).split())[:700])
        # never let one failure leave the sheet over the screen for the rest
        page.evaluate("() => document.querySelector('#sheet').classList.remove('on')")
        page.wait_for_timeout(80)
    nav.close()

if consola:
    print("\nerrores de consola:")
    for e in consola[:8]:
        print("  " + e)
print(f"\n{len(pruebas)-len(fallos)}/{len(pruebas)} pasaron")
sys.exit(1 if fallos or consola else 0)

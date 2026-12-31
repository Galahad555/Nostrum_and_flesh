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


LISTA = """G.partes = Object.fromEntries(Object.keys(CAT).map(k=>[k,0]));
  Object.assign(G.partes, {retinoico:1, hidroxiapatita:1.5, salina:2});
  Object.assign(G, {via:'local', guia:'indice:i', usaGuia:true, tomas:4, cada:2, dosis:0.5});"""

# the active contract (MR-0912) asks for the little finger: aim there, with one digit's dose
PEDIDO = """G.partes = Object.fromEntries(Object.keys(CAT).map(k=>[k,0]));
  Object.assign(G.partes, {retinoico:1, hidroxiapatita:1.5, salina:2});
  Object.assign(G, {via:'local', guia:'menique:i', usaGuia:true, tomas:4, cada:2, dosis:0.35});"""


def saltar_apertura(p):
    """Tap through the opening the way a new player does."""
    p.locator("#intro button", has_text="Empezar").click()
    p.locator("#intro button", has_text="Seguir").click()
    p.locator("#intro button", has_text="Bajar al").click()


def abrir(p, sid):
    """Go home, then tap the app's icon, the way a player reaches a screen."""
    if p.locator("nav#dock button.casa").count():
        p.click("nav#dock button.casa"); p.wait_for_timeout(80)
    p.click(f'#s-inicio button.app[onclick*="{sid}"]'); p.wait_for_timeout(120)


def paso(p, n):
    """Open one of the bench's four steps."""
    p.locator("#fija .tb").nth(n).click(); p.wait_for_timeout(120)


def sin_corte(p, donde):
    """Nothing may need a sideways scroll, nor be cut by its own box."""
    malos = p.evaluate("""() => {
      const out = [];
      if (document.documentElement.scrollWidth > innerWidth) out.push('la página entera');
      for (const e of document.querySelectorAll('section.on *, #fija.on *, #dock *')) {
        const r = e.getBoundingClientRect(); if (!r.width) continue;
        if (r.right > innerWidth + 1) out.push('sale: ' + e.textContent.trim().slice(0, 30));
        if (e.matches('button, .tb') && e.scrollWidth > e.clientWidth + 1) out.push('corta: ' + e.textContent.trim().slice(0, 30));
      } return out.slice(0, 4); }""")
    assert not malos, f"{donde}: {malos}"


def terminar(p):
    """Finish everything in flight, answering 'carry on' to every question."""
    for _ in range(80):
        if not p.evaluate("G.corridas.length"):
            return
        if p.locator("nav#dock .alerta").count():
            p.click("nav#dock .alerta"); p.wait_for_timeout(60)
            p.locator("#s-inf .card.ev button.go").last.click()
        else:
            if not p.locator("nav#dock .dia").count():
                abrir(p, "s-pruebas")
            p.locator("nav#dock .dia").nth(1).click()
        p.wait_for_timeout(60)
    raise AssertionError("las pruebas no terminan nunca")


@check("la apertura se ve una sola vez y guarda el apodo")
def _(p):
    assert p.is_visible("#intro .escena"), "no hay apertura"
    sin_corte(p, "apertura")
    p.locator("#intro button", has_text="Empezar").click()
    p.locator("#intro button", has_text="Seguir").click()
    p.fill("#intro-nombre", "Vera")
    p.locator("#intro button", has_text="Bajar al").click()
    p.reload(); p.wait_for_selector("#s-inicio button.app")
    assert not p.is_visible("#intro"), "la apertura volvió a salir"
    assert p.evaluate("G.lab.nombre") == "Vera", "no guardó el apodo"
    assert p.is_visible("#s-inicio .escena"), "el inicio no dibuja el laboratorio"


@check("una partida anterior a la campaña puede seguir o empezarla, avisando que borra")
def _(p):
    p.evaluate("() => { G.lab = nuevoLab(true); G.intro = 0; guardar(); }")
    p.reload(); p.wait_for_selector("#intro.on")
    p.locator("#intro button", has_text="Arrancar desde el sótano").click()
    assert "No se puede deshacer" in p.inner_text("#sh-b"), "borra sin avisar"
    p.evaluate("cerrarG()")
    p.locator("#intro button", has_text="Seguir como estaba").click()
    assert p.evaluate("G.lab.veterano") and not p.is_visible("#intro"), "no conservó la partida"
    p.evaluate("() => { G.lab = nuevoLab(); guardar(); renderInicio(); }")


@check("el escritorio abre las ocho aplicaciones y entra sin deslizar")
def _(p):
    assert p.is_visible("#s-inicio"), "el aparato no arrancó en el escritorio"
    assert p.locator("#s-inicio button.app").count() == 9, "faltan iconos"
    alto = p.evaluate("document.documentElement.scrollHeight - innerHeight")
    assert alto <= 1, f"el inicio desliza {alto}px"
    for sid in ["s-correo", "s-exp", "s-banco", "s-suj", "s-pruebas", "s-ofi", "s-plata", "s-lab"]:
        abrir(p, sid)
        assert p.is_visible("#" + sid), f"{sid} no se mostró"
        sin_corte(p, sid)
    p.click("nav#dock button.casa"); p.wait_for_timeout(100)
    assert p.is_visible("#s-inicio"), "el botón de inicio no vuelve"


@check("los chequeos que siguen juegan con todo desbloqueado")
def _(p):
    p.evaluate("() => { G.lab = nuevoLab(true); guardar(); }")


@check("los avisos automáticos no llenan el correo, y abrirlo limpia el contador")
def _(p):
    p.evaluate("() => { avisar('Pago acreditado','Entraron $1.','bueno'); escribir('Carta','Hola.','aviso','Ray'); ir('s-inicio'); }")
    assert p.evaluate("!G.correo.some(m => m.asunto === 'Pago acreditado') && sinLeer() >= 1"), "se fue al correo"
    assert "pago acreditado" in p.inner_text("#s-inicio").lower(), "no quedó en avisos"
    p.locator("#avisos button").first.click()
    p.evaluate("ir('s-correo')"); p.evaluate("ir('s-inicio')")
    assert p.evaluate("sinLeer()") == 0, "el contador no se limpió"
    p.evaluate("() => { G.correo = G.correo.filter(m => m.asunto !== 'Carta'); document.getElementById('avisos').innerHTML=''; }")


@check("el primer correo trae el alta y la transferencia")
def _(p):
    abrir(p, "s-correo")
    assert "bienvenido" in p.inner_text("#s-correo").lower(), "falta el correo de alta"
    p.locator("#s-correo .msg").first.click(); p.wait_for_timeout(150)
    assert "terminal de datos" in p.inner_text("#s-correo").lower(), "el mensaje no se abrió"
    abrir(p, "s-plata")
    assert "250.000" in p.inner_text("#s-plata .saldo"), "el saldo no es el de alta"
    assert "transferencia de alta" in p.inner_text("#s-plata").lower(), "falta el movimiento"


@check("lanzar deja en la lista, sin abrir otra cosa, y se ven todas juntas")
def _(p):
    for n, pieza in enumerate(["Índice", "Nariz"], 1):
        abrir(p, "s-banco"); paso(p, 0)
        p.locator("#piezas .pick", has_text=pieza).first.click()
        paso(p, 3)
        p.locator("#s-banco button.go").first.click(); p.wait_for_timeout(200)
        assert p.is_visible("#s-pruebas"), "lanzar no dejó en la lista de pruebas"
        assert p.locator("#s-pruebas .run").count() == n, "la prueba no figura"
        assert p.locator("#s-pruebas .run.recien").count() == 1, "no se marca la recién lanzada"
    assert p.locator("#s-pruebas .lugar").count() == 1, "tendría que quedar solo la camilla libre"
    p.click("nav#dock button.casa"); p.wait_for_timeout(80)
    assert p.locator("#s-inicio .run").count() == 2, "el inicio no muestra las dos"


@check("se entra a cada prueba y se pasa de una a otra desde el informe")
def _(p):
    p.locator("#s-inicio .run").nth(0).click(); p.wait_for_timeout(120)
    assert "ndice" in p.inner_text("#s-inf .card h3"), "abrió otra prueba"
    assert p.locator("#s-inf .conmuta .pick").count() == 2, "falta el conmutador"
    p.locator("#s-inf .conmuta .pick").nth(1).click(); p.wait_for_timeout(120)
    assert "Nariz" in p.inner_text("#s-inf .card h3"), "el conmutador no cambió de prueba"
    antes = p.inner_text("#b-fecha")
    p.locator("nav#dock .dia").first.click(); p.wait_for_timeout(150)
    assert p.inner_text("#b-fecha") != antes, "el calendario no avanzó"
    assert "Nariz" in p.inner_text("#s-inf .card h3"), "pasar un día cambió de prueba"
    assert p.evaluate("G.dia") == p.evaluate("G.sujeto.historia.length-1"), "el informe quedó en un día viejo"
    assert "ciclo" in p.inner_text("#s-inf .registro").lower(), "el cultivo cuenta en días"


@check("las pruebas terminan, quedan en la lista y avisan sin cambiar de pantalla")
def _(p):
    p.click("nav#dock .atras"); p.wait_for_timeout(80)
    terminar(p)
    assert p.is_visible("#s-pruebas"), "terminar una prueba cambió de pantalla"
    assert p.locator("#s-pruebas .hist.nueva").count() == 2, "no se marcan las nuevas"
    p.locator("#s-pruebas .hist").first.click(); p.wait_for_timeout(120)
    p.click("nav#dock .atras"); p.wait_for_timeout(80)
    assert p.locator("#s-pruebas .hist.nueva").count() == 1, "abrirla no la marcó como vista"
    p.evaluate("ir('s-inicio')")
    assert "cultivo terminado" in p.inner_text("#s-inicio").lower(), "no avisó el fin"


@check("el informe de un cultivo dice qué es y no muestra lo que no tiene")
def _(p):
    abrir(p, "s-pruebas"); p.locator("#s-pruebas .hist").first.click(); p.wait_for_timeout(120)
    tabs = p.locator("#s-inf .tb").all_inner_texts()
    assert tabs == ["Registro", "Cuerpo", "Medidas", "Sustancias"], f"pestañas de más: {tabs}"
    p.locator("#s-inf .aviso-c .g").click(); p.wait_for_timeout(120)
    assert "acelerado" in p.inner_text("#sh-b").lower(), "no explica la aceleración"
    p.click("#sheet .x")
    assert p.evaluate("Math.max(...Object.values(G.sujeto.cargaPico))") == 0, "reportó carga sin chip"
    fuera = p.evaluate("Object.keys(G.sujeto.etapa).filter(k=>k.split('|')[0]!==G.sujeto.cultivo)")
    assert not fuera, f"reportó piezas que no estaban en el plato: {fuera[:3]}"


@check("el vademécum abre, baja dos niveles y vuelve")
def _(p):
    abrir(p, "s-banco"); paso(p, 1)
    p.locator("#s-banco button.gh", has_text="Vadem").click(); p.wait_for_timeout(150)
    p.locator("#sh-b .vd").first.click(); p.wait_for_timeout(200)
    assert p.is_visible("#sheet.on"), "la hoja se cerró al tocar una pieza"
    pieza = p.inner_text("#sh-t")
    assert "vadem" not in pieza.lower(), "el título no cambió al entrar a la pieza"
    p.locator("#sh-b .vd").first.click(); p.wait_for_timeout(700)
    assert "UR" in p.inner_text("#sh-b"), "la ficha no trae rendimiento en UR"
    p.locator("#sh-b .volver").first.click(); p.wait_for_timeout(150)
    assert p.inner_text("#sh-t") == pieza, "volver no regresó a la pieza"
    p.click("#sheet .x"); p.wait_for_timeout(100)
    assert not p.is_visible("#sheet.on"), "la cruz no cerró"


@check("la hoja cierra con el fondo y el glosario abre su explicación")
def _(p):
    p.locator("#s-banco .g").first.click(); p.wait_for_timeout(120)
    assert p.inner_text("#sh-b").strip(), "el glosario abrió vacío"
    caja = p.locator("#sheet .pan").bounding_box()
    p.mouse.click(180, int(caja["y"] / 2)); p.wait_for_timeout(120)
    assert not p.is_visible("#sheet.on"), "el fondo no cerró"


@check("el estante se pliega, filtra por tejido y busca sin perder el foco")
def _(p):
    p.evaluate("() => { G.guia = 'mano:i'; renderBanco(); }")
    antes = p.locator("#estante .rx").count()
    p.locator("#estante .fam-h").first.click(); p.wait_for_timeout(100)
    assert p.locator("#estante .rx").count() != antes, "desplegar la familia no cambió nada"
    p.select_option("#tejidos", index=3); p.wait_for_timeout(120)
    sobran = p.evaluate("""() => [...document.querySelectorAll('#estante .rx-n b')].map(e => e.textContent)
        .filter(n => { const k = Object.keys(CAT).find(x => CAT[x].n === n); return !(CAT[k].af[G.tejido] > 0); })""")
    assert not sobran, f"el filtro dejó pasar {sobran[:3]}"
    p.select_option("#tejidos", index=0)
    p.click("#rx-q"); p.keyboard.type("adrena", delay=20); p.wait_for_timeout(100)
    assert p.input_value("#rx-q") == "adrena", "escribir en el buscador pierde letras"
    assert 1 <= p.locator("#estante .rx").count() <= 4, "el buscador no filtró"
    p.locator("#estante .rx-n").first.click(); p.wait_for_timeout(500)
    assert "UR" in p.inner_text("#s-banco .det"), "la ficha no trae UR por DP"
    p.locator("#estante .rx .sumar").first.click(); p.wait_for_timeout(120)
    assert "Adrenalina" in p.inner_text("#vaso"), "agregar no lo puso en el vaso"
    p.locator("#vaso .rx", has_text="Adrenalina").locator(".quitar").click(); p.wait_for_timeout(100)
    assert "Adrenalina" not in p.inner_text("#vaso"), "la cruz no lo sacó del vaso"


@check("los deslizadores se arrastran de punta a punta")
def _(p):
    """The old screen redrew itself under the finger: drags died on step one."""
    def arrastrar(sel, leer):
        c = p.locator(sel); c.evaluate("e => e.scrollIntoView({block: 'center'})"); b = c.bounding_box()
        y = b["y"] + b["height"] / 2
        p.mouse.move(b["x"] + b["width"] * .3, y); p.mouse.down()
        for i in range(4, 10):
            p.mouse.move(b["x"] + b["width"] * i / 10, y); p.wait_for_timeout(15)
        p.mouse.up(); p.wait_for_timeout(80)
        return p.evaluate(leer)
    assert arrastrar('#s-banco input[type=range]', "G.ph") > 8, "el pH no se arrastra"
    p.evaluate("G.ph=7.2"); paso(p, 2)
    assert arrastrar('#s-banco input[aria-label="Dosis por toma"]', "G.dosis") > 4, "la dosis no se arrastra"
    assert arrastrar('#s-banco input[aria-label="Cantidad de tomas"]', "G.tomas") > 15, "las tomas no se arrastran"
    assert "después del día" in p.inner_text("#calendario"), "no avisa que hay tomas fuera del plazo"


@check("el registro de fábrica se entiende: mediciones por ciclo y solo de lo que hay en el plato")
def _(p):
    textos = p.evaluate("""() => { const h = G.historial.find(h => h.tipo === 'seco');
      return bitacora(h.sujeto, h.pieza, true).map(l => l.t.join(' ')); }""")
    assert 3 <= len(textos) <= 32, f"{len(textos)} filas: {textos}"
    assert any("cm" in t for t in textos), f"el registro no anota medidas: {textos}"
    ajenas = p.evaluate("""() => { const h = G.historial.find(h => h.tipo === 'seco');
      return h.sujeto.log.filter(l => (l.id || l.falta || l.freno || h.pieza) !== h.pieza).length; }""")
    assert not ajenas, "habla de piezas que no estaban en el plato"


@check("una fórmula se guarda, se carga tal cual, se reemplaza y se borra")
def _(p):
    foto = "JSON.stringify([mezclaActual()])"
    p.evaluate("() => { G.dosis = 1.35; G.tomas = 5; irPaso('mezcla'); }")
    original = p.evaluate(foto)
    for _ in range(2):  # the second one, same name, replaces the first
        p.locator("#s-banco button.gh", has_text="Guardar fórmula").click(); p.wait_for_timeout(80)
        p.fill("#f-nombre", "Dedos <largos>"); p.locator("#sh-b button.go").click(); p.wait_for_timeout(80)
        assert p.locator("#sh-b .formula").count() == 1, "guardar dos veces con el mismo nombre la duplicó"
        assert "Dedos <largos>" in p.inner_text("#sh-b .formula b"), "el nombre se rompió"
        p.click("#sheet .x")
    p.evaluate("() => { G.dosis = 3; G.guia = 'nariz'; G.partes.adrenalina = 2; guardar(); }")
    p.reload(); p.wait_for_selector("#s-inicio button.app"); abrir(p, "s-banco"); paso(p, 3)
    p.locator("#s-banco button.gh", has_text="Mis fórmulas").click(); p.wait_for_timeout(80)
    p.locator("#sh-b button", has_text="Cargar").click(); p.wait_for_timeout(120)
    assert p.evaluate(foto) == original, "la fórmula volvió distinta"
    assert not p.is_visible("#sheet.on"), "cargar no cerró la hoja"
    p.locator("#s-banco button.gh", has_text="Mis fórmulas").click()
    p.locator("#sh-b button", has_text="Borrar").click(); p.wait_for_timeout(80)
    assert p.evaluate("G.formulas.length") == 0, "no se borró"
    p.click("#sheet .x")
    # and from a finished test
    abrir(p, "s-pruebas"); p.locator("#s-pruebas .hist").first.click(); p.wait_for_timeout(100)
    p.locator("#s-inf .tb").first.click()
    p.locator("#s-inf button.gh", has_text="Guardar fórmula").click(); p.locator("#sh-b button.go").click()
    assert p.evaluate("JSON.stringify(G.formulas[0].partes)===JSON.stringify(G.historial.at(-1).formula.partes)"), "no guardó la del informe"
    p.click("#sheet .x")
    p.locator("#s-inf button.gh", has_text="Llevar a la Mesa").click(); p.wait_for_timeout(100)
    assert p.is_visible("#s-banco"), "no la llevó a la Mesa"
    p.evaluate("() => { G.formulas = []; G.fam = null; }")


@check("se puede apuntar a todas las piezas")
def _(p):
    paso(p, 0)
    vistas = set()
    for i in range(p.locator("#piezas .piezas .pick").count()):
        p.locator("#piezas .piezas .pick").nth(i).click()
        vistas.add(p.evaluate("G.guia"))
        for x in range(p.locator("#lado .pick").count()):
            p.locator("#lado .pick").nth(x).click(); vistas.add(p.evaluate("G.guia"))
    assert len(vistas) == p.evaluate("SLOTS.length"), f"solo se llega a {len(vistas)}"


@check("tomar un encargo lo activa y lleva a formular su pieza")
def _(p):
    # a known job from the bank, so the check is about taking it and not about luck
    p.evaluate("() => { G.ofertas = [armar(TRABAJOS.find(j => j.k === 'n1-luthier'))]; }")
    abrir(p, "s-exp")
    p.locator("#s-exp .of .pick", has_text="Tomar").first.click(); p.wait_for_timeout(150)
    assert "encargo activo" in p.inner_text("#s-exp").lower(), "no se activó el encargo"
    assert "\u00a0cm" in p.inner_text("#s-exp"), "el encargo no dice cuántos centímetros pide"
    assert "categoría i" in p.inner_text("#s-exp").lower(), "el encargo no dice de qué nivel es"
    p.locator("#s-exp button.go").first.click(); p.wait_for_timeout(150)
    assert p.evaluate("G.guia") == p.evaluate("pedidoDe(G.activo)[0]"), "no apuntó a la pieza pedida"


@check("contratar no muestra pedazos de otra pantalla")
def _(p):
    p.evaluate("() => { G.caja = 4000000; ir('s-suj'); }")
    p.locator("#s-suj .suj .mas").first.click(); p.wait_for_timeout(150)
    assert p.evaluate("G.sujetos.length") == 1, "no se contrató el sujeto"
    assert not p.is_visible("#fija"), "aparecieron los pasos de la mesa en Sujetos"
    abrir(p, "s-ofi")
    p.locator("#s-ofi .emp button.mas").first.click(); p.wait_for_timeout(150)
    assert p.evaluate("G.plantel.length") == 1, "no se contrató el empleado"
    assert not p.is_visible("#fija"), "aparecieron los pasos de la mesa en Oficina"
    p.evaluate("G.plantel=[]")
    for i in range(4):
        p.locator("#s-ofi .tb").nth(i).click(); p.wait_for_timeout(60)
        assert p.locator("#s-ofi .card").count(), f"la pestaña {i} quedó vacía"


@check("el informe se copia entero, y si no se puede muestra el texto")
def _(p):
    terminar(p)
    p.evaluate("() => { abrirHist(G.historial.length-1); window.__c=''; navigator.clipboard.writeText = t => { window.__c=t; return Promise.resolve(); }; }")
    p.locator("#s-inf button.copiar").click(); p.wait_for_timeout(150)
    t = p.evaluate("window.__c")
    for parte in ("== Encargo", "== Mezcla y pauta", "== Registro", "== Medidas", "== Datos técnicos", " DP "):
        assert parte in t, f"al texto copiado le falta {parte}"
    assert "undefined" not in t.split("== Datos técnicos")[0] and "[object" not in t, "texto con basura"
    p.evaluate("() => { navigator.clipboard.writeText = () => Promise.reject(new Error('no')); }")
    p.locator("#s-inf button.copiar").click(); p.wait_for_timeout(150)
    assert "== Registro" in p.locator("#sh-b textarea").input_value(), "sin portapapeles no muestra el texto"
    p.evaluate("cerrarG()")


@check("el tablero ofrece trabajos del nivel del laboratorio y sube con el prestigio")
def _(p):
    p.evaluate("() => { G.activo=null; G.usados=[]; G.ofertas=[]; G.prestigio=0; reponerOfertas(); ir('s-exp'); }")
    p.wait_for_timeout(120)
    niveles = p.evaluate("G.ofertas.map(o => o.nivel)")
    assert len(niveles) == 3 and all(n <= 1 for n in niveles), f"a un laboratorio nuevo le ofrecen {niveles}"
    assert all(o for o in p.evaluate("G.ofertas.map(o => o.trabajo)")), "las ofertas no salen del banco"
    txt = p.inner_text("#s-exp").lower()
    assert "categoría 0" in txt or "categoría i" in txt, "no se ve el nivel de cada encargo"
    sin_corte(p, "Encargos")
    # the fee is not written by hand anywhere: it comes out of the clauses
    assert p.evaluate("""() => G.ofertas.every(o => o.pago === pagoDe(puntos(o.cl), o.nivel)
      && o.nivel === nivelDe(puntos(o.cl)))"""), "el pago o el nivel no salen de las cláusulas"
    p.evaluate("() => { G.prestigio = 95; G.ofertas = []; reponerOfertas(); renderExp(); }")
    p.wait_for_timeout(120)
    altos = p.evaluate("G.ofertas.map(o => o.nivel)")
    assert all(n >= 4 for n in altos), f"con prestigio alto todavía ofrecen {altos}"
    assert "categoría v" in p.inner_text("#s-exp").lower() or "categoría iv" in p.inner_text("#s-exp").lower(), \
        "no se lee el nivel alto"
    sin_corte(p, "Encargos nivel alto")
    # leave the board as it was found: the luthier's job active, unpaid
    p.evaluate("""() => { G.prestigio = 0; G.usados = [];
      G.ofertas = [armar(TRABAJOS.find(j => j.k === 'n1-luthier'))]; tomar(0); }""")


@check("se agrega y se saca del vaso sin pelear con el contador")
def _(p):
    abrir(p, "s-banco")
    p.evaluate("() => { G.paso='mezcla'; renderBanco(); }"); p.wait_for_timeout(150)
    p.locator("#estante .fam-h").first.click(); p.wait_for_timeout(150)
    # on the shelf there is no stepper to fight with: one button puts it in the glass
    assert not p.locator("#estante .rx .step").count(), "el estante todavía tiene contador"
    antes = p.evaluate("Object.values(G.partes).filter(v => v > 0).length")
    p.locator("#estante .rx .sumar").first.click(); p.wait_for_timeout(200)
    assert p.evaluate("Object.values(G.partes).filter(v => v > 0).length") == antes + 1, \
        "agregar no lo puso en el vaso"
    assert p.evaluate("Object.values(G.partes).some(v => v === PARTE_INICIAL)"), \
        "entró con una cantidad rara en vez de una parte"
    sin_corte(p, "Mesa · mezcla")
    # and one tap takes it out again
    p.locator("#vaso .quitar").first.click(); p.wait_for_timeout(200)
    assert p.evaluate("Object.values(G.partes).filter(v => v > 0).length") == antes, "la cruz no lo sacó"
    p.locator("#vaso .vaciar").click(); p.wait_for_timeout(200)
    assert p.evaluate("Object.values(G.partes).every(v => v === 0)"), "vaciar dejó algo adentro"
    p.locator("#vaso .g", has_text="Deshacer").click(); p.wait_for_timeout(200)
    assert p.evaluate("Object.values(G.partes).filter(v => v > 0).length") == antes, "deshacer no devolvió la mezcla"


@check("una hoja dice dónde termina y si hay más abajo")
def _(p):
    p.evaluate("() => { ir('s-exp'); verComo(); }"); p.wait_for_timeout(250)
    assert p.locator("#sheet .hoja-fin button").count(), "la hoja no tiene final"
    assert not p.evaluate("document.querySelector('#sheet .pan').classList.contains('mas')"), \
        "dice que hay más abajo cuando entra entera"
    p.locator("#sheet .hoja-fin button").click(); p.wait_for_timeout(150)
    assert not p.evaluate("document.querySelector('#sheet').classList.contains('on')"), "no cerró"
    # a long one has to admit that it continues
    p.evaluate("() => verEscala()"); p.wait_for_timeout(250)
    assert p.evaluate("document.querySelector('#sheet .pan').classList.contains('mas')"), \
        "una hoja larga no avisa que sigue"
    cuerpo = p.inner_text("#sheet")
    # the player reads measurements and percentages; "pasos" is an internal unit
    assert "±1" not in cuerpo and "paso" not in cuerpo.lower(), "todavía habla de pasos"
    assert "cm" in cuerpo and "%" in cuerpo, "la escala no habla ni en medidas ni en porcentaje"
    p.evaluate("() => { const c = document.querySelector('#sh-b'); c.scrollTop = c.scrollHeight; }")
    p.wait_for_timeout(200)
    assert not p.evaluate("document.querySelector('#sheet .pan').classList.contains('mas')"), \
        "sigue diciendo que hay más abajo con la hoja al final"
    p.evaluate("() => cerrarG()"); p.wait_for_timeout(100)


@check("en pantalla grande el dock es parte del aparato")
def _(p):
    p.set_viewport_size({"width": 1280, "height": 820}); p.wait_for_timeout(250)
    caja = p.evaluate("""() => { const d = document.querySelector('nav#dock').getBoundingClientRect();
      const a = document.querySelector('#app').getBoundingClientRect();
      return {dock:[d.left, d.right, d.bottom], app:[a.left, a.right], alto: innerHeight}; }""")
    assert abs(caja["dock"][0] - caja["app"][0]) < 2 and abs(caja["dock"][1] - caja["app"][1]) < 2, \
        "el dock no está alineado con el aparato"
    assert caja["alto"] - caja["dock"][2] < 4, "el dock quedó flotando arriba del borde de abajo"
    p.set_viewport_size({"width": 375, "height": 667}); p.wait_for_timeout(250)


@check("cada sujeto trae su propio cuerpo y se pueden ver sus medidas")
def _(p):
    p.evaluate("() => { ir('s-suj'); G.tabSuj='cand'; renderSuj(); }"); p.wait_for_timeout(120)
    t = p.inner_text("#s-suj").lower()
    assert ("varón de" in t or "mujer de" in t), "la ficha no dice quién es"
    assert " m, " in t and " kg" in t, "la ficha no trae altura ni peso"
    sin_corte(p, "Sujetos")
    p.locator('#s-suj .g', has_text="Ver sus medidas").first.click(); p.wait_for_timeout(150)
    hoja = p.inner_text(".pan")
    assert "vs. ref" in hoja.lower(), "la hoja de medidas no compara contra la referencia"
    assert "cm" in hoja, "las medidas no traen unidad"
    p.click(".pan .x"); p.wait_for_timeout(100)
    # two different people do not have the same body
    iguales = p.evaluate("""() => { const a=G.candidatos[0].fisico, b=G.candidatos[1].fisico;
      return JSON.stringify(a.med)===JSON.stringify(b.med) ? 1 : 0; }""")
    assert not iguales, "dos sujetos distintos miden exactamente lo mismo"
    # and the reference body, which every figure is quoted against, is untouched
    assert p.evaluate("nuevoSujeto('X',30,true).fisico.med.lengua === PIEZA.lengua.med[1]"), \
        "el cuerpo de referencia dejó de ser el de referencia"


@check("cada decisión se aplica a su propia prueba")
def _(p):
    p.evaluate("() => {" + LISTA + """ G.camillas = 3; G.bancadas = 4;
      while (G.sujetos.length < 3) G.sujetos.push(nuevoCandidato('voluntario'));
      G.sujetos.forEach(s => { s.firmados = 3; G.sujetoSel = s.cod; lanzar(false); });
      const falso = {t:'De prueba', d:'', op:[{k:'suspender',t:'Suspender'},{k:'seguir',t:'Seguir'}]};
      G.corridas[0].evento = {...falso}; G.corridas[2].evento = {...falso}; ir('s-pruebas'); }""")
    ids = p.evaluate("G.corridas.map(c=>c.id)")
    p.locator("#s-pruebas .run").nth(2).click(); p.wait_for_timeout(120)
    p.locator("#s-inf .card.ev button.go", has_text="Suspender").click(); p.wait_for_timeout(150)
    assert p.evaluate("G.corridas.map(c=>c.id)") == ids[:2], "la decisión cayó en otra prueba"
    assert p.evaluate("!!G.corridas[0].evento"), "respondió también la otra"


@check("una prueba en curso se puede suspender a mano")
def _(p):
    terminar(p)
    p.evaluate("() => {" + LISTA + """ const s = nuevoCandidato('voluntario'); G.sujetos.push(s); G.sujetoSel = s.cod;
      lanzar(false); avanzarDia(); avanzarDia(); verRun(G.corridas[0].id); ir('s-inf'); }""")
    p.locator("#s-inf button.cortar").click(); p.wait_for_timeout(150)
    p.locator("#sheet button.go", has_text="Suspender ahora").click(); p.wait_for_timeout(200)
    assert p.evaluate("G.corridas.length === 0"), "la prueba siguió"
    assert p.locator("#s-inf button.cortar").count() == 0, "quedó el botón en una prueba terminada"
    assert p.locator("#s-inf .stamp").count() >= 0 and "registro" in p.inner_text("#s-inf").lower(), "no quedó el informe"


@check("se puede seguir sin que vuelva a preguntar por otros cambios")
def _(p):
    terminar(p)
    p.evaluate("() => {" + LISTA + """ const s = nuevoCandidato('voluntario'); G.sujetos.push(s); G.sujetoSel = s.cod;
      lanzar(false); const c = G.corridas[0];
      c.s.etapa['indice:i|tamano'] = 0.8; c.visto = {}; c.evento = detectar(c.s, c); verRun(c.id); ir('s-inf'); }""")
    p.locator("#s-inf .card.ev button.go", has_text="no avisar más").click(); p.wait_for_timeout(150)
    assert p.evaluate("!G.corridas[0].evento && Object.keys(G.corridas[0].visto).some(k => k.startsWith('sin:'))"), "no se calló"


@check("un tratamiento termina con resultado y el encargo se cobra una sola vez")
def _(p):
    terminar(p)
    p.evaluate("() => {" + PEDIDO + """ const s = nuevoCandidato('voluntario');
      s.reserva = Object.fromEntries(ORGANOS.map(o => [o, 400])); s.sens = 1; s.nutricion = 1;
      G.sujetos.push(s); G.sujetoSel = s.cod; lanzar(false); }""")
    terminar(p)
    abrir(p, "s-pruebas"); p.locator("#s-pruebas .hist").first.click(); p.wait_for_timeout(150)
    assert p.locator("#s-inf .stamp.ok").count(), "el protocolo de referencia no cumplió"
    caja = p.evaluate("G.caja"); pago = p.evaluate("G.activo.pago")
    p.locator("#s-inf button.go", has_text="cobrar").click(); p.wait_for_timeout(150)
    assert p.evaluate("G.caja") == caja + pago, "no cobró lo pactado"
    assert p.locator("#sheet.on", has_text="Cierre de entrega").count(), "no abre el cierre"
    p.evaluate("cerrarG()"); p.wait_for_timeout(80)
    abrir(p, "s-pruebas"); p.locator("#s-pruebas .hist").first.click(); p.wait_for_timeout(120)
    assert not p.locator("#s-inf button.go", has_text="cobrar").count(), "ofrece cobrar de nuevo"
    p.evaluate("entregar()")
    assert p.evaluate("G.caja") == caja + pago, "se pudo cobrar dos veces"


@check("el informe abre en Registro y llena todas sus pestañas sin cortes")
def _(p):
    p.evaluate("G.tab='reg'"); abrir(p, "s-pruebas")
    p.locator("#s-pruebas .hist").first.click(); p.wait_for_timeout(120)
    t = p.locator("#s-inf .tb")
    assert t.count() == 6 and t.first.inner_text() == "Registro", "Registro no es la primera"
    dias = [int(x.split()[-1].rstrip(":")) for x in p.locator("#s-inf .bit:not(.fin) > span").all_inner_texts()]
    assert dias == sorted(set(dias)), f"días repetidos o desordenados: {dias}"
    assert "Sin cambios" not in p.inner_text("#s-inf .registro"), "anota los ciclos vacíos"
    assert dias and dias[0] == 0, "no empieza por el principio"
    p.locator("#s-inf button.gh", has_text="Ver cada detalle").click(); p.wait_for_timeout(100)
    assert p.locator("#sh-b .rg-i").count() > 0, "el detalle está vacío"
    p.click("#sheet .x")
    assert not p.is_visible("#s-inf .scrub"), "el registro no necesita elegir día"
    for i in range(6):
        t.nth(i).click(); p.wait_for_timeout(100)
        assert p.locator("#monitor .card").count(), f"la pestaña {i} quedó vacía"
        assert "on" in t.nth(i).get_attribute("class"), f"la pestaña {i} no quedó marcada"
        sin_corte(p, f"pestaña {i}")


@check("Medidas dice cuánta señal y cuánto andamio hubo, y cuánto falta")
def _(p):
    # a formula short of scaffold, that also spills onto muscle
    p.evaluate("""() => { G.plantel = [];
      G.partes = Object.fromEntries(Object.keys(CAT).map(k=>[k,0]));
      Object.assign(G.partes, {retinoico:1, hidroxiapatita:1, oxandrolona:1.5});
      Object.assign(G, {via:'local', guia:'indice:i', usaGuia:false, tomas:4, cada:2, dosis:1.6, ph:7.2});
      const s = nuevoSujeto('SJ-0001', 30, true); Object.assign(s, {firmados:3, usos:0, info:1, origen:'voluntario'});
      s.reserva = Object.fromEntries(ORGANOS.map(o => [o, 900])); s.reservaOrig = {...s.reserva};
      G.sujetos.push(s); G.sujetoSel = s.cod; ir('s-banco'); irPaso('probar'); }""")
    mesa = [p.inner_text("#dosimetria .n-senal >> nth=0"), p.inner_text("#dosimetria .n-andamio >> nth=0")]
    p.evaluate("""() => { lanzar(false); for (let i=0;i<200&&G.corridas.length;i++)
      pendientes().length ? decidir('seguir', pendientes()[0].id) : avanzarDia(); }""")
    abrir(p, "s-pruebas"); p.locator("#s-pruebas .hist").first.click()
    p.locator("#s-inf .tb").first.click(); p.wait_for_timeout(80)
    registro = p.inner_text("#s-inf .registro")
    assert "lengua (fuerza" in registro, f"el registro no anota lo que cambió de más: {registro}"
    p.locator("#s-inf .tb", has_text="Medidas").click(); p.wait_for_timeout(100)
    sin_corte(p, "Medidas")
    b = p.locator("#monitor .balance").first
    assert [b.locator(".n-senal").inner_text(), b.locator(".n-andamio").inner_text()] == mesa, "la Mesa prometió otra cosa"
    m = b.locator(".medicion").inner_text()
    assert "Largo" in m and "7.5 →" in m and "cm" in b.locator(".medicion i").inner_text(), f"no dice cuánto creció: {m}"
    assert "cm" in registro, "el registro no dice cuántos centímetros"
    t = b.inner_text()
    assert "faltan" in t and "%" in t, "no dice cuánto falta"
    assert "Un fisiólogo" in t, "no dice quién puede calcularlo"


@check("cada cambio explica qué reactivo fue y por qué llegó ahí")
def _(p):
    p.locator("#monitor table.alcance tr", has_text="Lengua").first.click(); p.wait_for_timeout(100)
    t = p.inner_text("#sh-b")
    assert "Oxandrolona" in t and "85% músculo" in t and "cambia con poco" in t, f"no explica la lengua: {t}"
    p.click("#sheet .x")
    p.locator("#s-inf .tb", has_text="Cuerpo").click()
    p.locator("#monitor .kv", has_text="Lengua").first.click(); p.wait_for_timeout(100)
    assert "Lengua" in p.inner_text("#sh-t"), "desde Cuerpo no se abre la causa"
    p.click("#sheet .x")


@check("el fisiólogo calcula el ajuste y lo lleva a la Mesa")
def _(p):
    p.locator("#s-inf .tb", has_text="Medidas").click(); p.wait_for_timeout(100)
    assert not p.locator("#monitor .limites").count(), "la tabla de límites tendría que pedir un fisiólogo"
    p.evaluate("contratarEmp('fisiologo')")
    p.locator("#s-inf .tb", has_text="Medidas").click(); p.wait_for_timeout(100)
    assert p.locator("#monitor .limites").count(), "con fisiólogo no aparece la tabla de límites"
    antes = p.evaluate("JSON.stringify([G.partes, G.dosis, G.tomas])")
    p.locator("#monitor .consejo button").first.click(); p.wait_for_timeout(120)
    assert p.is_visible("#s-banco"), "no fue a la Mesa"
    # either more dose and scaffold, or whatever lifts the brake that is stopping it
    assert p.evaluate("JSON.stringify([G.partes, G.dosis, G.tomas])") != antes, "no cambió nada"
    p.evaluate("() => { G.plantel = []; G.usaGuia = true; }")


@check("Capacidades: dedos más largos suman destreza")
def _(p):
    abrir(p, "s-pruebas"); p.locator("#s-pruebas .hist").first.click()
    p.locator("#s-inf .tb", has_text="Capacidades").click(); p.wait_for_timeout(80)
    assert p.evaluate("cualidades(G.sujeto.historia.at(-1)).destreza") > 0.3, "alargar los dedos no sumó"
    assert "por encima" in p.locator("#monitor .kv", has_text="Destreza").inner_text(), "no se lee en pantalla"


@check("el día se elige con botones, arrastrando y con reproducción")
def _(p):
    p.locator("#s-inf .tb").nth(1).click(); p.evaluate("irDia(0)")
    b = p.locator("#s-inf .scrub button")
    b.nth(1).click(); assert p.evaluate("G.dia") == 1, "el día no avanzó"
    b.nth(0).click(); assert p.evaluate("G.dia") == 0, "el día no retrocedió"
    c = p.locator("#s-inf .scrub input").bounding_box(); y = c["y"] + c["height"] / 2
    p.mouse.move(c["x"] + 8, y); p.mouse.down()
    for i in range(1, 9):
        p.mouse.move(c["x"] + c["width"] * i / 10, y); p.wait_for_timeout(15)
    p.mouse.up()
    assert p.evaluate("G.dia") > 18, "el día no se arrastra"
    p.evaluate("irDia(0)"); b.nth(2).click(); p.wait_for_timeout(1200)
    assert p.evaluate("G.dia") > 0, "la reproducción no corrió"
    b.nth(2).click(); quieto = p.evaluate("G.dia"); p.wait_for_timeout(1100)
    assert p.evaluate("G.dia") == quieto, "la reproducción no se detuvo"
    p.locator("#monitor svg g").first.click(); p.wait_for_timeout(120)
    assert p.is_visible("#sheet.on"), "tocar una pieza del mapa no abrió nada"


@check("tratar de nuevo al mismo sujeto no cambia el informe anterior")
def _(p):
    r = p.evaluate("() => {" + LISTA + """ const s = nuevoCandidato('voluntario');
      s.reserva = Object.fromEntries(ORGANOS.map(o => [o, 400])); G.sujetos.push(s); G.sujetoSel = s.cod;
      const correr = () => { lanzar(false); for (let i=0;i<200&&G.corridas.length;i++)
        pendientes().length ? decidir('seguir', pendientes()[0].id) : avanzarDia(); };
      correr(); const h = G.historial.at(-1), a = JSON.stringify(h.sujeto.log);
      G.guia = 'nariz'; G.sujetoSel = s.cod; correr();
      return [a === JSON.stringify(h.sujeto.log), G.historial.at(-1).sujeto.log.length > 0,
              h.sujeto.historia.length]; }""")
    assert r == [True, True, 30], f"el informe viejo cambió: {r}"


@check("recargar conserva encargo, ofertas, pruebas y numeración")
def _(p):
    p.evaluate("() => {" + LISTA + """ G.usados = CONTRATOS.map(c => c.cod); G.ofertas = []; reponerOfertas();
      tomar(0); const s = nuevoCandidato('voluntario'); G.sujetos.push(s); G.sujetoSel = s.cod;
      lanzar(false); lanzar(true); avanzarDia(); }""")
    ver = """() => JSON.stringify([G.activo.cod, G.activo.cl.map(x => x.txt), G.ofertas.map(o => o.cod),
      G.corridas.map(c => [c.id, c.s.cod, c.s.historia.length, c.contrato && c.contrato.cod]), G.caja, G.historial.length])"""
    antes = p.evaluate(ver); p.reload(); p.wait_for_selector("#s-inicio button.app")
    assert p.evaluate(ver) == antes, "la partida volvió distinta"
    assert p.evaluate("G.corridas.filter(c=>c.tipo==='real').every(c => G.sujetos.includes(c.s))"), \
        "el sujeto en tratamiento quedó duplicado"
    p.evaluate("() => { G.guia = 'nariz'; lanzar(true); }")
    ids = p.evaluate("G.corridas.map(c=>c.id)")
    assert len(ids) == len(set(ids)), f"dos pruebas con el mismo número: {ids}"
    terminar(p)
    kb = p.evaluate("localStorage.nostrum_flesh_v2.length/1024/G.historial.length")
    assert kb < 70, f"cada prueba pesa {kb:.0f} KB en el guardado"


@check("el laboratorio libre da el resultado al instante y devuelve la clínica intacta")
def _(p):
    ver = "JSON.stringify([G.caja, G.fecha, G.activo && G.activo.cod, G.historial.length, G.sujetos.length])"
    antes = p.evaluate(ver)
    abrir(p, "s-ofi"); p.locator("#s-ofi .tb").nth(3).click()
    p.locator("#s-ofi button.gh", has_text="Simulador").click(); p.wait_for_timeout(200)
    assert p.evaluate("G.sandbox"), "no entró al modo libre"
    abrir(p, "s-banco"); paso(p, 3)
    p.locator("#s-banco .card", has_text="Barrido").locator(".pick").first.click(); p.wait_for_timeout(1500)
    assert p.locator("#s-banco table.cmp tr").count(), "el barrido no dio tabla"
    p.locator("#s-banco button.go").last.click(); p.wait_for_timeout(500)
    assert p.is_visible("#s-inf") and p.evaluate("G.sujeto.historia.length") == 30, "no dio el resultado"
    # fingers live off the capillary bed: with plenty of signal, blood is the brake
    p.evaluate("""() => { G.partes = Object.fromEntries(Object.keys(CAT).map(k=>[k,0]));
      Object.assign(G.partes, {retinoico:2, hidroxiapatita:6, calcitriol:2});
      Object.assign(G, {via:'local', guia:'indice:i', usaGuia:true, tomas:5, cada:2, dosis:0.8, ph:7.2, paso:'probar'}); ir('s-banco'); }""")
    t = p.inner_text("#dosimetria")
    assert "Qué la limita" in t and "Llegaría a" in t, "la Mesa del modo libre no avisa qué frena"
    p.locator("#s-banco button.go").last.click(); p.wait_for_timeout(500)
    p.locator("#s-inf .tb", has_text="Medidas").click(); p.wait_for_timeout(100)
    sin_corte(p, "límites")
    assert "Sangre" in p.inner_text("#monitor .limites .manda >> nth=0"), "no marca qué manda"
    t = p.inner_text("#monitor .balance >> nth=0")
    assert "no tiene vasos propios" in t and "Lo suben:" in t, f"no explica cómo destrabarla: {t}"
    assert "Esto no cierra" not in p.inner_text("#monitor"), "los límites no cierran"
    p.evaluate("""() => { const d = G.sujeto.historia[G.dia].detalle['indice:i|tamano']; d.porSenal = 1; renderInf(); }""")
    assert "Esto no cierra" in p.inner_text("#monitor"), "una contradicción pasó sin aviso"
    abrir(p, "s-exp"); p.locator("#s-exp button.gh", has_text="referencia").click(); p.wait_for_timeout(120)
    assert "Cambio total logrado" in p.inner_text("#s-exp"), "el comparador no anda"
    p.evaluate("() => { G.formulas.unshift({...mezclaActual(), nombre: 'del laboratorio'}); guardar(); }")
    p.reload(); p.wait_for_selector("#s-inicio button.app")
    abrir(p, "s-ofi"); p.locator("#s-ofi .tb").nth(3).click()
    p.locator("#s-ofi button.gh", has_text="Volver a la clínica").click(); p.wait_for_timeout(200)
    assert p.evaluate(ver) == antes, "la clínica no volvió como estaba"
    assert p.evaluate("G.formulas[0].nombre") == "del laboratorio", "se perdió la fórmula del laboratorio"


@check("empezar de nuevo pide confirmación y borra")
def _(p):
    abrir(p, "s-ofi"); p.locator("#s-ofi .tb").nth(3).click()
    p.locator("#s-ofi button.gh", has_text="Borrar").click(); p.wait_for_timeout(100)
    p.locator("#sh-b button.go").click(); p.wait_for_selector("#s-inicio button.app"); p.wait_for_timeout(300)
    assert p.evaluate("[G.caja, G.historial.length]") == [250000, 0], "no empezó de cero"


@check("una partida nueva arranca en el sótano y un hito se instala una sola vez")
def _(p):
    saltar_apertura(p)
    abrir(p, "s-lab")
    assert "sótano" in p.inner_text("#s-lab").lower(), "no arranca en el sótano"
    assert not p.locator("#s-lab button.go").count(), "se puede instalar sin cumplir"
    p.evaluate("() => { G.hechos = 1; renderLab(); }")
    sin_corte(p, "laboratorio")
    p.locator("#s-lab button.go").first.click(); p.wait_for_timeout(150)
    assert p.evaluate("G.lab.hitos") == ["primer-cliente"], "no quedó instalado"
    assert not p.locator("#s-lab button.go").count(), "se puede instalar dos veces"
    p.reload(); p.wait_for_selector("#s-inicio button.app")
    assert p.evaluate("G.lab.hitos") == ["primer-cliente"], "no sobrevivió a recargar"
    alto = p.evaluate("document.documentElement.scrollHeight - innerHeight")
    assert alto <= 1, f"el inicio desliza {alto}px"


@check("en Fuerza están todos los que la mueven, los que suben primero")
def _(p):
    p.evaluate("""() => { G.lab = nuevoLab(true); G.partes = Object.fromEntries(Object.keys(CAT).map(k=>[k,0]));
      Object.assign(G, {guia:'antebrazo:d', buscar:'', tejido:null, fam:'fuerza', abierto:null});
      ir('s-banco'); irPaso('mezcla'); }""")
    nombres = p.locator("#estante .rx-n b").all_inner_texts()
    assert "Testosterona" in nombres and "Adrenalina" in nombres, f"faltan en Fuerza: {nombres}"
    assert nombres.index("Testosterona") < nombres.index("Toxina botulínica"), f"los que bajan van al final: {nombres}"


@check("tocar un reactivo cuenta qué es, y el vademécum vuelve a donde estaba")
def _(p):
    p.evaluate("verEje('indice:i', 'tamano')"); p.wait_for_timeout(100)
    p.locator("#sh-b .rend").first.click(); p.wait_for_timeout(100)
    assert len(p.inner_text("#sh-b .que")) > 30, "no cuenta qué es"
    p.locator("#sh-b .volver").click(); p.wait_for_timeout(100)
    assert p.locator("#sh-b .rend").count(), "no volvió a la lista"
    p.click("#sheet .x")


@check("el atrás del celular vuelve pantalla por pantalla y cierra la hoja")
def _(p):
    donde = lambda: p.evaluate("[G.app, G.app==='s-banco' ? G.paso : '', document.querySelector('#sheet').classList.contains('on')]")
    nivel = "(history.state && history.state.nivel) || 0"
    def atras():
        p.evaluate("history.back()"); p.wait_for_timeout(200)
        return donde()
    p.evaluate("ir('s-inicio')"); p.wait_for_timeout(200)
    p.evaluate("() => { ir('s-banco'); irPaso('mezcla'); }")
    inicial = donde()
    p.evaluate("() => { irPaso('pauta'); ir('s-pruebas'); abrirHoja('x', 'y'); }")
    assert atras() == ["s-pruebas", "", False], f"no cerró la hoja: {donde()}"
    assert atras() == ["s-banco", "pauta", False], f"no volvió a la Mesa: {donde()}"
    assert atras() == inicial, f"no volvió al paso anterior: {donde()}"
    for _ in range(8):
        if donde()[0] == "s-inicio": break
        atras()
    assert donde()[0] == "s-inicio" and p.evaluate(nivel) == 0, f"no llegó a Inicio limpio: {donde()}"
    p.evaluate("() => { ir('s-suj'); ir('s-inicio'); }"); p.wait_for_timeout(200)
    assert p.evaluate(nivel) == 0, "el botón Inicio dejó niveles colgados"


@check("el turno muestra la gente y cierra el día")
def _(p):
    p.evaluate("() => document.querySelector('#intro').classList.remove('on')")
    p.evaluate("() => { G.sandbox = false; G.plantel = [{nombre:'Nell Arden', rol:'quimico', caracter:'papeles', desde:0}]; }")
    abrir(p, "s-turno")
    assert p.locator("#s-turno button.go", has_text="Cerrar el día").count() == 1, "falta Cerrar el día"
    sin_corte(p, "turno")
    caja = p.evaluate("G.caja")
    p.locator("#s-turno .persona button").click(); p.wait_for_timeout(150)
    assert p.locator("#s-turno .persona", has_text="faltan 2 días").count(), "no empezó el turno"
    p.locator("#s-turno button.gh", has_text="varios días").click(); p.wait_for_timeout(250)
    assert p.evaluate("!G.plantel[0].tarea"), "cerrar varios días no paró al terminar el turno"
    assert p.evaluate("G.movs.some(m => JSON.stringify(m).includes('Lote vendido'))"), "no quedó en la cuenta"
    antes = p.evaluate("JSON.stringify(G.fecha)")
    p.locator("#s-turno button.go", has_text="Cerrar el día").click(); p.wait_for_timeout(200)
    assert p.evaluate("JSON.stringify(G.fecha)") != antes, "el día no avanzó"
    p.evaluate("() => { G.corridas.push({id:999, evento:{}, tipo:'cultivo', s:{cod:'X', historia:[]}, contrato:null, dias:[0], total:30, dosis:1, via:'oral', partes:{}}); renderTurno(); }")
    assert p.locator("#s-turno button.go").is_disabled(), "cierra el día con una decisión pendiente"
    p.evaluate("() => { G.corridas = G.corridas.filter(c => c.id !== 999); renderTurno(); }")
    p.evaluate("() => { sessionStorage.removeItem('arranque'); arrancar(); }")
    assert p.is_visible("#arranque"), "no muestra el arranque"
    p.wait_for_timeout(2500)
    assert p.is_visible("#arranque"), "el arranque se cierra solo"
    p.click("#arranque"); p.wait_for_timeout(80)
    assert p.is_visible("#arranque"), "el primer toque ya lo saca"
    p.click("#arranque"); p.wait_for_timeout(80)
    assert not p.is_visible("#arranque"), "el arranque no se saltea"

with sync_playwright() as pw:
    nav = pw.chromium.launch()
    page = nav.new_page(viewport={"width": 375, "height": 667})
    page.set_default_timeout(5000)
    page.on("pageerror", lambda e: consola.append("uncaught " + str(e)[:200]))
    page.on("console", lambda m: m.type == "error" and consola.append(m.text[:200]))
    page.goto(URL)
    page.wait_for_selector("#s-inicio button.app", timeout=20000)
    page.evaluate("() => { localStorage.clear(); sessionStorage.setItem(\"arranque\",\"1\"); }")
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

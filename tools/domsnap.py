"""
A net for refactors: render every screen and keep its HTML.

`python3 tools/domsnap.py guardar` writes dev/checks/dom/*.html from the current
build; `python3 tools/domsnap.py comparar` renders them again and diffs. A
refactor that changes a single character of what the player sees shows up here,
which is what makes it safe to move code around.

Part of Nostrum & Flesh. Player-facing strings are Spanish by design.
"""
import sys, pathlib, difflib, re
from playwright.sync_api import sync_playwright

DIR = pathlib.Path("dev/checks/dom")
SEMILLA = """() => {
  // one fixed game, so two runs are comparable: no randomness anywhere
  let n = 0; Math.random = () => ((n = (n * 1103515245 + 12345) % 2147483648) / 2147483648);
  // screens that draw people do it when first opened, so every snapshot starts
  // from the same point of the stream and two runs see the same four faces
  window.__semilla = () => { n = 99; };
  G.lab = nuevoLab(true); G.intro = 1; $('#intro').classList.remove('on');
  G.prestigio = 45; G.ofertas = []; reponerOfertas();
  // candidates are drawn at random on first view: draw them now, under the
  // seeded generator, so two runs show the same four people
  G.candidatos = []; while (G.candidatos.length < 4) G.candidatos.push(nuevoCandidato());
  renderSuj();   // the screen was drawn at load with the real generator: redraw it
  tomar(0);
  const s = nuevoCandidato('voluntario');
  s.reserva = Object.fromEntries(ORGANOS.map(o => [o, 400]));
  G.sujetos.push(s); G.sujetoSel = s.cod;
  G.partes = Object.fromEntries(Object.keys(CAT).map(k => [k, 0]));
  Object.assign(G.partes, { retinoico: 1, hidroxiapatita: 1.5, oxandrolona: 0.6, salina: 2 });
  Object.assign(G, { via: 'local', guia: 'menique:i', usaGuia: true, tomas: 4, cada: 2, dosis: 0.5 });
  lanzar(false);
  // an event holds the day until it is answered, so answer it and keep going
  for (let i = 0; i < 45 && G.corridas.length; i++)
    pendientes().length ? decidir('seguir', pendientes()[0].id) : avanzarDia();
}"""

PANTALLAS = [
    ("inicio",    "() => ir('s-inicio')"),
    ("encargos",  "() => ir('s-exp')"),
    ("mesa-donde","() => { ir('s-banco'); G.paso='donde'; renderBanco(); }"),
    ("mesa-mezcla","() => { ir('s-banco'); G.paso='mezcla'; G.fam='estructura'; renderBanco(); }"),
    ("mesa-pauta","() => { ir('s-banco'); G.paso='pauta'; renderBanco(); }"),
    ("mesa-probar","() => { ir('s-banco'); G.paso='probar'; renderBanco(); }"),
    ("sujetos",   "() => { ir('s-suj'); }"),
    ("plantel",   "() => { ir('s-plantel'); }"),
    ("pruebas",   "() => { ir('s-pruebas'); }"),
    ("correo",    "() => { ir('s-correo'); }"),
    ("cuenta",    "() => { ir('s-cuenta'); }"),
    ("informe-registro", "() => { abrirPrueba(G.historial[0].id); G.tab='reg'; renderInf(); }"),
    ("informe-cuerpo",   "() => { G.tab='cue'; renderInf(); }"),
    ("informe-medidas",  "() => { G.tab='med'; renderInf(); }"),
    ("informe-capacidades","() => { G.tab='cua'; renderInf(); }"),
    ("informe-organos",  "() => { G.tab='vit'; renderInf(); }"),
    ("informe-sustancias","() => { G.tab='sus'; renderInf(); }"),
    ("hoja-escala",   "() => { verEscala(); }"),
    ("hoja-como",     "() => { cerrarG(); verComo(); }"),
    ("hoja-medidas",  "() => { cerrarG(); verMedidas(G.sujetos[0].cod); }"),
    ("vademecum",     "() => { cerrarG(); ir('s-banco'); verPieza('menique:i'); }"),
    ("laboratorio",   "() => { cerrarG(); G.lab = nuevoLab(); G.hechos = 1; G.caja = 250000; ir('s-lab'); renderLab(); }"),
    ("inicio-sotano", "() => { ir('s-inicio'); renderInicio(); }"),
    ("turno",         "() => { cerrarG(); G.plantel = [{nombre:'Nell Arden', rol:'quimico', caracter:'papeles', desde:0, cansancio:2, tarea:{quedan:1,total:2}}, {nombre:'Frank Cooper', rol:'gestor', caracter:'papeles', desde:0, cansancio:1}]; ir('s-turno'); }"),
]

def limpiar(html):
    # ids and codes carry a counter that moves with unrelated changes
    html = re.sub(r'MR-\d+', 'MR-xxxx', html)
    return re.sub(r'>\s+<', '><', html).strip()

def tomar(pg, js):
    pg.evaluate("() => window.__semilla()")
    pg.evaluate(js); pg.wait_for_timeout(120)
    abierto = pg.evaluate("document.querySelector('#sheet').classList.contains('on')")
    sel = "#sheet .pan" if abierto else "#app"
    return limpiar(pg.inner_html(sel))

def correr():
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 390, "height": 820})
        pg.goto("http://localhost:8731/", wait_until="networkidle")
        pg.wait_for_timeout(300)
        pg.evaluate(SEMILLA); pg.wait_for_timeout(400)
        out = {n: tomar(pg, js) for n, js in PANTALLAS}
        b.close()
        return out

if __name__ == "__main__":
    modo = sys.argv[1] if len(sys.argv) > 1 else "comparar"
    ahora = correr()
    DIR.mkdir(parents=True, exist_ok=True)
    if modo == "guardar":
        for n, h in ahora.items(): (DIR / f"{n}.html").write_text(h)
        print(f"guardadas {len(ahora)} pantallas en {DIR}")
    else:
        malas = 0
        for n, h in ahora.items():
            f = DIR / f"{n}.html"
            if not f.exists(): print(f"  NUEVA  {n}"); malas += 1; continue
            viejo = f.read_text()
            if viejo != h:
                malas += 1
                d = list(difflib.unified_diff(viejo.split("><"), h.split("><"), lineterm="", n=1))
                print(f"  CAMBIÓ {n} ({len([x for x in d if x[:1] in '+-'])} líneas)")
                for l in d[2:14]: print("   ", l[:150])
        print(f"{len(ahora)-malas}/{len(ahora)} pantallas idénticas")
        sys.exit(1 if malas else 0)

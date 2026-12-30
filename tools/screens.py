"""
Capture the game's screens as PNGs, so the repository carries a current picture
of what the thing looks like without anyone having to run it.

The shots are what a new contributor (or a new session) looks at first, and
they go stale silently, so this is a script rather than a one-off: rerun it
after any change to the shell, the theme or a screen.

    node build.mjs
    python3 -m http.server 8731 --directory dist &
    python3 tools/screens.py                      # → dev/screens/*.png
"""

import pathlib
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8731/index.html"
SALIDA = pathlib.Path(__file__).resolve().parent.parent / "dev" / "screens"
TELEFONO = {"width": 412, "height": 915}


def app(pg, sid):
    """Reach a screen the way a player does: home, then the icon."""
    if pg.locator("nav#dock button.casa").count():
        pg.click("nav#dock button.casa")
    pg.wait_for_timeout(130)
    pg.click(f'#s-inicio button.app[onclick*="{sid}"]')
    pg.wait_for_timeout(280)


def tomar(pg, nombre):
    """Shoot, then quantise: the UI is flat pixel art, so a 64-colour palette
    is pixel-identical to the eye and about a tenth of the bytes."""
    ruta = SALIDA / f"{nombre}.png"
    pg.screenshot(path=str(ruta), full_page=True)
    img = Image.open(ruta).convert("RGB").quantize(colors=64, method=Image.MEDIANCUT)
    img.save(ruta, optimize=True)
    print("  ", ruta.name, f"{ruta.stat().st_size // 1024} KB")


def main():
    SALIDA.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        nav = pw.chromium.launch()
        pg = nav.new_page(viewport=TELEFONO, device_scale_factor=2)
        pg.goto(URL)
        pg.wait_for_timeout(500)
        pg.evaluate("() => localStorage.clear()")
        pg.reload()
        pg.wait_for_selector("#s-inicio button.app", timeout=20000)
        print("capturando en", SALIDA)

        tomar(pg, "00-apertura")
        pg.evaluate("() => terminarIntro('Vera')"); pg.wait_for_timeout(200)
        tomar(pg, "01-inicio")

        app(pg, "s-correo")
        pg.locator("#s-correo .msg").first.click()
        tomar(pg, "02-correo")
        app(pg, "s-plata")
        tomar(pg, "03-cuenta")
        app(pg, "s-exp")
        tomar(pg, "04-encargos")

        app(pg, "s-banco")
        for i, nombre in enumerate(["donde", "mezcla", "pauta", "probar"]):
            pg.locator("#fija .tb").nth(i).click()
            pg.wait_for_timeout(250)
            tomar(pg, f"05-mesa-{i + 1}-{nombre}")

        app(pg, "s-suj")
        tomar(pg, "06-sujetos")

        # two dishes and a person at once, so the lists have something to show
        pg.evaluate("""() => { tomar(0); lanzar(true); G.guia='nariz'; lanzar(true);
          const s=nuevoCandidato('voluntario'); G.sujetos.push(s); G.sujetoSel=s.cod;
          Object.assign(G,{guia:'indice:i',usaGuia:true,dosis:1.6}); lanzar(false); avanzarDia(); }""")
        app(pg, "s-pruebas")
        tomar(pg, "07-pruebas")
        pg.locator("#s-pruebas .run").last.click()
        pg.wait_for_timeout(200)
        tomar(pg, "08-informe-en-curso")
        pg.evaluate("""() => { for (let i=0;i<200&&G.corridas.length;i++)
          pendientes().length ? decidir('seguir', pendientes()[0].id) : avanzarDia(); }""")
        app(pg, "s-pruebas")
        pg.locator("#s-pruebas .hist").first.click()
        for i, nombre in enumerate(["registro", "cuerpo", "medidas", "capacidades", "organos", "sustancias"]):
            pg.locator("#s-inf .tb").nth(i).click()
            pg.wait_for_timeout(200)
            tomar(pg, f"09-informe-{i + 1}-{nombre}")

        app(pg, "s-ofi")
        tomar(pg, "10-oficina")

        nav.close()
    print("listo")


if __name__ == "__main__":
    main()

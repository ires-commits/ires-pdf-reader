#!/usr/bin/env python3
"""Visual regression smoke for the real Reader stylesheet on desktop and phone."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright

css=Path("ires-pdf-reader/assets/reader.css").read_text(encoding="utf-8")
nav=lambda name,content: f'<div class="ires-pdf-tool-group ires-pdf-{name}-group">{content}</div>'
button=lambda text,cls="": f'<button type="button" class="{cls}">{text}</button>'
top=nav("view",button("☰")+button("⛶"))
pages=nav("nav",button("‹")+'<input value="8" aria-label="Page"/><span>/ 32</span>'+button("›")+'<span class="ires-pdf-availability-current" data-english="text">EN · testo</span>')
zoom=nav("zoom",button("−")+'<span>100%</span>'+button("+")+button("Adatta"))
quick=nav("quick",button("EN · English","ires-pdf-quick-english")+button("Cerca","ires-pdf-quick-search")+'<span class="ires-pdf-quick-counter">EN 24/32</span>')
search=nav("search",'<input class="ires-pdf-search" placeholder="Cerca nel PDF"/>'+button("Trova"))
actions=nav("actions",''.join(button(x) for x in ["Salva","Nota","Condividi","Traduci","Lettura tradotta","Ascolta"]))
tabs='<div class="ires-pdf-side-tabs">'+''.join(button(x) for x in ["Miniature","Indice","Risultati","Segnalibri","Note","Traduzione"])+'</div>'
dock='<nav class="ires-pdf-mobile-dock">'+''.join(f'<button><span class="ires-pdf-dock-icon">{i}</span><span class="ires-pdf-dock-label">{label}</span></button>' for i,label in [("☰","Pagine"),("EN","Inglese"),("⌕","Cerca"),("☆","Salva"),("⋯","Altro")])+'</nav>'
paragraph="Questo spazio rappresenta una pagina scientifica IRES e permette di verificare spaziatura, navigazione e strumenti responsive. "
sheet='<section class="ires-pdf-page-slot" style="width:612px;height:792px;max-width:none"><div style="padding:70px 58px;font:18px/1.6 system-ui;color:#26435a"><div style="font-size:12px;color:#527b90">IRES PIEMONTE · RAPPORTO</div><h2 style="font-size:29px;line-height:1.2">Conoscenza per le politiche pubbliche</h2><p>'+paragraph*3+'</p><p>'+paragraph*2+'</p></div><div class="ires-pdf-page-number">Pagina 8 · EN · testo</div></section>'
markup='<div class="ires-pdf-overlay"><div class="ires-pdf-toolbar"><strong>Rapporto sulla produzione scientifica del Piemonte · Demo Reader</strong><a>Scarica PDF</a>'+button("Chiudi","ires-pdf-close")+'</div><div class="ires-pdf-viewer"><div class="ires-pdf-controls-shell"><div class="ires-pdf-controls">'+top+pages+zoom+quick+button("Strumenti","ires-pdf-tools-toggle")+'</div><div class="ires-pdf-extra-tools" id="ires-pdf-extra-tools">'+search+actions+'</div><div class="ires-pdf-document-progress"><span class="ires-pdf-document-progress-fill" style="width:25%"></span></div></div><div class="ires-pdf-workspace"><aside class="ires-pdf-sidebar" hidden>'+tabs+'</aside><div class="ires-pdf-pages ires-pdf-touch-continuous"><div class="ires-pdf-continuous">'+sheet+'</div></div></div>'+dock+'</div></div>'
# The production Reader scales PDF.js pages to fit touch viewports in
# setupContinuous(); reproduce that PDF-only scale in the static visual fixture.
pdf_fit='<style>@media(max-width:720px){.ires-pdf-page-slot{zoom:.56!important}}@media(max-width:355px){.ires-pdf-page-slot{zoom:.48!important}}</style>'
html='<html><head><meta name="viewport" content="width=device-width,initial-scale=1"/><style>body{margin:0}</style><style>'+css+'</style>'+pdf_fit+'</head><body>'+markup+'</body></html>'
out=Path("reader-ux-qa");out.mkdir(exist_ok=True)
results=[]
with sync_playwright() as pw:
 for name,w,h in [("desktop",1440,900),("tablet",900,860),("mobile",390,844),("narrow",320,700)]:
  browser=pw.chromium.launch(headless=True)
  page=browser.new_page(viewport={"width":w,"height":h},device_scale_factor=1)
  page.set_content(html,wait_until="domcontentloaded")
  page.screenshot(path=str(out/(name+".png")),full_page=True)
  dimensions=page.evaluate("""() => {
   let dock=document.querySelector('.ires-pdf-mobile-dock'),controls=document.querySelector('.ires-pdf-controls');
   return {scrollWidth:document.documentElement.scrollWidth,dockDisplay:getComputedStyle(dock).display,
   controlsHeight:Math.round(controls.getBoundingClientRect().height),
   dockHeight:Math.round(dock.getBoundingClientRect().height),
   pageLeft:Math.round(document.querySelector(".ires-pdf-page-slot").getBoundingClientRect().left),
   pageRight:Math.round(document.querySelector(".ires-pdf-page-slot").getBoundingClientRect().right)};
  }""")
  assert dimensions["scrollWidth"]<=w+2,(name,dimensions)
  assert (dimensions["dockDisplay"]!="none")== (w<=720),(name,dimensions)
  assert dimensions["controlsHeight"]>=40,(name,dimensions)
  if w<=720:assert dimensions["pageLeft"]>=0 and dimensions["pageRight"]<=w+1,(name,dimensions)
  if w<=720:assert dimensions["dockHeight"]>=50,(name,dimensions)
  results.append({"view":name,"width":w,"height":h,**dimensions})
  if name=="mobile":
   page.locator(".ires-pdf-extra-tools").evaluate("(el)=>el.classList.add('is-open')")
   page.screenshot(path=str(out/"mobile-tools.png"),full_page=True)
  browser.close()
(out/"results.json").write_text(json.dumps(results,indent=2),encoding="utf-8")
print("PASS: responsive desktop/tablet/mobile/narrow reader visual smoke",json.dumps(results))

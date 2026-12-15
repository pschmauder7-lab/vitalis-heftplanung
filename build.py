import re,base64,sys,os
D=os.path.dirname(os.path.abspath(__file__))
s=open(D+'/src/index.html').read()
URL='https://gmmyclmxbnqbswdrpboq.supabase.co'
KEY='sb_publishable_lNn___QC321m3EIpnwM6sQ_5czvGRCL'
sbjs=os.environ.get('SBJS','https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js')
shim=open(D+'/src/shim.js').read().replace('__URL__',URL).replace('__KEY__',KEY)
login=open(D+'/src/login.html').read()
s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s)
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
rep('<!--HMACC-->','<div class="hm-h">Konto</div><button id="bAcc" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.5a3.5 3.5 0 010 7M18.5 14.8c1.7.8 2.7 2.6 3 5.2"/></svg>Zugang &amp; Team</button><button id="bOut"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/></svg>Abmelden</button>')
rep('Bitte die Person, die sie geteilt hat, dich als „Mitwirkende“ einzuladen.','Bitte den Admin um Zugang.')
rep("Zum Ansehen und Bearbeiten bitte bei Claude anmelden.","Bitte anmelden.")
i=s.index('<script>')
s=s[:i]+login+f'\n<script src="{sbjs}"></script>\n<script>\n{shim}\n</script>\n'+s[i:]
open(D+'/app.html','w').write(s)

open(D+'/squarespace-codeblock.html','w').write('<div id="vh-wrap" style="min-height:60px"></div>\n<script>\n/* Vitalis Heftplanung – Lader: holt immer die aktuelle Version von GitHub */\n(function(){\nif(window.__vhLoaded)return;window.__vhLoaded=true;\nvar REPO="pschmauder7-lab/vitalis-heftplanung",KEY="vh-app-cache";\nvar w=document.getElementById("vh-wrap");\nvar inEditor=false;try{inEditor=window.top!==window.self}catch(e){inEditor=true}\nif(inEditor){w.innerHTML=\'<div style="padding:24px;border:2px dashed #00bda4;border-radius:12px;font:16px sans-serif;color:#007a78;text-align:center">Vitalis Heftplanung – wird beim normalen Aufruf der Seite im Vollbild angezeigt.</div>\';return}\nw.innerHTML=\'<div style="padding:40px;font:16px sans-serif;color:#007a78;text-align:center">Heftplanung wird geladen …</div>\';\nfunction show(html){\n var f=document.createElement("iframe");f.title="Vitalis Heftplanung";f.setAttribute("allow","clipboard-write; fullscreen");\n f.style.cssText="position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;border:0;margin:0;padding:0;z-index:2147483647;background:#fff;display:block";\n f.srcdoc=html;document.documentElement.style.overflow="hidden";document.body.style.overflow="hidden";document.body.appendChild(f)}\nfunction get(u){return fetch(u,{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error(r.status);return r.text()}).then(function(t){if(t.indexOf("<html")<0)throw new Error("kein HTML");return t})}\nvar t=Date.now();\nget("https://raw.githubusercontent.com/"+REPO+"/main/app.html?t="+t)\n .catch(function(){return get("https://cdn.jsdelivr.net/gh/"+REPO+"@main/app.html")})\n .then(function(h){try{localStorage.setItem(KEY,h)}catch(e){}show(h)})\n .catch(function(){var c=null;try{c=localStorage.getItem(KEY)}catch(e){}\n  if(c)show(c);else w.innerHTML=\'<div style="padding:40px;font:16px sans-serif;color:#a3301b;text-align:center">Die Heftplanung konnte gerade nicht geladen werden. Bitte später neu laden.</div>\'});\n})();\n</script>\n')
print('app.html',len(s))

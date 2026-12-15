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
i=s.index('<script>',s.index('<body'))
s=s[:i]+login+f'\n<script src="{sbjs}"></script>\n<script>\n{shim}\n</script>\n'+s[i:]
open(D+'/app.html','w').write(s)

open(D+'/squarespace-codeblock.html','w').write(open(D+'/src/loader.html').read())
print('app.html',len(s))

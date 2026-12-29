# Loads the extension in Chromium and checks it on simplified copies of X, Instagram and TikTok.
import tempfile,hashlib,time,os,sys
from playwright.sync_api import sync_playwright
E=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'extension'); I=''.join(chr(97+int(c,16)) for c in hashlib.sha256(E.encode()).hexdigest()[:32]); U=f'chrome-extension://{I}/'
n=[0,0]
def ok(name,c,info=''):
    n[0 if c else 1]+=1
    if not c: print('  ECHEC',name,info)
X='''<title>t</title><h1>x</h1><div data-testid=cellInnerDiv id=b1><article><a href="/bad_one">B</a></article></div><div data-testid=cellInnerDiv id=q><article><a href="/friend">F</a> cite <a href="/bad_one/status/1">B</a></article></div><div data-testid=cellInnerDiv id=f1><article><a href="/friend">F</a></article></div><div data-testid=UserCell id=u><a href="/bad_one">B</a></div><a id=lk href="/friend">ami</a>'''
G='''<title>t</title><nav><a href="/me/">moi</a><a href="/explore/">e</a></nav><main><ul><li id=s1><div role=button tabindex=0 aria-label="Story de bad.one, non vue"><canvas width=20 height=20></canvas>x</div></li><li id=s2><div role=button aria-label="Story de friend, non vue"><canvas width=20 height=20></canvas>x</div></li></ul>
<article id=b1><header><a href="/bad.one/">B</a></header><video></video></article><article id=f1><header><a href="/friend/">F</a></header> aimé par <a id=like href="/bad.one/">bad.one</a></article></main><a id=lk href="/friend/">ami</a>'''
GP='''<title>t</title><nav><a href="/me/">moi</a></nav><main><a href="/%s/">auteur</a> <p>commentaire <a id=c href="/%s/">x</a></p></main>'''
T='''<title>t</title><nav><a href="/@me">moi</a></nav><div data-e2e=recommend-list-item-container id=b1><a href="/@bad.one">B</a></div><div data-e2e=recommend-list-item-container id=f1><a href="/@friend">F</a> avec <a id=m href="/@bad.one">@bad.one</a></div><div data-e2e=explore-item id=e1><a href="/@bad.one/video/5">v</a></div><a id=lk href="/@friend">ami</a>'''
def serve(r):
    u=r.request.url
    if 'instagram' in u:
        b=GP%('bad.one','friend') if '/p/BAD' in u else GP%('friend','bad.one') if '/p/OK' in u else G
    else: b=X if 'x.com' in u else T
    r.fulfill(content_type='text/html',body=b)
def run(lang):
    fr=lang[:2]=='fr'
    with sync_playwright() as p:
        c=p.chromium.launch_persistent_context(tempfile.mkdtemp(),channel='chromium',headless=True,locale=lang,viewport={'width':1280,'height':800},args=[f'--disable-extensions-except={E}',f'--load-extension={E}',f'--lang={lang}'],env={**os.environ,'LANGUAGE':lang[:2],'LANG':lang.replace('-','_')+'.UTF-8'})
        for h in ('x.com','www.instagram.com','www.tiktok.com'): c.route(f'https://{h}/**',serve)
        err=[]; o=c.new_page(); o.set_viewport_size({'width':360,'height':600}); o.on('pageerror',lambda e:err.append(str(e)))
        o.goto(U+'options.html'); time.sleep(.3)
        keys=lambda:o.evaluate("chrome.storage.sync.get('handles').then(d=>d.handles||[])")
        o.evaluate("chrome.storage.sync.set({handles:['bad_one']})"); o.reload(); time.sleep(.3)
        ok('ancienne liste gardée','1' in o.inner_text('#total') and 'X' in o.inner_text('#total'),o.inner_text('#total'))

        def add(v): o.fill('#handle',v); o.keyboard.press('Enter'); time.sleep(.2); return o.inner_text('#status')
        add('https://www.instagram.com/Bad.One/?igsh=abc'); ok('lien insta','ig:bad.one' in keys(),keys())
        add('tiktok.com/@bad.one?_t=1'); ok('lien tiktok','tt:bad.one' in keys(),keys())
        ok('déjà',add('https://www.tiktok.com/@bad.one') in('Déjà caché.','Already hidden.')); ok('pas doublon',len(keys())==3,keys())
        for v in ('pas valide !','https://www.instagram.com/p/XYZ/','https://vm.tiktok.com/ZM1/','https://facebook.com/bob'): ok('refus '+v,add(v) in('Vérifie le pseudo ou le lien.','Check the username or the link.'),o.inner_text('#status'))
        o.reload(); time.sleep(.2)
        for i in range(3): o.locator('#sites input').nth(i).set_checked(True)
        r=add('un.point'); ok('point sur X','X' in r and len(keys())==3,r)
        add('typo'); ok('trois réseaux',len(keys())==6,keys())
        o.click('#undo'); time.sleep(.2); ok('annuler',len(keys())==3,keys())
        for i in range(3): o.locator('#sites input').nth(i).set_checked(False)
        ok('aucun réseau',add('abc') in('Choisis au moins un réseau.','Choose at least one app.')); o.fill('#handle','')
        ok('noms cachés',not o.is_visible('#list') and 'bad' not in o.inner_text('body')); o.click('#toggle'); time.sleep(.2)
        ok('groupes',o.locator('#list h3').all_inner_texts()==['X','Instagram','TikTok']); ok('pas de débordement',o.evaluate('document.documentElement.scrollWidth<=innerWidth'))
        g=c.new_page(); g.set_default_timeout(5000); g.on('pageerror',lambda e:err.append(str(e)))
        vis=lambda s:g.evaluate("s=>document.querySelector(s).getClientRects().length>0",s)
        def go(u):
            try: g.goto(u)
            except Exception: pass
            time.sleep(.3)
        def wall(name,h):
            try: g.wait_for_url(U+'wall.html#'+h); g.wait_for_selector('#note:not(:empty)'); ok(name,g.title()=='Let Go')
            except Exception: ok(name,False,g.url)
        D={'x':('https://x.com/','/bad_one','/friend','https://x.com/home',{'#b1':0,'#q':0,'#u':0,'#f1':1}),
           'ig':('https://www.instagram.com','/bad.one/','/friend/','https://www.instagram.com/',{'#b1':0,'#s1':0,'#s2':1,'#f1':1,'#like':0}),
           'tt':('https://www.tiktok.com','/@bad.one','/@friend','https://www.tiktok.com/',{'#b1':0,'#e1':0,'#f1':1,'#m':0})}
        for h,(base,bad,fr_,home,V) in D.items():
            base=base.rstrip('/')
            go(base+fr_); ok(h+' ami',g.url==base+fr_ and g.evaluate("getComputedStyle(document.documentElement).visibility")=='visible',g.url)
            for s,v in V.items(): ok(f'{h} {s}',vis(s)==bool(v))
            g.evaluate("b=>{lk.href=b}",bad); time.sleep(.2); ok(h+' lien changé masqué',not vis('#lk'))
            g.evaluate("lk.href='%s'"%fr_); time.sleep(.2); ok(h+' lien rendu',vis('#lk'))
            g.evaluate("b=>{lk.href=b;lk.click()}",bad); wall(h+' clic',h)
            go(base+bad); wall(h+' adresse',h)
            go(base+fr_); g.evaluate("b=>{history.pushState(0,'',b);document.body.append('x')}",bad); wall(h+' interne',h)
            g.go_back(); time.sleep(.3); ok(h+' retour',g.url==base+fr_,g.url)
            go(base+bad); wall(h+' encore',h); g.click('#home'); g.wait_for_url(home); ok(h+' accueil',True)
        go('https://www.instagram.com/stories/bad.one/123/'); wall('ig story','ig')
        go('https://www.instagram.com/p/BAD/'); wall('ig post','ig')
        go('https://www.instagram.com/p/OK/'); ok('ig post ami',g.url.endswith('/p/OK/')); ok('ig commentaire',not vis('#c'))
        go('https://www.instagram.com/friend/'); g.evaluate("history.pushState(0,'','/p/OK2/');document.body.append('x')"); time.sleep(.3); ok('ig post ami depuis le fil',g.url.endswith('/p/OK2/'),g.url)
        go('https://www.tiktok.com/@bad.one/video/99'); wall('tt video','tt')
        go('https://www.instagram.com/bad_one/'); ok('réseaux séparés',g.url.endswith('/bad_one/'),g.url)
        # bouton « profil ouvert »
        go('https://www.instagram.com/newguy/'); tid=o.evaluate("chrome.tabs.query({}).then(t=>t.map(x=>x.id))")
        o2=c.new_page(); o2.on('pageerror',lambda e:err.append(str(e))); o2.set_viewport_size({'width':360,'height':600}); o2.goto(U+'options.html')
        o2.add_init_script("const q=chrome.tabs.query;chrome.tabs.query=(a,cb)=>q.call(chrome.tabs,{},ts=>cb([ts[ts.length-2]]))"); o2.reload(); time.sleep(.4)
        ok('bouton ouvert',o2.is_visible('#open') and 'Instagram' in o2.inner_text('#open')); ok('réseau présélectionné',o2.evaluate("[...document.querySelectorAll('#sites input')].map(i=>i.checked).join()")=='false,true,false')
        if o2.is_visible('#open'): o2.click('#open'); wall('caché en un clic','ig')
        o.reload(); time.sleep(.2); o.click('#toggle'); k=len(keys()); o.click('#list button >> nth=0'); o.fill('#list input','non'); o.keyboard.press('Enter'); ok('mauvaise phrase',len(keys())==k)
        o.fill('#list input','je choisis ma paix' if fr else 'i choose my peace'); o.keyboard.press('Enter'); time.sleep(.2); ok('retrait',len(keys())==k-1)
        o.click('summary'); o.fill('#note','Coucou'); o.click('#addNote button'); time.sleep(.2); ok('mot',o.inner_text('#myNotes').startswith('Coucou'))
        ok('aucune erreur JS',not err,err); c.close()
for l in ('fr-FR','en-US'): print(l); run(l)
print('réussis',n[0],'échecs',n[1])
sys.exit(1 if n[1] else 0)

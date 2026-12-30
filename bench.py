import subprocess,sys,time,os,json
W=4
if len(sys.argv)>1:
    import http.server,functools,threading
    from playwright.sync_api import sync_playwright
    k=int(sys.argv[1]);flags=json.loads(sys.argv[2]);q=sys.argv[3]
    class H(http.server.SimpleHTTPRequestHandler):
        extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript'}
        def log_message(s,*a):pass
    sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='.'));threading.Thread(target=sv.serve_forever,daemon=True).start()
    p=sync_playwright().start();o=dict(args=flags+['--ignore-gpu-blocklist','--no-proxy-server']);b=p.chromium.launch(channel='chrome',**o) if os.environ.get('GITHUB_ACTIONS') else p.chromium.launch(**o);g=b.new_page()
    g.goto(f'http://127.0.0.1:{sv.server_address[1]}/page.html?ep=highway_test&w=1920&h=1080'+q)
    for _ in range(200):
        if g.evaluate('window.READY||window.ERR||0'):break
        time.sleep(.3)
    r=g.evaluate("(()=>{const x=document.createElement('canvas').getContext('webgl2');const e=x&&x.getExtension('WEBGL_debug_renderer_info');return x?x.getParameter(e.UNMASKED_RENDERER_WEBGL):'none'})()")
    g.evaluate('window.frame(1.0)');t=time.time();T=[1.6,4.2,6.8,9.2,12.6,15.7]
    for x in T:g.evaluate(f'window.frame({x+k*.05})')
    print(json.dumps([time.time()-t,r,g.evaluate('window.ERR||""')]));b.close();p.stop();sys.exit()
C={'swiftshader':(['--use-angle=swiftshader','--enable-unsafe-swiftshader'],{}),
 'lavapipe':(['--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface'],{'VK_DRIVER_FILES':'/usr/share/vulkan/icd.d/lvp_icd.x86_64.json','VK_ICD_FILENAMES':'/usr/share/vulkan/icd.d/lvp_icd.x86_64.json'}),
 'gl-egl':(['--use-gl=angle','--use-angle=gl-egl'],{'LIBGL_ALWAYS_SOFTWARE':'1','GALLIUM_DRIVER':'llvmpipe','EGL_PLATFORM':'surfaceless'})}
import zipfile;os.makedirs('episodes/highway_test',exist_ok=True);zipfile.ZipFile('inputs/episode.zip').extractall('episodes/highway_test')
for n,(f,e) in C.items():
    for W in (2,4):
        for th in ([''] if n=='swiftshader' else ['','1']):
            en={**os.environ,**e}
            if th:en['LP_NUM_THREADS']=th
            P=[subprocess.Popen([sys.executable,'bench.py',str(k),json.dumps(f),''],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True,env=en) for k in range(W)]
            R=[p.communicate()[0].strip().split('\n')[-1] for p in P]
            try:
                J=[json.loads(r) for r in R];print('BENCH %-12s workers %d threads %s: %.2f frames/s  %s %s'%(n,W,th or '-',6*W/max(j[0] for j in J),J[0][1][:70],J[0][2][:80]),flush=True)
            except Exception as x:print('BENCH',n,W,'failed',R[0][:200],flush=True)

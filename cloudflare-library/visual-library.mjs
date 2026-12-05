// Install as a thin entrypoint around the existing compiled application.
// Guide assets stay private; every handbook request uses the app's own auth gate.
export const BASE = '/app/biblioteca/injecao';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const style = `:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#101010;color:#eee;font:16px system-ui,sans-serif}main{max-width:1200px;margin:auto;padding:24px 16px 64px}a{color:#ffc107}h1{font-size:clamp(26px,5vw,40px);margin:12px 0}p{line-height:1.6;color:#bdbdbd}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:14px}.card{display:block;padding:20px;border:1px solid #444;border-radius:14px;background:#1a1a1a;text-decoration:none}.card:hover,.card:focus{border-color:#ffc107}.card h2{font-size:18px;color:#fff;line-height:1.5}.card small{color:#c9c9c9}.controls{display:flex;gap:12px;flex-wrap:wrap;margin:20px 0}.button{display:inline-block;padding:12px 18px;border:1px solid #ffc107;border-radius:10px;text-decoration:none;font-weight:700}input,select{font:inherit;border:1px solid #666;border-radius:10px;background:#202020;color:white;padding:14px;max-width:100%}input{flex:1;min-width:220px}.guide{display:block;width:100%;height:auto;border-radius:10px;background:white}.eyebrow{color:#ffc107;font-size:13px;letter-spacing:.1em;font-weight:700}[hidden]{display:none!important}`;
function document(title, content, script='') {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | CR CONNECT</title><style>${style}</style></head><body><main><a href="/app/biblioteca">← Biblioteca Técnica</a>${content}</main>${script ? `<script>${script}</script>` : ''}</body></html>`;
}
export function indexHtml(guides) {
  const systems = [...new Set(guides.map(g=>g.system))];
  const cards = guides.map(g=>`<a class="card" data-guide="${esc([g.title,g.system,...g.codes].join(' '))}" data-system="${esc(g.system)}" href="${BASE}/${g.id}"><span class="eyebrow">GUIA ${String(g.id).padStart(2,'0')}</span><h2>${esc(g.title)}</h2><small>${esc(g.system)}</small><p style="margin-bottom:0;color:#ffc107">Abrir guia visual →</p></a>`).join('');
  return document('48 Guias Visuais da Injeção Eletrônica',`<p class="eyebrow">INJEÇÃO ELETRÔNICA</p><h1>48 Guias Visuais</h1><p>Consulte por código de falha, componente ou sistema. Abra uma guia para ver as ilustrações, a sequência de testes e os valores do material.</p><div class="controls"><input id="search" type="search" aria-label="Buscar código ou componente" placeholder="Ex.: P0302, mistura, sonda, canister"><select id="system" aria-label="Filtrar sistema"><option value="">Todos os sistemas</option>${systems.map(s=>`<option>${esc(s)}</option>`).join('')}</select></div><p id="count" role="status" aria-live="polite">48 guias disponíveis</p><div class="grid">${cards}</div><p>Fonte: 48 Guias Visuais da Injeção Eletrônica, material fornecido pela oficina. Valores de referência devem ser confirmados no manual do veículo.</p>`, `const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();const input=document.querySelector('#search'),system=document.querySelector('#system');function filter(){const q=normalize(input.value.trim());let count=0;document.querySelectorAll('[data-guide]').forEach(card=>{card.hidden=!(normalize(card.dataset.guide).includes(q)&&(!system.value||card.dataset.system===system.value));if(!card.hidden)count++});document.querySelector('#count').textContent=count+' guia(s) encontrada(s)'}input.addEventListener('input',filter);system.addEventListener('change',filter);`);
}
export function guideHtml(g, total=48) {
  const controls=`<nav class="controls" aria-label="Navegar entre guias">${g.id>1?`<a class="button" href="${BASE}/${g.id-1}">← Anterior</a>`:''}<a class="button" href="${BASE}">Ver as 48 guias</a>${g.id<total?`<a class="button" href="${BASE}/${g.id+1}">Próxima →</a>`:''}</nav>`;
  return document(g.title,`<p class="eyebrow">GUIA ${String(g.id).padStart(2,'0')} DE ${total} · ${esc(g.system)}</p><h1>${esc(g.title)}</h1>${controls}<p>Toque na imagem para abrir e ampliar.</p><a href="${BASE}/imagem/${g.id}.webp" aria-label="Ampliar guia ${g.id}"><img class="guide" src="${BASE}/imagem/${g.id}.webp" alt="Guia ${g.id}: ${esc(g.title)} — ilustrações e testes do material original"></a>${controls}<p>Fonte: 48 Guias Visuais da Injeção Eletrônica. Confirme especificações e procedimentos no manual do veículo.</p>`);
}
export function createVisualLibrary(app, guides) {
  return {...app, async fetch(request,env,ctx) {
    const u=new URL(request.url), path=u.pathname.replace(/\/$/,'');
    if(path===BASE || path.startsWith(BASE+'/')) {
      if(!['GET','HEAD'].includes(request.method)) return new Response('Método não permitido',{status:405,headers:{Allow:'GET, HEAD'}});
      const gateUrl=new URL('/app',u); const gateHeaders=new Headers(request.headers);
      for(const key of ['RSC','Next-Router-State-Tree','Next-Router-Prefetch','Next-Url','Accept'])gateHeaders.delete(key);
      gateHeaders.set('Accept','text/html');
      const gate=await app.fetch(new Request(gateUrl,{method:'GET',headers:gateHeaders}),env,ctx);
      if(gate.status!==200) return gate;
      await gate.body?.cancel();
      const headers=new Headers({'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});
      // Forward cookie refreshes performed by the existing session middleware.
      const refreshed=gate.headers.getSetCookie?.() ?? gate.headers.getAll?.('Set-Cookie') ?? [];
      for(const value of refreshed)headers.append('Set-Cookie',value);
      if(path===BASE){headers.set('Content-Type','text/html; charset=utf-8');return new Response(request.method==='HEAD'?null:indexHtml(guides),{headers});}
      const image=path.match(/\/imagem\/(\d{1,2})\.webp$/), page=path.match(new RegExp('^'+BASE+'/(\\d{1,2})$'));
      const id=Number(image?.[1]??page?.[1]);const guide=guides.find(g=>g.id===id);
      if(!guide || (!image&&!page)) return new Response('Guia não encontrada',{status:404,headers});
      if(image){const bytes=await env.CR_VISUAL_GUIDES.get('injecao-'+String(id).padStart(2,'0')+'.webp','arrayBuffer');if(!bytes)return new Response('Imagem indisponível',{status:503,headers});headers.set('Content-Type','image/webp');headers.set('Cache-Control','private, max-age=86400');return new Response(request.method==='HEAD'?null:bytes,{headers});}
      headers.set('Content-Type','text/html; charset=utf-8');return new Response(request.method==='HEAD'?null:guideHtml(guide,guides.length),{headers});
    }
    const response=await app.fetch(request,env,ctx);
    if(path.startsWith('/app') && response.status===200 && response.headers.get('Content-Type')?.includes('text/html')) {
      return new HTMLRewriter().on('body',{element(el){el.append(`<script>${libraryLinkScript}</script>`,{html:true});}}).transform(response);
    }
    return response;
  }};
}
// Add the entry after hydration; this leaves the application's React tree intact.
const libraryLinkScript = `(()=>{function add(){if(location.pathname!=='/app/biblioteca'||document.getElementById('cr-injecao-link'))return;const h=[...document.querySelectorAll('h1')].find(x=>x.textContent.includes('Biblioteca'));if(!h)return;const a=document.createElement('a');a.id='cr-injecao-link';a.href='${BASE}';a.style.cssText='display:block;margin:20px 0;padding:20px;border:1px solid #ffc107;border-radius:14px;background:#211b0b;color:#ffc107;text-decoration:none;font:700 18px system-ui';a.textContent='48 Guias Visuais da Injeção Eletrônica →';a.addEventListener('click',e=>{e.preventDefault();location.assign(a.href)});h.insertAdjacentElement('afterend',a)}const observer=new MutationObserver(add);observer.observe(document.body,{childList:true,subtree:true});add();document.addEventListener('DOMContentLoaded',add)})();`;

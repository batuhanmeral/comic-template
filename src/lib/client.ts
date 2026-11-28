const mobile = document.querySelector<HTMLButtonElement>('[data-mobile-menu]');
mobile?.addEventListener('click', () => {
  const expanded = mobile.getAttribute('aria-expanded') !== 'true';
  mobile.setAttribute('aria-expanded',String(expanded));
  document.querySelector('.nav-links')?.classList.toggle('is-open',expanded);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  document.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(item=>{item.open=false;item.querySelector('summary')?.focus();});
  if(mobile?.getAttribute('aria-expanded')==='true') {mobile.click();mobile.focus();}
});
document.addEventListener('click', event=> {
  document.querySelectorAll<HTMLDetailsElement>('[data-dropdown][open]').forEach(item=>{if(event.target instanceof HTMLElement&&!item.contains(event.target)) item.open=false;});
});
const homeFilters=document.querySelector('[data-home-filters]');
homeFilters?.querySelectorAll<HTMLButtonElement>('button').forEach(button=>button.addEventListener('click',()=>{
  homeFilters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  document.querySelectorAll<HTMLElement>('[data-card]').forEach(card=>{card.hidden=!!button.dataset.value&&card.dataset.category!==button.dataset.value;});
}));
interface SearchResult {id:string; data:()=>Promise<{url:string;meta:{title?:string};excerpt:string}>}
interface SearchApi {
  options: (options: { noWorker: boolean }) => Promise<void>;
  search: (query: string) => Promise<{ results: SearchResult[] }>;
}
const archive=document.querySelector<HTMLElement>('[data-archive]');
// Matches the input's maxlength so a crafted URL cannot send a huge query to the index.
const queryParam=()=>(new URL(location.href).searchParams.get('q')??'').slice(0,200);
const plural=(element:HTMLElement,name:string,n:number)=>{
  const form=new Intl.PluralRules(document.documentElement.lang).select(n)==='one'?'One':'Other';
  return (element.dataset[`${name}${form}`]??'').replace('{n}',String(n));
};
if (archive) {
  const search=archive.querySelector<HTMLInputElement>('[data-search]')!;
  const rows=[...archive.querySelectorAll<HTMLElement>('[data-row]')];
  let matched:Set<string>|null=null;
  let searchApi:Promise<SearchApi>|undefined;
  let revision=0;
  const apply=()=>{
    const params=new URL(location.href).searchParams;
    const category=archive.dataset.fixedCategory||params.get('category')||'';
    const level=params.get('level')||'';
    const tag=params.get('tag');
    const series=params.get('series');
    let count=0;
    rows.forEach(row=>{
      row.hidden=!!((category&&row.dataset.category!==category)||(level&&row.dataset.level!==level)||(tag&&!row.dataset.tags?.split('|').includes(tag))||(series&&row.dataset.series!==series)||(matched&&!matched.has(row.dataset.id!)));
      if(!row.hidden) count++;
    });
    archive.querySelectorAll<HTMLElement>('[data-month]').forEach(month=>{month.hidden=![...month.querySelectorAll<HTMLElement>('[data-row]')].some(row=>!row.hidden);});
    archive.querySelector('[data-result-count]')!.textContent=plural(archive,'count',count);
    (archive.querySelector('[data-empty]') as HTMLElement).hidden=count>0;
    archive.querySelectorAll<HTMLElement>('[data-filter-group]').forEach(group=>group.querySelectorAll<HTMLButtonElement>('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.value===(params.get(group.dataset.filterGroup!)||'')))));
  };
  const runSearch=async()=>{
    const ownRevision=++revision;
    const query=search.value.trim();
    const status=archive.querySelector('[data-search-status]')!;
    const results=archive.querySelector('[data-search-results]')!;
    results.replaceChildren();
    if(!query){matched=null;status.textContent='';apply();return;}
    status.textContent=archive.dataset.searching??'';
    try {
      const modulePath='/pagefind/pagefind.js';
      searchApi ??= (import(/* @vite-ignore */ modulePath) as Promise<SearchApi>).then(async api => {
        // Keep WASM compilation under the search page's CSP.
        await api.options({ noWorker: true });
        return api;
      });
      const response=await (await searchApi).search(query);
      const data=await Promise.all(response.results.map(result=>result.data()));
      if(ownRevision!==revision)return;
      matched=new Set(data.map(item=>decodeURI(item.url).split('/').filter(Boolean).pop()!));
      apply();
      status.textContent=plural(archive,'matches',data.length);
      const visibleIds=new Set(rows.filter(row=>!row.hidden).map(row=>row.dataset.id));
      data.filter(item=>visibleIds.has(decodeURI(item.url).split('/').filter(Boolean).pop()!)).slice(0,10).forEach(item=>{
        const link=document.createElement('a');link.className='search-result';link.href=item.url;
        const title=document.createElement('strong');title.textContent=item.meta.title||item.url;
        const excerpt=document.createElement('p');
        excerpt.textContent=item.excerpt.replace(/<[^>]*>/g,'');
        link.append(title,excerpt);results.append(link);
      });
    } catch {if(ownRevision===revision){matched=null;apply();status.textContent=archive.dataset.searchError??'';}}
  };
  const update=()=>{apply();void runSearch();};
  archive.querySelectorAll<HTMLElement>('[data-filter-group]').forEach(group=>group.querySelectorAll<HTMLButtonElement>('button').forEach(button=>button.addEventListener('click',()=>{
    const url=new URL(location.href);const key=group.dataset.filterGroup!;
    if(button.dataset.value)url.searchParams.set(key,button.dataset.value);else url.searchParams.delete(key);
    history.pushState(null,'',url);update();
  })));
  let timer:ReturnType<typeof setTimeout>;
  search.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(()=>{const url=new URL(location.href);if(search.value)url.searchParams.set('q',search.value);else url.searchParams.delete('q');history.replaceState(null,'',url);void runSearch();},180);});
  archive.querySelector('[data-reset]')?.addEventListener('click',()=>{history.pushState(null,'',location.pathname);search.value='';matched=null;update();});
  window.addEventListener('popstate',()=>{search.value=queryParam();update();});
  search.value=queryParam();update();
}
const progress=document.querySelector<HTMLProgressElement>('[data-reading-progress]');
if(progress){let ticking=false;const update=()=>{const article=document.querySelector('[data-article-body]')!;const rect=article.getBoundingClientRect();progress.value=Math.max(0,Math.min(100,(-rect.top/(rect.height-window.innerHeight))*100));ticking=false;};window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(update);ticking=true;}},{passive:true});window.addEventListener('resize',update);update();}
document.querySelector<HTMLButtonElement>('[data-copy]')?.addEventListener('click',async event=>{const button=event.currentTarget as HTMLButtonElement;try{await navigator.clipboard.writeText(location.href);button.textContent=button.dataset.done??'';}catch{button.textContent=button.dataset.fallback??'';}});
const save=document.querySelector<HTMLButtonElement>('[data-save]');
if(save){const key=`saved:${location.pathname}`;try{save.setAttribute('aria-pressed',String(localStorage.getItem(key)==='true'));}catch{/* Storage may be unavailable. */}save.addEventListener('click',()=>{try{const on=save.getAttribute('aria-pressed')!=='true';localStorage.setItem(key,String(on));save.setAttribute('aria-pressed',String(on));save.textContent=(on?save.dataset.saved:save.dataset.label)??'';}catch{save.textContent=save.dataset.fallback??'';}});}

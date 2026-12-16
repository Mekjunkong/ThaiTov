const $ = selector => document.querySelector(selector);
const mobile = matchMedia('(max-width: 1100px)');
function init() {
  const menu = $('#toggle'), nav = $('#nav'), group = $('details');
  function openMenu(open) {
    menu.hidden = !mobile.matches;
    nav.hidden = mobile.matches && !open;
    menu.setAttribute('aria-expanded',String(open));
    group.open = false;
  }
  openMenu(false);
  mobile.onchange = () => openMenu(false);
  menu.onclick = () => openMenu(nav.hidden);
  document.onkeydown = event => {
    if(event.key !== 'Escape') return;
    if(group.open) {group.open=false; $('summary').focus()}
    else if(mobile.matches && !nav.hidden) {openMenu(false); menu.focus()}
  };
  document.onclick = e => {if(!group.contains(e.target)) group.open=false};
  const lang = document.documentElement.lang;
  if($('#sample')){
    const sample = $('#sample'), day=$('#day'), bags=$('#bags');
    sample.value=lang;
    sample.onchange=()=>{
      const trip=$('#trip');
      trip.lang=sample.value;
      trip.dir=trip.lang==='he'?'rtl':'ltr';
      trip.textContent={th:'ทัวร์เดินตลาด · เจอกันที่ประตูไหน?',en:'Market walking tour · Which gate do we meet at?',he:'סיור רגלי בשוק · באיזה שער נפגשים?'}[trip.lang];
    };
    sample.onchange();
    day.oninput=bags.oninput=()=> {
      $('#example').textContent=[day,bags].map(el=>el.labels[0].textContent+' · '+(el.validity.valid && el.value || '…')).join(' / ');
    };
    day.oninput();
  }
  if(!$('#inputs'))return;
  const site=$('#site'),none=$('#none'),goal=$('#goal'),tier=$('#tier'),inputs=$('#inputs'),result=$('#result');
  const copy=$('#copy'), share=$('#share'), feedback=$('#feedback');
  copy.onclick=async()=>{
    try{await navigator.clipboard.writeText($('pre').textContent);feedback.textContent=copy.dataset.ok}
    catch{window.getSelection()?.selectAllChildren($('pre'));feedback.textContent=copy.dataset.fail}
  };
  share.hidden=!navigator.share;
  share.onclick=async()=>{try{await navigator.share({text:$('pre').textContent})}catch(e){if(e.name!=='AbortError')feedback.textContent=copy.dataset.fail}};
  const reset=()=>{
    feedback.textContent='';
    site.value=goal.value=tier.value=$('pre').textContent='';
    none.checked=site.disabled=false;
    result.hidden=true;
    inputs.hidden=$('#clear').hidden=false;
    for(const field of [site,goal]) error(field,false);
  };
  function error(field,bad) {
    $('#'+field.id+'Error').hidden=!bad;
    field.setAttribute('aria-invalid',String(bad));
    return bad;
  }
  reset();
  if([...tier.options].some(o=>o.value===location.hash.slice(1))) tier.value=location.hash.slice(1);
  none.onchange=()=>{site.disabled=none.checked;error(site,false)};
  $('#clear').onclick=()=>{
    reset();
    history.replaceState(null,'',location.pathname);
    site.focus();
  };
  $('#edit').onclick=()=>{
    inputs.hidden=false; result.hidden=true; $('pre').textContent=''; goal.focus();
  };
  $('#preview').onclick=()=>{
    let valid=false;
    try {
      const u=new URL(site.value);
      valid=/^https?:\/\/[^/\s]/i.test(site.value) && !/\s/.test(site.value) && !u.username && !u.password && !!u.hostname;
    } catch {}
    const badSite=error(site,!none.checked&&!valid),badGoal=error(goal,!goal.value.trim());
    if(badSite||badGoal) return (badSite?site:goal).focus();
    $('pre').textContent=[none.checked?none.labels[0].textContent:'\u2066'+site.value+'\u2069',goal.value.trim(),tier.value].filter(Boolean).join('\n\n');
    feedback.textContent='';inputs.hidden=true; result.hidden=false; $('#headline').focus();
  };
  window.onpagehide=reset;
  document.querySelectorAll('.langs a').forEach(a=>a.onclick=e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    const values=[site.value,none.checked,goal.value,tier.value,!result.hidden];
    const next=pages[a.lang];
    history.replaceState(null,'',a.href);
    document.documentElement.lang=a.lang;
    document.documentElement.dir=a.lang==='he'?'rtl':'ltr';
    document.title=next.title;
    $('meta[name=description]').content=next.description;
    $('link[rel=canonical]').href='https://thaitov.com'+location.pathname;
    document.body.replaceChildren(next.body.cloneNode(true));
    init();
    $('#site').value=values[0]; $('#none').checked=values[1]; $('#none').onchange();
    $('#goal').value=values[2]; $('#tier').value=values[3];
    if(values[4]) $('#preview').click();
    else $('.langs [aria-current]').focus();
  });
}
const pages={};
for(const el of document.querySelectorAll('template')) pages[el.lang]={body:el.content,title:el.dataset.title,description:el.dataset.description};
init();

const choices = document.querySelectorAll('.choices button');
choices.forEach(button => button.addEventListener('click', () => {
  choices.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
  document.querySelectorAll('.journey').forEach(panel => panel.hidden = panel.lang !== button.lang);
}));

(function(){
"use strict";
var D=document,R=D.documentElement,S=window.SITE||{};
function $(s,c){return (c||D).querySelector(s)}
function $$(s,c){return Array.prototype.slice.call((c||D).querySelectorAll(s))}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function ss(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){return null}}
function el(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
function toast(m){var t=$("#toast");if(!t){t=el("div");t.id="toast";t.setAttribute("role","status");t.style.cssText="position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#0b2a66;color:#fff;padding:10px 20px;border-radius:999px;z-index:99;font-size:.92rem;box-shadow:0 8px 24px rgba(0,0,0,.3);transition:opacity .3s;opacity:0;max-width:90vw;text-align:center";D.body.appendChild(t)}
t.textContent=m;t.style.opacity=1;clearTimeout(t._t);t._t=setTimeout(function(){t.style.opacity=0},2600)}

/* ---------- theme ---------- */
var TH=["royal","emerald","cream","black"],TN=["Royal Blue","Emerald","Cream","Black"],ti=0,ab=$("#ac");
function setT(n){ti=n;if(n===0)R.removeAttribute("data-accent");else R.setAttribute("data-accent",TH[n]);if(ab)ab.textContent="Theme: "+TN[n];ls("ac",String(n))}
var sv=parseInt(ls("ac"),10);if(sv>0&&sv<4)setT(sv);
if(ab)ab.onclick=function(){setT((ti+1)%4)};

/* ---------- reveal (with fail-safe so content never stays hidden) ---------- */
(function(){var e=$$(".rv");function all(){e.forEach(function(x){x.classList.add("in")})}
if(!("IntersectionObserver" in window)){all();return}
var o=new IntersectionObserver(function(a){a.forEach(function(i){if(i.isIntersecting){i.target.classList.add("in");o.unobserve(i.target)}})},{threshold:.08});
e.forEach(function(x){o.observe(x)});setTimeout(all,2500)})();

/* ---------- language + typed text (home page only) ---------- */
var ur=false,lt=$("#lt"),ty=$("#typed");
if(ty){var EN=["Sociologist","MPhil Scholar","Educator","Researcher","Singer"],UR=["ماہرِ سماجیات","ایم فل اسکالر","معلم","محقق","گلوکار"],i=0,j=0,d=false;
var still=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
(function tick(){var w=(ur?UR:EN)[i];if(still||ur){ty.textContent=w;setTimeout(function(){i=(i+1)%EN.length;tick()},ur?2200:2600);return}
if(!d){j++;ty.textContent=w.slice(0,j);if(j===w.length){d=true;return setTimeout(tick,1600)}}else{j--;ty.textContent=w.slice(0,j);if(j===0){d=false;i=(i+1)%EN.length}}
setTimeout(tick,d?45:85)})()}
if(lt)lt.onclick=function(){ur=!ur;j=0;d=false;i=0;
$$("[data-ur]").forEach(function(e){if(!e.dataset.en)e.dataset.en=e.innerHTML;e.innerHTML=ur?e.dataset.ur:e.dataset.en});
R.lang=ur?"ur":"en";R.dir=ur?"rtl":"ltr";this.textContent=ur?"English":"اردو"};

/* ---------- lightbox ---------- */
var lb=$("#lb");
if(lb){var li=$("img",lb);$$(".gal img").forEach(function(m){m.addEventListener("click",function(){li.src=m.src;lb.classList.add("on")})});
lb.onclick=function(){lb.classList.remove("on")};D.addEventListener("keydown",function(e){if(e.key==="Escape")lb.classList.remove("on")})}

/* ---------- API ---------- */
var API=(S.api||"").trim();
var cid=ls("cid");if(!cid){cid="c"+Math.random().toString(36).slice(2)+Date.now().toString(36);ls("cid",cid)}
function get(p){if(!API)return Promise.reject({offline:true});
return fetch(API+(API.indexOf("?")>-1?"&":"?")+new URLSearchParams(p).toString()).then(function(r){return r.json()})}
function post(b){if(!API)return Promise.reject({offline:true});
return fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(b)}).then(function(r){return r.json()})}
window.SiteAPI={get:get,post:post,has:!!API};

var bootP=null;
function boot(){if(bootP)return bootP;
bootP=new Promise(function(res){
if(!API)return res(null);
try{var c=JSON.parse(ss("boot")||"null");if(c&&Date.now()-c.t<60000)return res(c.d)}catch(e){}
get({action:"boot"}).then(function(d){if(d&&d.ok){ss("boot",JSON.stringify({t:Date.now(),d:d}));res(d)}else res(null)}).catch(function(){res(null)})});
return bootP}

/* ---------- likes ---------- */
function liked(){try{return JSON.parse(ls("liked")||"[]")}catch(e){return[]}}
function setCount(k,n){$$('[data-like="'+k+'"] [data-lc]').forEach(function(e){e.textContent=n})}
var local=function(){try{return JSON.parse(ls("lcount")||"{}")}catch(e){return{}}};
var likeBtns=$$("[data-like]");
if(likeBtns.length){var L=liked();
likeBtns.forEach(function(b){var k=b.dataset.like;if(L.indexOf(k)>-1)b.classList.add("on");
b.addEventListener("click",function(){var k=b.dataset.like,L=liked();
if(L.indexOf(k)>-1){toast("You have already liked this. Thank you!");return}
L.push(k);ls("liked",JSON.stringify(L));$$('[data-like="'+k+'"]').forEach(function(x){x.classList.add("on")});
var cur=parseInt($("[data-lc]",b).textContent,10)||0;setCount(k,cur+1);toast("Thank you for the like");
if(!API){var lc=local();lc[k]=1;ls("lcount",JSON.stringify(lc));return}
post({action:"like",item:k,cid:cid}).then(function(r){if(r&&r.ok&&typeof r.count==="number")setCount(k,r.count);try{sessionStorage.removeItem("boot")}catch(e){}}).catch(function(){})})});
boot().then(function(d){if(d&&d.likes)likeBtns.forEach(function(b){var k=b.dataset.like;setCount(k,d.likes[k]||0)});
else{var lc=local();likeBtns.forEach(function(b){var k=b.dataset.like;if(lc[k])setCount(k,1)})}})}

/* ---------- share ---------- */
$$("[data-share]").forEach(function(b){b.addEventListener("click",function(){var u=location.href,t=D.title;
if(navigator.share){navigator.share({title:t,url:u}).catch(function(){})}
else if(navigator.clipboard){navigator.clipboard.writeText(u).then(function(){toast("Link copied")},function(){toast(u)})}else toast(u)})});

/* ---------- comments ---------- */
var cm=$("#comments");
function initComments(cm){var item=cm.dataset.item;
cm.appendChild(el("h2","","Comments"));
var list=el("div");list.id="cmlist";cm.appendChild(list);
var f=el("form","form");f.innerHTML='<label>Your name<input name="n" maxlength="60" required autocomplete="name"></label><label>Your comment<textarea name="m" rows="3" maxlength="1000" required></textarea></label><input class="hp" name="hp" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn" type="submit">Post comment</button><p class="note">Comments appear after approval. Please be respectful; abusive or promotional comments are removed.</p>';
var m=el("div","msg");m.setAttribute("role","status");cm.appendChild(f);cm.appendChild(m);
function show(t,c){m.className="msg "+c;m.textContent=t}
function render(a){list.textContent="";if(!a||!a.length){list.appendChild(el("p","empty",API?"No comments yet. Be the first to comment.":"Comments will be available once the website backend is connected."));return}
a.forEach(function(c){var d=el("div","cmi");d.appendChild(el("b","",c.name));d.appendChild(el("small","",c.time||""));d.appendChild(el("p","",c.text));list.appendChild(d)})}
render([]);
if(API)get({action:"comments",item:item}).then(function(r){render(r&&r.comments)}).catch(function(){});
f.onsubmit=function(e){e.preventDefault();if(!API){show("Comments are not switched on yet. Please try again later.","er");return}
var b=$("button",f);b.disabled=true;
post({action:"comment",item:item,name:f.n.value,text:f.m.value,hp:f.hp.value,cid:cid}).then(function(r){b.disabled=false;
if(r&&r.ok){f.reset();show(r.approved?"Thank you! Your comment is live.":"Thank you! Your comment will appear after approval.","ok");if(r.approved)get({action:"comments",item:item}).then(function(x){render(x.comments)})}
else show((r&&r.error)||"Could not send. Please try again.","er")}).catch(function(){b.disabled=false;show("Network problem. Please try again.","er")})}}
if(cm&&cm.dataset.item)initComments(cm);

/* ---------- contact form ---------- */
var cf=$("#cf");
if(cf){var cmsg=$("#cmsg");function cshow(t,c){cmsg.className="msg "+c;cmsg.textContent=t}
cf.onsubmit=function(e){e.preventDefault();
if(!API){location.href="mailto:"+S.email+"?subject="+encodeURIComponent("Message from website")+"&body="+encodeURIComponent(cf.m.value+"\n\n"+cf.n.value);return}
var b=$("button",cf);b.disabled=true;
post({action:"contact",name:cf.n.value,email:cf.e?cf.e.value:"",message:cf.m.value,hp:cf.hp?cf.hp.value:""}).then(function(r){b.disabled=false;
if(r&&r.ok){cf.reset();cshow("Thank you! Your message has been received.","ok")}else cshow((r&&r.error)||"Could not send. Please try again.","er")}).catch(function(){b.disabled=false;cshow("Network problem. Please try again or email directly.","er")})}}

/* ---------- guest article submission ---------- */
var wf=$("#wf");
if(wf){var wm=$("#wmsg");function wshow(t,c){wm.className="msg "+c;wm.textContent=t}
var bd=wf.body,cnt=$("#wcount");function upd(){cnt.textContent=bd.value.length+" characters (minimum 600)"}bd.addEventListener("input",upd);upd();
wf.onsubmit=function(e){e.preventDefault();
if(!API){wshow("Submissions are not switched on yet. Please try again later, or email your article.","er");return}
if(bd.value.length<600){wshow("Your article is too short. Please write at least 600 characters.","er");return}
if(!wf.agree.checked){wshow("Please confirm the declaration.","er");return}
var b=$("button",wf);b.disabled=true;
post({action:"submit",name:wf.n.value,email:wf.e.value,category:wf.c.value,title:wf.t.value,body:bd.value,hp:wf.hp.value}).then(function(r){b.disabled=false;
if(r&&r.ok){wf.reset();upd();wshow("Thank you! Your article has been received and will be published after review.","ok")}else wshow((r&&r.error)||"Could not send. Please try again.","er")}).catch(function(){b.disabled=false;wshow("Network problem. Please try again.","er")})}}

/* ---------- community articles list / reader ---------- */
var gl=$("#guest-list");
if(gl)boot().then(function(d){gl.textContent="";var p=d&&d.posts;
if(!p||!p.length){gl.appendChild(el("p","empty","No community articles yet. Be the first: use the Publish Your Research page."));return}
p.forEach(function(x){var a=el("a","lk");a.href=gl.dataset.root+"articles-read.html?id="+encodeURIComponent(x.id);
a.appendChild(el("small","",x.category||"Community"));a.appendChild(el("b","",x.title));a.appendChild(el("span","",x.excerpt||""));a.appendChild(el("em","","By "+x.author+" →"));gl.appendChild(a)})});
var rd=$("#read");
if(rd){var id=new URLSearchParams(location.search).get("id");var st=$("#rstatus");
if(!id||!API){st.textContent=API?"Article not found.":"This article cannot be loaded because the website backend is not connected yet."}
else get({action:"post",id:id}).then(function(r){if(!r||!r.ok){st.textContent="This article was not found or is not published.";return}
var p=r.post;st.remove();D.title=p.title+" | Community Articles";$("#rtitle").textContent=p.title;$("#rmeta").textContent="By "+p.author+" · "+(p.category||"Community")+" · "+(p.time||"");
var body=$("#rbody");p.body.split(/\n\s*\n/).forEach(function(t){if(t.trim())body.appendChild(el("p","",t.trim()))});
$("#rwrap").style.display="";var cmx=$("#comments");cmx.dataset.item="post:"+id;initComments(cmx);
var lk=$("[data-like]");lk.dataset.like="post:"+id;lk.classList.toggle("on",liked().indexOf("post:"+id)>-1);
boot().then(function(d){setCount("post:"+id,(d&&d.likes&&d.likes["post:"+id])||0)});
}).catch(function(){st.textContent="Network problem. Please try again."})}

/* ---------- Reviews link in menu and footer ---------- */
(function(){var a=$('.nav ul a[href="contact.html"]');
if(a&&a.parentNode&&a.parentNode.parentNode&&!$('.nav ul a[href="reviews.html"]')){var li=el("li"),x=el("a","","Reviews");x.href="reviews.html";li.appendChild(x);a.parentNode.parentNode.insertBefore(li,a.parentNode)}
var pf=$(".pagefoot");if(pf&&!$('.pagefoot a[href="reviews.html"]')){var y=el("a","","Reviews");y.href="reviews.html";pf.appendChild(y)}})();

/* ---------- visitor counter (shown in footer) ---------- */
(function(){if(!API)return;var fw=$("footer .wrap");if(!fw)return;
var p=el("p","vis");p.style.cssText="margin:0 0 10px;opacity:.9";fw.insertBefore(p,fw.lastChild);
function showV(n){if(typeof n==="number")p.textContent="Visitors: "+n.toLocaleString()}
if(!ss("visited")){post({action:"visit",cid:cid}).then(function(r){if(r&&r.ok){ss("visited","1");showV(r.visitors)}}).catch(function(){})}
else boot().then(function(d){if(d)showV(d.visitors)})})();

/* ---------- reviews page ---------- */
var rvw=$("#reviews");
if(rvw){var rl=$("#rvlist"),rs=$("#rvsum"),rf=$("#rvf"),rm=$("#rvmsg"),rating=0,stars=$$("#rvstars button");
function rshow(t,c){rm.className="msg "+c;rm.textContent=t}
function paint(n){stars.forEach(function(b,i){b.classList.toggle("on",i<n)})}
stars.forEach(function(b,i){b.addEventListener("click",function(){rating=i+1;paint(rating)})});
function star(n){var s="";for(var i=1;i<=5;i++)s+=i<=n?"\u2605":"\u2606";return s}
function loadR(){if(!API){rs.textContent="Reviews will be available once the website backend is connected.";return}
get({action:"reviews"}).then(function(r){rl.textContent="";
if(!r||!r.ok||!r.reviews.length){rs.textContent="No reviews yet. Be the first to review.";return}
rs.textContent=star(Math.round(r.average))+"  "+r.average.toFixed(1)+" out of 5  ("+r.reviews.length+" review"+(r.reviews.length>1?"s":"")+")";
r.reviews.forEach(function(x){var d=el("div","cmi");d.appendChild(el("b","",x.name));d.appendChild(el("small","",star(x.rating)+"  "+(x.time||"")));if(x.text)d.appendChild(el("p","",x.text));rl.appendChild(d)})}).catch(function(){rs.textContent="Could not load reviews. Please try again."})}
loadR();
rf.onsubmit=function(e){e.preventDefault();
if(!API){rshow("Reviews are not switched on yet. Please try again later.","er");return}
if(!rating){rshow("Please tap the stars to give a rating.","er");return}
var b=$("button[type=submit]",rf);b.disabled=true;
post({action:"review",name:rf.n.value,rating:rating,text:rf.m.value,hp:rf.hp.value,cid:cid}).then(function(r){b.disabled=false;
if(r&&r.ok){rf.reset();rating=0;paint(0);rshow("Thank you! Your review will appear after approval.","ok")}else rshow((r&&r.error)||"Could not send. Please try again.","er")}).catch(function(){b.disabled=false;rshow("Network problem. Please try again.","er")})}}

/* ---------- ads + support (settings: sheet overrides config.js) ---------- */
function applySettings(s){s=s||{};var def=S.settings||{};function v(k){return (s[k]!==undefined&&s[k]!==""?s[k]:def[k])||""}
var on=String(v("ads_enabled")).toUpperCase()==="TRUE",cl=String(v("adsense_client")),sl=String(v("ad_slot"));
var okc=/^ca-pub-\d{8,20}$/.test(cl),oks=/^\d{5,20}$/.test(sl);
var slots=$$(".ad");
if(on&&okc&&oks){var sc=el("script");sc.async=true;sc.crossOrigin="anonymous";sc.src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client="+cl;D.head.appendChild(sc);
slots.forEach(function(a){var ins=el("ins","adsbygoogle");ins.style.display="block";ins.setAttribute("data-ad-client",cl);ins.setAttribute("data-ad-slot",sl);ins.setAttribute("data-ad-format","auto");ins.setAttribute("data-full-width-responsive","true");a.appendChild(ins);a.style.display="";
try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(e){}})}
var sb=$("#support-links");
if(sb){sb.textContent="";var any=false;
function line(l,t){var p=el("p");p.appendChild(el("b","",l+": "));p.appendChild(D.createTextNode(t));sb.appendChild(p);any=true}
function link(l,u){if(!/^https:\/\/[^\s"'<>]+$/.test(u))return;var a=el("a","btn",l);a.href=u;a.rel="noopener";a.target="_blank";sb.appendChild(a);any=true}
if(v("support_message")){sb.appendChild(el("p","",v("support_message")));any=true}
if(v("support_jazzcash"))line("JazzCash",v("support_jazzcash"));
if(v("support_easypaisa"))line("Easypaisa",v("support_easypaisa"));
link("Buy me a coffee",v("support_bmc"));link("PayPal",v("support_paypal"));
if(!any)sb.appendChild(el("p","empty","Support options will appear here soon."))}}
D.addEventListener("DOMContentLoaded",function(){});
$$(".ad").forEach(function(a){a.style.display="none"});
boot().then(function(d){applySettings(d&&d.settings)});

/* ---------- song links ---------- */
$$("[data-song]").forEach(function(a){var u=(S.songs||{})[a.dataset.song];if(u&&/^https:\/\//.test(u)){a.href=u;a.style.display="";a.target="_blank";a.rel="noopener"}});

/* ---------- download / save as PDF button on every inner page ---------- */
(function(){var p=location.pathname.split("/").pop()||"index.html";if(/^(index\.html|admin\.html|404\.html)$/i.test(p))return;var m=$("#main");if(!m||$(".dl",m))return;
var d=el("div","dl"),b=el("button","btn","Download / Save as PDF");b.type="button";b.title="Choose 'Save as PDF' in the print window";b.addEventListener("click",function(){window.print()});d.appendChild(b);m.insertBefore(d,m.firstChild)})();
})();

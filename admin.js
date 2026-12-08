window.addEventListener("load",function(){
"use strict";
var D=document;function $(s,c){return (c||D).querySelector(s)}
function el(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
var API=window.SiteAPI,key=null,data=null,tab="over";
var lf=$("#lf"),lm=$("#lmsg"),pn=$("#panel");
function call(b){b.action="admin";b.key=key;return API.post(b)}
try{key=sessionStorage.getItem("ak")}catch(e){}
if(key)load();
lf.onsubmit=function(e){e.preventDefault();if(!API||!API.has){lm.className="msg er";lm.textContent="Backend is not connected yet (see SETUP-GUIDE).";return}
key=lf.k.value;load()};
function load(){call({op:"list"}).then(function(r){
if(!r||!r.ok){lm.className="msg er";lm.textContent=(r&&r.error)||"Could not sign in";key=null;try{sessionStorage.removeItem("ak")}catch(e){}return}
try{sessionStorage.setItem("ak",key)}catch(e){}
data=r;$("#login").style.display="none";pn.style.display="";draw()}).catch(function(){lm.className="msg er";lm.textContent="Network problem or backend not connected."})}
function act(sheet,id,status,del){call(del?{op:"delete",sheet:sheet,id:id}:{op:"status",sheet:sheet,id:id,status:status}).then(function(r){if(r&&r.ok)load();else alert((r&&r.error)||"Failed")})}
function btn(t,f,c){var b=el("button","ab"+(c?" "+c:""),t);b.type="button";b.onclick=f;return b}
function draw(){pn.textContent="";var tabs=el("div","tabs");
[["over","Overview"],["com","Comments"],["art","Articles"],["msg","Messages"],["set","Ads and Support"]].forEach(function(t){tabs.appendChild(btn(t[1],function(){tab=t[0];draw()},tab===t[0]?"on":""))});
tabs.appendChild(btn("Sign out",function(){try{sessionStorage.removeItem("ak")}catch(e){}location.reload()}));pn.appendChild(tabs);
if(tab==="over")over();else if(tab==="com")comments();else if(tab==="art")arts();else if(tab==="msg")msgs();else sets()}
function over(){var l=data.likes,t=0,k=Object.keys(l).sort(function(a,b){return l[b]-l[a]});k.forEach(function(x){t+=l[x]});
var pc=data.comments.filter(function(c){return c.status==="Pending"}).length,pa=data.submissions.filter(function(c){return c.status==="Pending"}).length,pm=data.messages.filter(function(c){return c.status==="Pending"}).length;
pn.appendChild(el("h2","","Waiting for you"));
pn.appendChild(el("p","",pc+" comments to approve, "+pa+" articles to review, "+pm+" unread messages."));
pn.appendChild(el("h2","","Likes (total "+t+")"));var tb=el("table");k.forEach(function(x){var r=el("tr");r.appendChild(el("td","",x));r.appendChild(el("td","",String(l[x])));tb.appendChild(r)});
if(!k.length)pn.appendChild(el("p","empty","No likes yet."));else pn.appendChild(tb)}
function rowEl(head,sub,text,tools){var r=el("div","row");r.appendChild(el("b","",head));r.appendChild(el("small","",sub));if(text)r.appendChild(el("p","",text));var t=el("div","tools");tools.forEach(function(x){t.appendChild(x)});r.appendChild(t);return r}
function std(sheet,x){return [btn("Approve",function(){act(sheet,x.id,"Approved")}),btn("Reject",function(){act(sheet,x.id,"Rejected")}),btn("Delete",function(){if(confirm("Delete permanently?"))act(sheet,x.id,null,true)})]}
function comments(){if(!data.comments.length)pn.appendChild(el("p","empty","No comments yet."));
data.comments.forEach(function(c){pn.appendChild(rowEl(c.name+"  ["+c.status+"]",c.time+" on "+c.item,c.text,std("Comments",c)))})}
function arts(){if(!data.submissions.length)pn.appendChild(el("p","empty","No articles submitted yet."));
data.submissions.forEach(function(c){pn.appendChild(rowEl(c.title+"  ["+c.status+"]",c.name+" <"+c.email+"> · "+c.category+" · "+c.time,c.body,std("Submissions",c)))})}
function msgs(){if(!data.messages.length)pn.appendChild(el("p","empty","No messages yet."));
data.messages.forEach(function(c){pn.appendChild(rowEl(c.name+"  ["+c.status+"]",c.email+" · "+c.time,c.text,[btn("Mark read",function(){act("Messages",c.id,"Read")}),btn("Delete",function(){if(confirm("Delete permanently?"))act("Messages",c.id,null,true)})]))})}
function sets(){var S=data.settings,f=el("form","form");
pn.appendChild(el("p","note","Ads need an approved Google AdSense account. Support details appear on the Support page. Leave a field empty to hide it."));
["ads_enabled","adsense_client","ad_slot","support_message","support_jazzcash","support_easypaisa","support_bmc","support_paypal","comments_auto_approve","notify_email"].forEach(function(k){var l=el("label","",k.replace(/_/g," "));var i=el("input");i.name=k;i.value=S[k]||"";i.maxLength=300;l.appendChild(i);f.appendChild(l)});
var b=el("button","btn","Save settings");b.type="submit";f.appendChild(b);var m=el("div","msg");f.appendChild(m);
f.onsubmit=function(e){e.preventDefault();var v={};Array.prototype.forEach.call(f.querySelectorAll("input"),function(i){v[i.name]=i.value});
call({op:"settings",values:v}).then(function(r){m.className="msg "+(r&&r.ok?"ok":"er");m.textContent=r&&r.ok?"Saved. Changes appear on the site within a minute.":"Failed"})};
pn.appendChild(f)}
});

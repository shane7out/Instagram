/* INSIGHTS (Shane 2026-12-26: "I want analytics ... how many people walked in, how many used the gift card ..."). Reads what the owner screen already holds on this device: reservations, the waitlist, orders, receipts, gift cards and members. Numbers appear in place, never counting up. */
var ITZ={{json:timezone}},IDN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function ip2(n){return (n<10?'0':'')+n}
function iaddD(s,n){var p=s.split('-'),t=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]+n));return t.getUTCFullYear()+'-'+ip2(t.getUTCMonth()+1)+'-'+ip2(t.getUTCDate())}
function idow(s){var p=s.split('-');return new Date(Date.UTC(+p[0],+p[1]-1,+p[2])).getUTCDay()}
function iusd(c){return '$'+((c||0)/100).toFixed(2).replace(/\.00$/,'')}
function ymdOf(ms){var o={};new Intl.DateTimeFormat('en-US',{timeZone:ITZ,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date(ms)).forEach(function(x){o[x.type]=x.value});return o.year+'-'+ip2(+o.month)+'-'+ip2(+o.day)}
function drawInsights(){var V=$('v8');if(!V)return;V.textContent='';var o=ost(),t0=ymdOf(Date.now()),days=[];for(var i=6;i>=0;i--)days.push(iaddD(t0,-i));
 var res=o.reservations||[],wl=o.waitlist||[],ord=o.orders||[],rcp=o.receipts||[],gcs=o.giftcards||[],mem=Object.keys(o.members||{}).map(function(k){return o.members[k]});
 var inRes=function(r){return r.status==='arrived'||r.status==='seated'},inWl=function(w){return w.status==='seated'};
 function stats(list){var g=el('div','stats');list.forEach(function(x){var s=el('div','stat');s.appendChild(el('b',null,String(x[0])));s.appendChild(el('span',null,x[1]));g.appendChild(s)});return g}
 function card(title,sub){var c=el('div','card');c.appendChild(el('h3',null,title));if(sub)c.appendChild(el('p','muted',sub));V.appendChild(c);return c}
 // the door today
 var rt=res.filter(function(r){return r.date===t0&&r.status!=='cancelled'}),rin=rt.filter(inRes),wt=wl.filter(function(w){return ymdOf(w.at)===t0}),win=wt.filter(inWl),sum=function(a,f){return a.reduce(function(n,x){return n+(f(x)||0)},0)};
 var door=sum(rin,function(r){return r.party})+sum(win,function(w){return w.party});
 var c1=card('Through the door today','Guests the host has checked in or seated. Reservations and walk-ins together.');c1.appendChild(stats([[door,'Through the door'],[rin.length,'Reservations arrived'],[win.length,'Walk-ins seated'],[rt.filter(function(r){return r.status==='noshow'}).length,'No shows']]));
 c1.appendChild(stats([[rt.length,'Booked today'],[wt.length,'Walk-ins today'],[rt.filter(function(r){return r.status==='booked'}).length,'Still to arrive'],[wl.filter(function(w){return w.status==='waiting'||w.status==='ready'}).length,'Waiting now']]));
 // seven days
 var per=days.map(function(d){var a=res.filter(function(r){return r.date===d&&inRes(r)}),b=wl.filter(function(w){return ymdOf(w.at)===d&&inWl(w)});return{d:d,n:sum(a,function(r){return r.party})+sum(b,function(w){return w.party})}}),mx=Math.max.apply(null,per.map(function(x){return x.n}).concat([1]));
 var c2=card('The last seven days','Guests through the door each day.');var bars=el('div','ibars');per.forEach(function(x){var r=el('div','ibar');r.appendChild(el('span','il',IDN[idow(x.d)]+(x.d===t0?' (today)':'')));var t=el('div','it'),f=el('i');f.style.width=Math.round(x.n/mx*100)+'%';t.appendChild(f);r.appendChild(t);r.appendChild(el('span','iv',String(x.n)));bars.appendChild(r)});c2.appendChild(bars);
 // money
 var okR=rcp.filter(function(r){return r.status==='approved'}),okO=ord.filter(function(r){return r.status!=='cancelled'&&r.status!=='rejected'}),gUsed=gcs.filter(function(g){return g.status==='used'});
 var inDay=function(ms){return ymdOf(ms)===t0},in7=function(ms){return days.indexOf(ymdOf(ms))>-1};
 var c3=card('Money in, last seven days','What this screen can see. Card and debit payments are watched in your payment system once it is connected (see below).');
 c3.appendChild(stats([[iusd(sum(okR.filter(function(r){return in7(r.at)}),function(r){return r.total||r.claimed})),'Receipts total'],[okR.filter(function(r){return in7(r.at)}).length,'Receipts approved'],[iusd(sum(okO.filter(function(r){return in7(r.at)}),function(r){return typeof r.total==='number'?r.total:0})),'Orders total'],[okO.filter(function(r){return in7(r.at)}).length,'Orders placed']]));
 c3.appendChild(stats([[gcs.filter(function(g){return in7(g.at)}).length,'Gift cards bought'],[iusd(sum(gcs.filter(function(g){return in7(g.at)}),function(g){return g.paid})),'Gift card sales'],[gUsed.filter(function(g){return in7(g.usedAt||0)}).length,'Gift cards used'],[iusd(sum(gcs.filter(function(g){return g.status==='active'}),function(g){return g.cents})),'Gift credit unused']]));
 // guests
 var c4=card('Your guests');c4.appendChild(stats([[mem.length,'Members'],[mem.filter(function(m){return m.joined&&in7(m.joined)}).length,'New this week'],[mem.filter(function(m){return m.em}).length,'With an email'],[mem.filter(function(m){return m.ph}).length,'With a phone']]));
 // marketing, honestly
 var c5=card('Ads and marketing','Facebook, Instagram and YouTube ads are bought and watched in each platform\u2019s own ad account. This screen does not spend money or read your ads yet.');
 [['Facebook and Instagram ads','Needs your Meta ad account'],['Google and YouTube ads','Needs your Google Ads account'],['Card and debit payments','Needs your payment system (Toast, Stripe or Square)']].forEach(function(x){var r=el('div','irow');r.appendChild(el('b',null,x[0]));r.appendChild(el('span','muted',x[1]));c5.appendChild(r)});
 c5.appendChild(el('p','muted','Connecting these needs your own accounts and a secure key typed into the service, never into this page, and each one is a new outside connection that needs your OK first.'))}

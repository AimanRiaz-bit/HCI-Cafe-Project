const items=[['Karak Chai',120,'Drinks','☕','Strong milk tea with cardamom.'],['Cold Coffee',350,'Drinks','🥤','Chilled coffee with cream.'],['Mint Lemonade',220,'Drinks','🍋','Fresh lemon and mint.'],['Club Sandwich',480,'Food','🥪','Chicken, egg and salad with fries.'],['Zinger Burger',520,'Food','🍔','Crispy chicken fillet burger.'],['Fries',250,'Food','🍟','Salted crispy potato fries.'],['Chocolate Cake',300,'Dessert','🍰','Soft slice with chocolate sauce.'],['Brownie',260,'Dessert','🍫','Warm fudge brownie.']];
const $=s=>document.querySelector(s);
const get=(k,d)=>JSON.parse(localStorage.getItem(k))??d, set=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
let cart=get('cart',{});
const here=location.pathname.split('/').pop()||'index.html';
const count=()=>Object.values(cart).reduce((a,b)=>a+b,0);
const sum=()=>Object.entries(cart).reduce((a,[i,q])=>a+items[i][1]*q,0);
function nav(){$('header').innerHTML='<nav><a class="logo" href="index.html">Chai Corner</a>'+[['index','Home'],['menu','Menu'],['scan','Scan QR'],['cart',`Cart (${count()})`],['status','Order status'],['about','About'],['contact','Contact'],['login','Login']].map(([p,n])=>`<a href="${p}.html" class="${here===p+'.html'?'on':''}">${n}</a>`).join('')+'</nav>'}
function toast(t){$('#toast')?.remove();document.body.insertAdjacentHTML('beforeend',`<div id="toast" role="status">${t}</div>`);setTimeout(()=>$('#toast')?.remove(),2000)}
function change(i,n){cart[i]=(cart[i]||0)+n;if(cart[i]<1)delete cart[i];set('cart',cart);nav();if($('#cart'))drawCart()}
function add(i){change(i,1);toast(items[i][0]+' added to cart')}
const card=([n,p,,e],i)=>`<div class="card"><div class="icon">${e}</div><h3>${n}</h3><p>Rs. ${p}</p><a class="btn alt" href="item.html?id=${i}">Details</a> <button onclick="add(${i})">Add to cart</button></div>`;
function drawCart(){const r=Object.entries(cart);$('#cart').innerHTML=r.length?r.map(([i,q])=>`<div class="row"><span>${items[i][0]}</span><span><button onclick="change(${i},-1)" aria-label="Remove one">−</button> ${q} <button onclick="change(${i},1)" aria-label="Add one">+</button></span><span>Rs. ${items[i][1]*q}</span></div>`).join('')+`<h3>Total: Rs. ${sum()}</h3><a class="btn" href="checkout.html">Go to checkout</a>`:'<p>Your cart is empty.</p><a class="btn" href="menu.html">Choose items</a>'}
function form(id,check){$(id)?.addEventListener('submit',e=>{e.preventDefault();const m=e.target.querySelector('.msg');m.className='msg';m.textContent=check(m,e.target)||m.textContent})}
const v=id=>$('#'+id).value.trim();
nav();
if($('#popular'))$('#popular').innerHTML=[0,4,6].map(i=>card(items[i],i)).join('');
if($('#list')){let c='All';const draw=()=>{const q=$('#search').value.toLowerCase();$('#list').innerHTML=items.map((x,i)=>(c==='All'||x[2]===c)&&x[0].toLowerCase().includes(q)?card(x,i):'').join('')||'<p>Nothing found. Try another word.</p>'};['All','Drinks','Food','Dessert'].forEach(n=>{const b=document.createElement('button');b.className='alt';b.textContent=n;b.onclick=()=>{c=n;draw()};$('#filters').append(b,' ')});$('#search').oninput=draw;draw()}
if($('#item')){const i=+new URLSearchParams(location.search).get('id')||0,x=items[i]||items[0];$('#item').innerHTML=`<div class="icon">${x[3]}</div><h1>${x[0]}</h1><p>${x[4]}</p><h3>Rs. ${x[1]}</h3><button onclick="add(${items.indexOf(x)})">Add to cart</button> <a class="btn alt" href="menu.html">Back to menu</a>`}
if($('#cart'))drawCart();
if($('#pay')){$('#total').textContent='Total: Rs. '+sum();$('#table').value=get('table','')}
form('#pay',()=>{if(!count())return'Your cart is empty. Add an item first.';if(v('name').length<3)return'Enter your name (at least 3 letters).';if(!/^\d{11}$/.test(v('phone')))return'Enter an 11 digit phone number.';if(!(+v('table')>=1&&+v('table')<=20))return'Enter a table number from 1 to 20.';set('order',{table:v('table'),total:sum(),time:Date.now()});set('cart',{});location.href='status.html'});
if($('#status')){const o=get('order',null);const draw=()=>{const s=Math.floor((Date.now()-o.time)/10000);$('#status').innerHTML=`<p>Table ${o.table}, total Rs. ${o.total}</p>`+['Order received','Being prepared','Served to your table'].map((t,i)=>`<div class="row"><span>${t}</span><span>${i<=s?'✅':'⏳'}</span></div>`).join('')};if(o){draw();setInterval(draw,1000)}else $('#status').innerHTML='<p>No order yet.</p><a class="btn" href="menu.html">Order now</a>'}
form('#login',()=>{if(!/^\S+@\S+\.\S+$/.test(v('email')))return'Enter a valid email address.';if(v('pass').length<6)return'Password needs at least 6 characters.';location.href='index.html'});
form('#scan',()=>{const t=+v('tno');if(!(t>=1&&t<=20))return'Enter a table number from 1 to 20.';set('table',t);location.href='menu.html'});
form('#fb',(m,f)=>{if(v('fname').length<3||v('text').length<10)return'Enter your name and a message of at least 10 characters.';f.reset();m.className='msg ok';m.textContent='Thank you, your feedback was received (demo).'});

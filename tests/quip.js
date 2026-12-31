const Q=require('../app/quip.js'),assert=require('assert');
console.log('puns',Q.bank.length,'unique',new Set(Q.bank).size,'length',Math.min(...Q.bank.map(b=>b.length)),Math.max(...Q.bank.map(b=>b.length)));
Q.bank.forEach(b=>{assert(/^[A-Z ,.'?-]+$/.test(b),b);b.split(/[ -]/).forEach(w=>{if(w.length>12)console.log('long',w)})});
for(const lv of [1,2,3,4]){let seen=[];const n=Q.band(lv).length,ids=new Set();for(let i=0;i<n;i++){const g=Q.generate(lv,seen);seen=g.seen;ids.add(g.id);assert.equal([...g.cipher].map(c=>g.key[c]||c).join(''),Q.bank[g.id]);assert(Object.entries(g.key).every(([a,b])=>a!==b));assert.equal(new Set(Object.values(g.key)).size,26);assert.equal(g.given.length,[5,3,1,0][lv-1]);assert(g.given.every(c=>g.cipher.includes(c)))}
assert.equal(ids.size,n);assert.equal(Q.generate(lv,seen).seen.length,1);console.log('level',lv,n,'puns before a repeat; e.g.',Q.bank[Q.band(lv)[lv>2?n-1:0]])}

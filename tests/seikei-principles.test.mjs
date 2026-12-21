import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statementKey,principleFor} from '../seikei-principles.mjs';
import {compile,activeCatalog,preservePublished} from '../tools/build-seikei-principles.mjs';

test('variants bind to the displayed proposition; no inherited or personal-answer hint',()=>{
 const q={id:'a',prompt:'test',answer:0,choices:['a','b']},other={...q,prompt:'reverse',answer:1};
 const pack={version:1,items:{a:{[statementKey(q)]:'base',[statementKey(other)]:'reverse'}}};
 assert.equal(principleFor(pack,q),'base');assert.equal(principleFor(pack,other),'reverse');
 for(const changed of [{...q,answer:1},{...q,choices:['c','a']},{...q,prompt:'replacement'}])assert.equal(principleFor(pack,changed),null);
 for(const key of ['answerFields','choiceSet']){
   const original={id:'a',prompt:'f',[key]:key==='answerFields'?[{label:'a',answer:'1'}]:{options:['1','2'],answers:['1']}};
   const edited={...original,[key]:key==='answerFields'?[{label:'a',answer:'2'}]:{options:['1','2'],answers:['2']}};
   assert.notEqual(statementKey(original),statementKey(edited));
 }
 assert.equal(principleFor(null,q),null);
});
test('wrong scope, edits in derived presentations, held/ambiguous/missing variants never leak into pack',()=>{
 const catalog=activeCatalog(),rows=[],base='教科書に即したテスト用補足。',alt='反転の補足。';
 const revised=[...catalog.values()].find(x=>x.changedBase&&x.alt);
 const good=[...catalog.values()].find(x=>!x.derived&&!x.changedBase&&!x.changedAlt&&x.alt);
 assert.ok(good&&revised);
 const row=(id,status='add')=>({id,status,base,alt});
 rows.push(row(good.q.id),row(revised.q.id),row('not-active'),{...row('inactiveVerify'),status:'verify'});
 const {pack,report}=compile(rows,catalog);assert.deepEqual(Object.keys(pack.items),[good.q.id]);assert.equal(report.ignored.length,1);
 assert.equal(Object.keys(compile([{...row(good.q.id),alt:null}],catalog).pack.items).length,0);
 assert.equal(Object.keys(compile([row(good.q.id),{...row(good.q.id),base:'指摘あり'}],catalog).pack.items).length,0);
 assert.equal(Object.keys(compile([row(good.q.id,'verify')],catalog).pack.items).length,0);
 assert.equal(Object.keys(compile([{...row(revised.q.id),baseKey:statementKey(revised.q),altKey:statementKey(revised.alt)}],catalog).pack.items).length,1);
});


test('later review publishes new forms without dropping or replacing earlier notes',()=>{
 const previous={version:1,items:{a:{key:'published'},b:{key:'old',other:'unchanged'}}};
 const candidate={version:1,items:{a:{key:'attempted replacement',newKey:'new form'},c:{key:'new question'}}};
 const {pack,preservation}=preservePublished(previous,candidate,[{id:'b',status:'verify'}]);
 assert.deepEqual(pack.items,{a:{key:'published',newKey:'new form'},b:{key:'old',other:'unchanged'},c:{key:'new question'}});
 assert.deepEqual(preservation.flaggedExisting,['b']);
 assert.deepEqual(preservation.preservedTextConflicts,[{id:'a',key:'key'}]);
 assert.equal(preservation.existingForms,3);
 assert.equal(preservation.newForms,2);
});
test('invisible characters are removed; source/log fragments are held out',()=>{
 const q={id:'a',prompt:'term'},catalog=new Map([['a',{q}]]);
 const write=base=>compile([{id:'a',status:'add',base,alt:null}],catalog);
 assert.equal(principleFor(write('UN\u200bCED').pack,q),'UNCED');
 assert.deepEqual(write('理由。 https://example.org/a').pack.items,{});
});

test('alternate-only publication requires opt in, exact two keys and independently certified current base explanation',()=>{
 const base={id:'example',prompt:'本文',explanation:'根拠つきの既存本文。',answer:0},alt={...base,prompt:'別の命題',answer:1};
 const catalog=new Map([[base.id,{q:base,alt,changedBase:true,changedAlt:true}]]);
 const row={id:base.id,status:'add',base:null,alt:'反転で決め手になる理由。',baseKey:statementKey(base),altKey:statementKey(alt),
  baseIndependentlyCertified:true,baseCertificationText:base.explanation,note:'既存説明が判断理由を直接説明していることを確認。'};
 const options={allowCertifiedAlternateOnly:true};
 assert.equal(compile([row],catalog).report.missingAlt.length,1);
 const {pack}=compile([row],catalog,options);
 assert.equal(principleFor(pack,base),null);
 assert.equal(principleFor(pack,alt),row.alt);
 for(const tweak of [{baseKey:'stale'},{altKey:'stale'},{baseIndependentlyCertified:false},{note:''},{baseCertificationText:'前回の解説'}]){
   assert.equal(compile([{...row,...tweak}],catalog,options).report.publishedForms,0);
 }
 assert.equal(compile([{...row,status:'verify'}],catalog,options).report.publishedForms,0);
});

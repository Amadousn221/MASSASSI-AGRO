import assert from 'node:assert/strict';
import test from 'node:test';
import {financeCsv,reportKind} from '../src/lib/finance/csv.ts';
const base={integrity_ok:true,basis:'confirmation_cohort_current',start:'2026-12-01',end:'2026-12-10',granularity:'day',cohort:{confirmed_xof:'9007199254740993'},economics:{goods_margin_xof:null},flow:{net_xof:'-5'},series:[],products:[]};
const product={product_name:'Tomate',packaging_label:'Caisse',unit_code:'kg',pack_quantity:'12.500',delivered_value_xof:'9007199254740993',delivered_cost_xof:null,goods_margin_xof:null,unknown_lines:'1'};
test('CSV: exact amounts, negative numeric values, unknown and UTF8 BOM',()=>{
 const csv=financeCsv(base,'summary');assert.equal(csv.charCodeAt(0),0xfeff);
 assert.ok(csv.includes('"confirmed_xof";9007199254740993;"XOF";"connu"'));
 assert.ok(csv.includes('"goods_margin_xof";;"XOF";"indisponible"'));
 assert.ok(csv.includes('"net_xof";-5;"XOF";"connu"'));
 assert.equal(financeCsv({...base,products:null},'products'),null);
 assert.throws(()=>financeCsv({...base,integrity_ok:false},'summary'));
 assert.throws(()=>financeCsv({...base,flow:{net_xof:'=1+1'}},'summary'));
 assert.equal(reportKind('bad'),false);
});
test('CSV: neutralize formula prefixes, quote separators and quotes',()=>{
 for(const value of ['=1+1','+1','-2','@SUM(1)','  =1','\tformula','\rformula','\nformula','＝1','＋1','－1','＠SUM(1)']){
  const csv=financeCsv({...base,products:[{...product,product_name:value}]},'products');
  assert.ok(csv.includes(';"'+ "'" +value.replaceAll('"','""')+'";'),JSON.stringify(value));
 }
 const csv=financeCsv({...base,products:[{...product,product_name:'Tomate; "rouge"\nlot'}]},'products');
 assert.ok(csv.includes(';"Tomate; ""rouge""\nlot";'));
});

import assert from 'node:assert/strict'
import {balance,cycle} from './jornadas.mjs'
const r={date:'2028-02-29',start:'22:00',end:'06:30',planned:'08:00',pause:30}
assert.equal(balance([r],-60).net,-60)
assert.equal(balance([r,{...r,date:'2028-02-28',off:true}],30).net,-450)
assert.throws(()=>balance([r,r],0))
assert.throws(()=>balance([{...r,pause:510}],0))
const a=cycle('2028-02','2028-01-31','19:00','',true)
assert.equal(a.list.length,29)
assert.equal(a.list[0].fromYesterday,true)
assert.equal(a.list.filter(x=>x.duty).length,14)
assert.equal(a.end,'07:00')
assert.equal(cycle('2028-03','2028-01-31','19:00','',true).list[0].duty,true)
const b=cycle('2027-01','2027-02-07','09:00','17:00',false)
assert.deepEqual(b.list.filter(x=>!x.duty).map(x=>x.key.slice(-2)),['03','10','17','24','31'])
assert.equal(b.list[0].holiday,'Confraternização Universal')
assert.equal(b.list[0].duty,true)
console.log('Ciclos e saldos OK')

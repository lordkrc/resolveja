import assert from 'node:assert/strict'
import {calculate} from './dist/financas.mjs'
for(const [v,result] of [[1000,'1.621,00'],[2222.17,'1.777,74'],[2222.18,'1.777,75'],[3703.99,'2.518,65'],[4500,'2.518,65']]){
 assert.ok((await calculate(51,[v,v,v]))[0].includes(result),String(v))
}
for(const [days,rate] of [[180,'22,5'],[181,'20'],[360,'20'],[361,'17,5'],[720,'17,5'],[721,'15']]){
 assert.ok((await calculate(53,[1000,10,days,120]))[2].includes('('+rate+'%)'))
}
assert.ok((await calculate(52,['Homem','Depois',65,15,0,180]))[3].includes('5 ano'))
assert.ok((await calculate(50,[1000,'Aprendiz',10,0]))[0].includes('200,00'))
assert.ok((await calculate(54,[1000,12,8.5,0]))[0].includes('1.059,50'))
assert.ok((await calculate(56,[2027])).some(s=>s.includes('28/03')&&s.includes('Páscoa')))

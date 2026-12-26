import { stocks, num, signed } from './market'

export const monthNames=Array.from({length:12},(_,i)=>new Date(2025,i,1).toLocaleDateString('en-IN',{month:'long'}))
const round=(n:number)=>Math.round(n*100)/100
const monthsBefore=(year:number,month:number,offset:number)=>new Date(year,month-offset,1)
const compound=(returns:number[])=>round((returns.reduce((value,r)=>value*(1+r/100),1)-1)*100)
const seasonData={
  Summer:{range:'March–June',focus:'Cooling & refreshment',description:'Hotter weather can raise demand for cooling appliances and cold beverages.',symbols:['VOLTAS','VBL']},
  Monsoon:{range:'July–September',focus:'Rural & crop demand',description:'Rainfall and sowing conditions can influence demand for tractors and agricultural inputs.',symbols:['M&M','COROMANDEL']},
  Festive:{range:'October–November',focus:'Jewellery & retail',description:'Festival shopping and gifting can boost store visits and demand for discretionary goods.',symbols:['TITAN','TRENT']},
  Winter:{range:'December–February',focus:'Travel & apparel',description:'Holiday travel and cooler weather can support hotels and seasonal clothing sales.',symbols:['INDHOTEL','PAGEIND']},
} as const
const cases:Record<string,{business:string; evidence:string; risk:string; base:number}> = {
  VOLTAS:{business:'Room air conditioner demand can rise ahead of peak heat.',evidence:'Sample results show better cooling-unit volumes, while the mock dealer survey shows inventory building.',risk:'A mild summer or heavy discounting could reduce sell-through and compress margins.',base:18},
  VBL:{business:'Higher temperatures can increase demand for cold drinks and single-serve packs.',evidence:'Sample results show higher beverage volumes; the mock distribution update shows better cold-drink availability.',risk:'Input costs, rain, and weaker demand could offset the volume lift.',base:15},
  'M&M':{business:'A healthy monsoon can support farm income and tractor purchases.',evidence:'Sample results show firmer tractor bookings, but the mock rainfall outlook is uneven across regions.',risk:'Uneven rainfall and higher financing costs could delay rural purchases.',base:11},
  COROMANDEL:{business:'Kharif sowing can concentrate demand for fertilisers and crop inputs.',evidence:'Sample results show steady crop-input volumes; the mock sowing update indicates regional differences in planting.',risk:'Rainfall delays, higher raw-material prices and subsidy changes could weaken the seasonal benefit.',base:13},
  TITAN:{business:'Festival gifting and wedding-related purchases can lift jewellery demand.',evidence:'Sample results show greater jewellery store traffic, while the mock market brief indicates elevated gold prices.',risk:'A sharp rise in gold prices could reduce purchase volumes even if sales values rise.',base:17},
  TRENT:{business:'Festive collections and gifting can draw more shoppers into apparel stores.',evidence:'Sample results show healthy store traffic; the mock trading update also shows heavier promotional activity.',risk:'Discounts or weak same-store sales may limit the profit benefit.',base:12},
  INDHOTEL:{business:'Holiday and wedding travel can lift hotel occupancy and room rates.',evidence:'Sample results show improving bookings; the mock travel update reports stronger leisure demand.',risk:'High room rates, transport disruptions, or added room supply may curb gains.',base:16},
  PAGEIND:{business:'Cooler weather can increase demand for thermals and layered apparel.',evidence:'The sample channel update shows a build in winter inventory, but mock results show mixed apparel growth.',risk:'Warmer weather or elevated inventory could increase markdowns.',base:8},
}

export function seasonFor(month:number){
  return month>=2&&month<=5?'Summer':month>=6&&month<=8?'Monsoon':month>=9&&month<=10?'Festive':'Winter'
}
const sampleReturn=(index:number,year:number,month:number)=>{
  const t=(year-2023)*12+month
  if(index<0)return round(.65+2.1*Math.sin(t*.72)+1.25*Math.cos(t*1.31))
  const wave=Math.sin(t*(.33+index%5*.11)+index*1.81)
  const base=(index%7-3)*.57+wave*4.2+Math.sin(t*1.22+index*2.11)*2.35
  const seasonal=seasonData[seasonFor(month)].symbols.some(symbol=>symbol===stocks[index]?.symbol)?1.55:0
  return round(base+seasonal)
}
export function timeLabel(d:Date){return d.toLocaleDateString('en-IN',{month:'short',year:'2-digit'})}

export function performanceFor(year:number,month:number){
  const benchmark=sampleReturn(-1,year,month)
  const rows=stocks.map((s,i)=>{
    const returns=Array.from({length:12},(_,offset)=>{const d=monthsBefore(year,month,offset);return {label:timeLabel(d),value:sampleReturn(i,d.getFullYear(),d.getMonth())}})
    const [latest,previous,earlier]=returns.map(item=>item.value)
    const relative=round(latest-benchmark), quarter=compound(returns.slice(0,3).map(r=>r.value)), annual=compound(returns.map(r=>r.value))
    const trend=latest>=0
      ? previous<0?'Recent improvement':earlier>0&&previous>0?'Consistent strength':'Positive month'
      : previous<0&&latest>previous?'Starting to recover':previous<0&&earlier<0?'Continued decline':latest<previous?'Losing momentum':'Weak month'
    const score=Math.max(0,Math.min(100,Math.round(50+latest*3+relative*1.5+quarter*.65)))
    return {s,latest,relative,quarter,annual,trend,score,history:returns.slice(0,6).reverse()}
  }).sort((a,b)=>b.score-a.score||b.latest-a.latest)
  return {benchmark,rows:rows.map((r,i)=>({...r,rank:i+1}))}
}
export type PerformanceRow=ReturnType<typeof performanceFor>['rows'][number]
export function performanceNote(row:PerformanceRow){
  const [prior,latest]=row.history.slice(-2)
  const direction=latest.value>prior.value?'improved':latest.value<prior.value?'weakened':'was unchanged'
  return `The selected month ${direction} versus the prior month (${signed(prior.value)}% to ${signed(latest.value)}%). The stock ${row.relative>0?'outperformed':row.relative<0?'lagged':'matched'} NIFTY 50${row.relative===0?'':` by ${num(Math.abs(row.relative))} percentage points`}. ${row.quarter>=0?'The trailing quarter is positive.':'The trailing quarter remains negative.'} Price history alone does not establish a cause.`
}

export function seasonalFor(month:number,currentYear:number){
  const season=seasonFor(month), theme=seasonData[season]
  const entries=stocks.map((s,index)=>{
    const research=cases[s.symbol]??null
    const businessSeason=(Object.keys(seasonData) as (keyof typeof seasonData)[]).find(key=>seasonData[key].symbols.some(symbol=>symbol===s.symbol))??null
    const inSeason=businessSeason===season
    const history=Array.from({length:5},(_,i)=>{
      const year=currentYear-5+i
      return {label:String(year),value:sampleReturn(index,year,month),sales:research&&inSeason?research.base+((year*13+index*7)%23)-11:null}
    })
    const wins=history.filter(r=>r.value>0).length
    const salesPoints=history.flatMap(r=>r.sales===null?[]:[r.sales])
    const salesRise=salesPoints.filter(r=>r>0).length
    const average=round(history.reduce((a,r)=>a+r.value,0)/history.length)
    const salesAverage=salesPoints.length?round(salesPoints.reduce((a,r)=>a+r,0)/salesPoints.length):null
    const recommendation=!inSeason?(businessSeason?'Outside demand window':'No seasonal thesis'):wins>=4&&salesRise>=4?'Research candidate':wins>=2?'Watch for confirmation':'Mixed price history'
    return {s,research,businessSeason,inSeason,history,wins,salesRise,average,salesAverage,recommendation}
  }).sort((a,b)=>Number(b.inSeason)-Number(a.inSeason)||b.wins-a.wins||b.average-a.average)
  const sectors=[...new Set(stocks.map(s=>s.sector))].map(name=>{
    const group=entries.filter(row=>row.s.sector===name)
    return {name,count:group.length,matches:group.filter(row=>row.inSeason).length}
  }).sort((a,b)=>b.matches-a.matches||a.name.localeCompare(b.name))
  return {season,theme,entries,sectors}
}
export type SeasonalEntry=ReturnType<typeof seasonalFor>['entries'][number]

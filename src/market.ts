export type Stock = { symbol: string; name: string; sector: string; price: number; change: number; volume: number; cap: number; tone: string }

const rows: [string,string,string,number,number,number,number,string][] = [
  ['TATAMOTORS','Tata Motors','Automobile',728.45,-4.28,18.6,268000,'blue'],
  ['WIPRO','Wipro','Technology',251.30,-3.62,12.4,262000,'violet'],
  ['INFY','Infosys','Technology',1542.65,-3.15,9.8,640000,'blue'],
  ['TCS','Tata Consultancy Services','Technology',3642.80,-2.54,3.2,1318000,'violet'],
  ['ITC','ITC','FMCG',428.70,1.82,15.7,535000,'amber'],
  ['RELIANCE','Reliance Industries','Energy',1374.25,2.14,11.2,1860000,'amber'],
  ['HDFCBANK','HDFC Bank','Financials',1867.35,1.66,10.1,1420000,'blue'],
  ['ICICIBANK','ICICI Bank','Financials',1388.55,1.39,8.8,978000,'red'],
  ['SBIN','State Bank of India','Financials',802.55,-1.84,17.2,717000,'blue'],
  ['LT','Larsen & Toubro','Industrials',3618.10,2.67,2.3,498000,'blue'],
  ['ADANIENT','Adani Enterprises','Industrials',2455.20,-5.18,6.5,283000,'blue'],
  ['VEDL','Vedanta','Metals',448.60,-3.96,14.3,175000,'green'],
  ['JSWSTEEL','JSW Steel','Metals',981.30,-2.27,5.3,240000,'violet'],
  ['HINDALCO','Hindalco Industries','Metals',643.55,-2.75,7.6,145000,'amber'],
  ['TECHM','Tech Mahindra','Technology',1497.25,-2.82,4.4,146000,'red'],
  ['COALINDIA','Coal India','Energy',403.60,-1.98,8.2,249000,'green'],
  ['ONGC','Oil & Natural Gas Corp.','Energy',246.45,-2.13,13.1,308000,'blue'],
  ['BAJFINANCE','Bajaj Finance','Financials',906.70,-2.32,5.1,560000,'blue'],
  ['ASIANPAINT','Asian Paints','Consumer',2381.50,-1.71,2.6,229000,'violet'],
  ['SUNPHARMA','Sun Pharmaceutical','Healthcare',1706.50,-1.64,2.0,409000,'amber'],
  ['AXISBANK','Axis Bank','Financials',1158.90,-1.52,9.4,359000,'red'],
  ['NTPC','NTPC','Energy',336.15,-1.45,10.4,326000,'blue'],
  ['POWERGRID','Power Grid Corporation','Energy',290.40,-1.32,12.8,270000,'green'],
  ['MARUTI','Maruti Suzuki','Automobile',12307.25,-1.25,1.1,387000,'red'],
  ['HCLTECH','HCL Technologies','Technology',1673.20,-1.14,3.6,454000,'green'],
  ['BHARTIARTL','Bharti Airtel','Telecom',1852.45,-1.05,3.8,1080000,'red'],
  ['VOLTAS','Voltas','Consumer Durables',1268.40,1.24,2.1,41900,'blue'],
  ['VBL','Varun Beverages','FMCG',512.80,0.88,4.5,173000,'blue'],
  ['M&M','Mahindra & Mahindra','Automobile',2984.65,1.41,3.6,371000,'red'],
  ['COROMANDEL','Coromandel International','Agri Inputs',2240.30,-0.68,0.7,65800,'green'],
  ['TITAN','Titan Company','Retail',3519.20,1.12,1.4,312000,'amber'],
  ['TRENT','Trent','Retail',5589.45,-0.82,1.6,199000,'violet'],
  ['INDHOTEL','Indian Hotels Company','Hospitality',743.60,0.94,2.8,106000,'amber'],
  ['PAGEIND','Page Industries','Apparel',42165.80,-0.49,0.04,47000,'violet'],
]
export const stocks: Stock[] = rows.map(([symbol,name,sector,price,change,volume,cap,tone]) => ({symbol,name,sector,price,change,volume,cap,tone}))
export const stock = (symbol: string) => stocks.find(s => s.symbol === symbol) ?? stocks[0]
export const num = (n: number, digits = 2) => n.toLocaleString('en-IN', {minimumFractionDigits: digits, maximumFractionDigits: digits})
export const money = (n: number) => `₹${num(n)}`
export const signed = (n: number, digits = 2) => `${n >= 0 ? '+' : '−'}${num(Math.abs(n), digits)}`
export const prior = (s: Stock) => s.price / (1+s.change/100)
export const dateAt = (offset=0) => { const d = new Date(); d.setDate(d.getDate()+offset); return d }
export const dateText = (d: Date) => d.toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'})
export const verdict = (s: Stock) => ['TATAMOTORS','ITC','RELIANCE','LT'].includes(s.symbol) ? 'Potential Buying Opportunity' : s.change < -3.4 ? 'Further Downside Risk' : 'Wait and Watch'
export const evidence = (s: Stock) => s.symbol === 'TATAMOTORS' ? 'Weak monthly sales and softer export demand weighed on shares. The mock filing shows stable margins, but a recovery still depends on demand improving.' : s.change < 0 ? `The sample trading tape shows selling pressure in ${s.sector.toLowerCase()} and ${num(s.volume,1)}M shares traded. A softer outlook in the illustrative company update adds to near-term uncertainty.` : `The sample tape shows buyers returning to ${s.sector.toLowerCase()}. The illustrative company update indicates stable margins; the next earnings release is a useful check.`
export const researchTypes = ['Quick Analysis','Standard Analysis','Deep Analysis','News Investigation','Fundamental Analysis','Technical Analysis']
export type Status = 'Pending'|'Processing'|'Completed'|'Failed'|'Cancelled'
export type Job = {id: number; symbol: string; exchange: string; type: string; source: string; priority: string; time: number; status: Status; progress: number; notes: string}
export const seedJobs: Job[] = ([
  ['TATAMOTORS','Completed',100,'Market Scanner'],['INFY','Processing',42,'Market Scanner'],['WIPRO','Pending',0,'AI Opportunities'],['ITC','Completed',100,'Dividend Intelligence'],['TCS','Failed',0,'Manual'],['SBIN','Pending',0,'Market Scanner'],['LT','Completed',100,'Manual'],
] as [string,Status,number,string][]).map(([symbol,status,progress,source],i) => ({id:i+1,symbol,exchange:'NSE',type:researchTypes[i%3],source,priority:i<2?'High':'Normal',time:Date.now()-(i+1)*600000,status,progress,notes:''}))
export type Holding = { symbol: string; qty: number; avg: number }
export type Order = { id: string; symbol: string; side: 'Buy'|'Sell'; qty: number; type: 'Market'|'Limit'; price: number; status: 'Pending'|'Executed'|'Rejected'; fee: number; time: number; reason?: string }
export const initialHoldings: Holding[] = [{symbol:'RELIANCE',qty:40,avg:1320},{symbol:'HDFCBANK',qty:35,avg:1820},{symbol:'ITC',qty:100,avg:415}]
export const startCapital = 500000
export const initialOrders: Order[] = initialHoldings.map((h,i)=>({id:`MP-${1001+i}`,symbol:h.symbol,side:'Buy',qty:h.qty,type:'Market',price:h.avg,status:'Executed',fee:0,time:dateAt(-i-1).getTime()}))
export const dividendEvents = Array.from({length:12},(_,i)=> {
  const symbol = ['ITC','TCS','HDFCBANK','INFY','VEDL','COALINDIA'][i%6]
  return {symbol, amount:[7.5,11,22,20,8.5,5.25][i%6], date:dateAt(i===0?3:i===1?6:i===2?10:(i-2)*29), declared:i<6, kind:i%3===2?'Final':'Interim', frequency:i%2?'Quarterly':'Semiannual'}
})
export const ipos = [
  {name:'Aarohan Renewables',sector:'Renewable energy',category:'Upcoming IPOs',size:1840,low:280,high:295,lot:50,offset:5,sub:'Not open',verdict:'Neutral',confidence:72,growth:18,margin:12,debt:410,pe:31,peer:27,founder:'Energy infrastructure operators'},
  {name:'Deccan Precision Systems',sector:'Industrial components',category:'Open IPOs',size:960,low:390,high:410,lot:36,offset:-1,sub:'2.4×',verdict:'Subscribe',confidence:79,growth:22,margin:16,debt:155,pe:24,peer:28,founder:'Second-generation manufacturing executives'},
  {name:'Kaveri Digital Finance',sector:'Financial technology',category:'Recently Closed IPOs',size:1220,low:195,high:210,lot:70,offset:-5,sub:'5.1×',verdict:'Avoid',confidence:75,growth:11,margin:5,debt:620,pe:42,peer:29,founder:'Former consumer lending executives'},
  {name:'Western Grid Logistics',sector:'Logistics',category:'Listed IPOs',size:740,low:320,high:335,lot:44,offset:-13,sub:'11.2×',verdict:'Neutral',confidence:66,growth:14,margin:9,debt:225,pe:26,peer:25,founder:'Regional logistics operators'},
]

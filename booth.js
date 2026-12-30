const $=id=>document.getElementById(id)
import {bounceExpectation} from './sim.js'
import {broadcast,choose} from './radio.js'
export const names={
 block:'Defended',wood:'Bowled',played:'Played on',lbw:'LBW',pad:'Pad',batpad:'Bat & pad',keeper:'Keeper',slip:'Slip',wide:'Edged',inside:'Inside edge',short:'Fell short',leave:'Left',miss:'Beaten'
}
export const wicket=type=>['wood','played','keeper','slip','lbw'].includes(type)
const headline={wood:'Bowled!',played:'Played on!',lbw:'LBW!',pad:'Not out',batpad:'Not out',keeper:'Caught behind!',slip:'Caught at slip!',wide:'Edged away',leave:'Left alone'}
export const dir=b=>Math.abs(b.movement)<.018?0:Math.sign(b.movement)
const label=b=>['Away','Straight','In'][dir(b)+1]
function line(b,history,m){
 const d=dir(b),n=history.length,last=history[n-2]
 const trick=b.memory*d<-.76
 if(b.underBat&&b.end==='wood')return 'He played for the bounce. Under the bat and into the stumps!'
 if(b.underBat&&b.end==='miss')return 'Under the bat! Just missed the stumps.'
 if(b.end==='block'&&n<6&&bounceExpectation(history)>.85)return 'He’s expecting extra bounce now. Look how high he holds the bat.'
 const variants={
 block:['Right behind it. A very straight bat.','Solid in defence. No way through there.','Soft hands. Killed it at his feet.'],
 wood:['Through the gate! Listen to those stumps!'],
 played:['Dragged it on! A sliver of inside edge.'],
 lbw:['That’s straightened beautifully. Pad first. Up goes the finger!'],
 pad:[b.appeal?.reason+'. A loud appeal, but he survives.'],
 batpad:['A little tickle before the pad. That saves him.','They all go up! But there’s bat on that.'],
 keeper:['The faintest of touches! The keeper makes no mistake.'],
 slip:['Edged! And taken low at first slip!'],
 wide:['A thick edge, just wide of first slip.'],
 short:['Soft hands again. That’s dropped short.','Edged, but it dies on the grass.'],
 inside:['Inside edge! Just past the stumps.'],
 leave:['Too wide to tempt him. He lets it go.'],
 miss:[d>0?'That’s gone down leg.':'How has that missed the outside edge?']
 }
 if(trick&&wicket(b.end))return (d>0?'He played for the one going away. Back it comes! ':'He’s covering the one coming in. This one leaves him! ')+({wood:'Bowled!',lbw:'Plumb in front!',played:'Dragged on!',slip:'Taken at slip!',keeper:'Caught behind!'})[b.end]
 if(n<6&&!wicket(b.end)&&last&&dir(last)===d&&d&&Math.abs(m)>.78&&['block','short','miss'].includes(b.end)){
  return (b.end==='short'?'Short of slip. ':b.end==='miss'?'Beaten again. ':'Well defended. ')+(d<0?'Two away. Look how far across he’s getting.':'Two coming in. He’s guarding that front pad now.')
 }
 if(!wicket(b.end)&&n===6)return ({block:'Kept it out.',pad:b.appeal?.reason+'.',batpad:'Bat first.',leave:'Left alone.',short:'It drops short.',miss:'Beaten!',inside:'Inside edge!',wide:'Edged away!'})[b.end]+' He’s survived the over.'
 if(b.end==='block'&&d&&last&&dir(last)===d)return 'He’s seen that shape before. Right behind it.'
 const list=variants[b.end]
 return list[history.filter(a=>a.end===b.end).length%list.length]||list[0]
}
function describe(b){
 const a=b.bounce.angle,cm=Math.round(Math.abs(b.movement)*100)
 return 'Ball '+(b.i+1)+' · '+(cm?cm+' cm '+(b.movement<0?'away':'in'):'No swing')+' · '+Math.abs(a).toFixed(1)+'° '+(a<0?'out':a>0?'in':'upright')+' · '+b.bounce.rpm+' rpm · '+Math.round(b.batHeight*100)+' cm high at bat'+(b.appeal?' · '+b.appeal.reason:'')
}
export function review(history,m){
 const b=history.at(-1),win=wicket(b.end)
 $('result').textContent=headline[b.end]||names[b.end]
 $('detail').textContent=line(b,history,m)
 $('tally').textContent=['away','straight','in'].map((name,i)=>history.filter(a=>dir(a)===i-1).length+' '+name).join('   ·   ')
 const high=bounceExpectation(history)>.85
 $('lean').textContent=win?'Wicket on ball '+history.length:history.length===6?'Over complete':high?'Expecting extra bounce'+(Math.abs(m)>.78?(m<0?' + outswing':' + inswing'):''):Math.abs(m)<.33?'Guard balanced':(Math.abs(m)>.78?'Expecting ':'Leaning towards ')+(m<0?'outswing':'inswing')
 b.radio=choose(b,history,m,dir,win)
 const strip=$('strip');strip.replaceChildren()
 for(let i=0;i<6;i++){
  const a=history[i],button=document.createElement('button')
  if(a){
   button.dataset.ball=i
   const d=dir(a)
   const curve=d<0?'M19 23 Q19 10 5 5 M6 12 L5 5 L12 3':d>0?'M5 23 Q5 10 19 5 M18 12 L19 5 L12 3':'M12 23 V3 M6 9 L12 3 L18 9'
   button.innerHTML='<span><svg width="20" height="20" viewBox="0 0 24 24"><path d="'+curve+'" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>'+label(a)+'</span>'+names[a.end]
   button.classList.toggle('won',wicket(a.end))
   button.setAttribute('aria-label',describe(a)+' · '+names[a.end])
   button.onclick=()=>{
    $('detail').textContent=a.caption
    $('result').textContent=headline[a.end]||names[a.end]
    $('tag').textContent=a.tag
    broadcast(a.radio)
    for(const c of strip.children)c.classList.remove('selected')
    button.classList.add('selected');$('numbers').textContent=describe(a)
   }
  }else{button.disabled=true;button.textContent='0'+(i+1)}
  strip.append(button)
 }
 b.caption=$('detail').textContent
 b.tag=$('tag').textContent
 strip.children[history.length-1].click()
}

// ==UserScript==
// @name         BET ANALYZER LIVE - laboratório
// @namespace    bet-analyzer-lab
// @version      0.1.0
// @description  Teste de leitura da tabela fictícia, sem OCR e sem chamadas de rede.
// @match        https://eliasbasserker.github.io/bet-analyzer/teste-live.html*
// @run-at       document-end
// @grant        none
// @noframes
// ==/UserScript==
(()=>{
'use strict';
if(location.origin!=='https://eliasbasserker.github.io'||location.pathname!=='/bet-analyzer/teste-live.html'||window.top!==window.self)return;
if(document.getElementById('bal-panel'))return;
const table=document.getElementById('demo-rounds');if(!table)return;
const seen=new Set(),values=[];let observer=null,active=true;
function make(tag,text,parent){const el=document.createElement(tag);if(text)el.textContent=text;if(parent)parent.append(el);return el;}
const panel=make('section');panel.id='bal-panel';panel.style.cssText='background:#122c36;color:#eef4ff;border:1px solid #347f6b;border-radius:16px;padding:16px;margin:14px 0;font:16px system-ui,sans-serif;';table.parentElement.after(panel);
const heading=make('h2','BET ANALYZER LIVE',panel);heading.style.cssText='color:#54d6a0;font-size:20px;margin:0 0 10px';
const status=make('p','Monitorando tabela de demonstração',panel);status.setAttribute('role','status');
const count=make('p','',panel),rate=make('p','',panel),median=make('p','',panel),recent=make('p','',panel);
const note=make('p','Amostras fictícias. Frequências históricas não são previsões de rodadas.',panel);note.style.fontSize='13px';
const toggle=make('button','Pausar leitura',panel);toggle.type='button';toggle.style.cssText='width:100%;background:#214c48;color:#fff;padding:12px;border:1px solid #347f6b;border-radius:10px;font:inherit';
function parse(s){const m=s.trim().match(/^([0-9]{1,7}[.,][0-9]{2})[xX×]$/);return m?Number(m[1].replace(',','.')):null;}
function render(){const n=values.length;const p=n?100*values.filter(v=>v>=2).length/n:null;const sorted=[...values].sort((a,b)=>a-b);const mid=Math.floor(n/2);const m=n?(n%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2):null;count.textContent='Rodadas registradas: '+n.toLocaleString('pt-BR');rate.textContent='Frequência histórica ≥ 2x: '+(p===null?'—':p.toFixed(1).replace('.',',')+'%');median.textContent='Mediana: '+(m===null?'—':m.toFixed(2).replace('.',',')+'x');recent.textContent='Último resultado lido: '+(n?values[n-1].toFixed(2).replace('.',',')+'x':'—');}
function scan(){if(!active||document.hidden)return;for(const node of Array.from(table.children).reverse()){const id=node.dataset.roundId,v=parse(node.textContent||'');if(!id||!/^demo-\d+$/.test(id)||v===null||!Number.isFinite(v)||v<1||seen.has(id))continue;if(values.length>=10000){pause();status.textContent='Limite de 10 mil leituras atingido. Recarregue para um novo teste.';break;}seen.add(id);values.push(v);}render();}
function start(){if(observer)return;active=true;observer=new MutationObserver(scan);observer.observe(table,{childList:true,subtree:true,characterData:true});toggle.textContent='Pausar leitura';status.textContent='Monitorando tabela de demonstração';scan();}
function pause(){active=false;observer?.disconnect();observer=null;toggle.textContent='Retomar leitura';status.textContent='Leitura pausada';}
toggle.addEventListener('click',()=>active?pause():start());
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&active)scan();});
window.addEventListener('pagehide',pause);
start();
})();

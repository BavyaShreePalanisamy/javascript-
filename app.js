import { CATEGORIES, UNITS, formatNumber } from "./units.js";
import { getRecent, saveRecent, clearRecent, getFavourites, getTheme, saveTheme } from "./storage.js";
import { renderCategories, renderUnitOptions, renderResults, renderReference, renderFavourites, renderRecent, showToast } from "./ui.js";

let category="length", from="km", to="mile", recent=getRecent(), favourites=getFavourites();
const $=s=>document.querySelector(s);
const categoryInfo=id=>CATEGORIES.find(c=>c.id===id);
const unitLabel=(cat,id)=>UNITS[cat].units[id][0];

function updateAll() {
  renderCategories(category,selectCategory);
  $("#category-title").textContent=categoryInfo(category).name;
  $("#category-eyebrow").textContent=categoryInfo(category).name.toUpperCase()+" CONVERTER";
  renderUnitOptions(category,from,to);
  const result=renderResults(category,from,to,$("#input-value").value);
  renderReference(category,from);
  return result;
}
function selectCategory(id) {
  category=id;
  const keys=Object.keys(UNITS[category].units);
  from=keys[0];to=keys[1]||keys[0];
  $("#input-value").value="1";
  updateAll();
}
function recordConversion(result) {
  if(result===null || !Number.isFinite(result)) return;
  const item={id:Date.now()+"-"+Math.random().toString(16).slice(2),category,categoryLabel:categoryInfo(category).name,value:$("#input-value").value,from,to,fromLabel:from,toLabel:to,result:formatNumber(result),createdAt:new Date().toISOString()};
  saveRecent(item);recent=getRecent();renderRecent(recent,restoreRecent);
}
function restoreRecent(item) {
  category=item.category;from=item.from;to=item.to;$("#input-value").value=item.value;
  updateAll();showToast("Conversion restored");
}
function handleInput() {
  const result=updateAll();
  if(result!==null) recordConversion(result);
}
$("#category-tabs").addEventListener("click",e=>{if(e.target.closest("[data-category]")) return;});
$("#from-unit").addEventListener("change",e=>{from=e.target.value;handleInput();});
$("#to-unit").addEventListener("change",e=>{to=e.target.value;handleInput();});
$("#input-value").addEventListener("input",handleInput);
$("#swap-button").addEventListener("click",()=>{[from,to]=[to,from];updateAll();showToast("Units swapped");});
$("#copy-button").addEventListener("click",async()=>{
  const result=$("#output-value").textContent;
  if(result==="—"){showToast("Nothing to copy");return;}
  try{await navigator.clipboard.writeText(result);showToast("Result copied");}
  catch{showToast("Copy is not available in this browser");}
});
$("#clear-history").addEventListener("click",()=>{clearRecent();recent=[];renderRecent(recent,restoreRecent);showToast("Recent conversions cleared");});
$("#theme-toggle").addEventListener("click",()=>{const next=document.body.classList.contains("dark")?"light":"dark";document.body.classList.toggle("dark",next==="dark");saveTheme(next);});
renderFavourites(favourites,f=>{category=f.category;from=f.from;to=f.to;$("#input-value").value="1";updateAll();showToast("Favourite loaded");});
renderRecent(recent,restoreRecent);
const theme=getTheme();document.body.classList.toggle("dark",theme==="dark");
updateAll();

// Keyboard-first: Ctrl/Command + Enter focuses the value field; Escape resets it to 1.
document.addEventListener("keydown",e=>{
  if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){$("#input-value").focus();}
  if(e.key==="Escape" && document.activeElement===$("#input-value")){$("#input-value").value="1";handleInput();}
});

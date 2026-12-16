'use strict';
// The store list is deliberately independent of the previous checkout feed.
const dimensions = {"forest":[1536,1024],"forest-small":[820,710],"writing":[1472,981],"writing-small":[820,710],"sunset":[1600,900],"sunset-small":[820,710],"store":[1600,900],"store-small":[820,710],"logo":[160,160],"morning":[410,540],"breath":[410,544],"snack":[410,543],"evening":[410,487],"shumi":[410,533],"focus":[544,680],"pocky":[378,680],"lays":[359,500],"skittles":[287,360],"matcha":[134,360],"pepsi":[173,317],"mochi":[294,330],"kitkat":[442,317],"caplico":[297,622],"calbee":[413,539],"coffee":[529,680],"taro":[176,460],"mango":[590,590]};
const catalog = {
  coffee:['Mushroom Coffee','Melting Forest','morning','#e3d2ba','Instant coffee with cacao, rhodiola, L-theanine, and seven functional mushrooms. A warm start for anyone who likes to keep a jar on the desk.','Adaptogens'],
  focus:['WonderFocus','Plant People','morning','#daebf1','Citrus-flavored mushroom gummies with lion’s mane, cordyceps, and caffeine. Ask to see the 10-count pouch and ingredient panel.','Nootropics'],
  mango:['Mango Guava','Melting Forest','drinks','#deefb7','An energy drink with a tropical mango and guava pairing. Check the can for the current caffeine content.','Adaptogens'],
  intake:['Intake Breathing','Nasal bands','pause','#dbe9e6','An external magnetic nasal band that attaches across the nose. Ask our team to show you the band sizes and which tabs fit your kit.','Breathing accessories'],
  tea:['Teas','The tea shelf','evening','#ece7c9','Light and floral or something with a little more body? Tell us how you like your cup and ask which blends and caffeine-free options are on the shelf.','Teas'],
  cocoa:['Hot chocolate','The cocoa shelf','evening','#edd5be','For a chocolate night in, ask which cocoa blends are available. Check the pack for dairy and other allergens before choosing a mix.','Cocoa'],
  lotus:['Blue lotus','Botanicals','evening','#cac5f0','A water lily with violet-blue petals and a golden center. Ask the team to show you our botanical selection and the label on the current blue lotus offering.','Botanicals'],
  lays:['Cucumber Chips','Lay’s','snacks','#edf2c8','A crisp potato chip with a cool cucumber flavor. Pair it with a cold can from the drinks shelf.','Savory'],
  matcha:['Strawberry Matcha Latte','Pocas','drinks','#ffe0da','Green tea and strawberry in a ready-to-drink latte. Find the pink and green can on the drinks shelf.','Tea drinks'],
  pocky:['Chocolate Pocky','Glico','snacks','#ffe9bb','Thin, crunchy biscuit sticks dipped in chocolate cream, with a bare end for holding.','Chocolate'],
  taro:['Taro Bubble Tea','Pocas','drinks','#e8ddfc','A creamy taro bubble tea in a purple can. A sweet pick to go with something salty.','Tea drinks'],
  kitkat:['Strawberry KitKat','KitKat','snacks','#ffdbdb','Little layers of crisp wafer in a strawberry coating. Look for the pink bag on the chocolate shelf.','Chocolate'],
  mochi:['Matcha Mochi','Royal Family','snacks','#e0eccd','Soft, chewy mochi with the earthy flavor of matcha. Try it alongside a warm cup of tea.','Sweets'],
  pepsi:['Cream Soda','Pepsi','drinks','#ffe4db','Cola meets sweet cream soda in a red and blush can. Look for it with the imported drinks.','Soda'],
  skittles:['Skittles Giants','Skittles','snacks','#fbe8bf','Oversized fruit candy with a crisp shell and a chewy center.','Sweets'],
  calbee:['BBQ Chips','Calbee','snacks','#fbe0c0','A crunchy, savory barbecue snack in a bright orange bag.','Savory'],
  caplico:['Caplico Strawberry','Glico','snacks','#fcd9db','A light strawberry confection in a crisp wafer cone. Look for the pink box.','Sweets']
};
function icon(id,cl=''){return '<svg aria-hidden="true" class="'+cl+'"><use href="#'+id+'"/></svg>'}
function art(id,alt='',loading='lazy'){
 const [w,h]=dimensions[id] || [560,490];
 return '<img src="assets/'+(id==='lotus'?'blue-lotus.svg':id+'.webp')+'" width="'+w+'" height="'+h+'" alt="'+alt+'" loading="'+loading+'" decoding="async">';
}
function productArt(id){
 // Shumi identifies a collection when there is no photo of a specific pack.
 const key=({tea:'evening',cocoa:'shumi',intake:'breath'})[id]||id;
 return '<span class="product-image photo-'+key+'">'+art(key,key===id?catalog[id][0]:'Shumi, the store mascot')+'</span>';
}
function card(id){
 const [name,brand,,color]=catalog[id];
 return '<article class="item" style="--card:'+color+'"><button class="item-open" data-product="'+id+'" aria-label="View '+brand+' '+name+'">'+productArt(id)+'<span class="item-copy"><small>'+brand+'</small><strong>'+name+'</strong>'+icon('arrow','ne')+'</span></button><button class="bookmark" data-save="'+id+'" aria-label="Save '+name+'" aria-pressed="false">'+icon('heart')+'</button></article>';
}
function listing(ids){return ids.map(card).join('')}


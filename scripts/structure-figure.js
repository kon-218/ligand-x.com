// Generate the editorial figure directly from the PDB used by the viewer.
const fs = require("node:fs");
const path = require("node:path");
const dir = path.join(__dirname, "../ligand-x-assets/molstar");
const lines = fs.readFileSync(path.join(dir,"4W52.pdb"),"utf8").split("\n");
const data = lines.filter(l => l.startsWith("ATOM  ") && l.slice(12,16).trim()==="CA"
  && l[21]==="A" && " A".includes(l[16])).map(l => [+l.slice(22,26),+l.slice(60,66)]);
if (data.length!==164 || data.some(([n,b],i)=>n!==i+1 || !(b>=0 && b<=50))) throw Error("Check chain A");
const x=n=>(84+5*(n-1));
const y=b=>(305-5*b).toFixed(2);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 404" width="960" height="404" font-family="Arial, sans-serif" font-size="17" fill="#173e3b">
<title>4W52 · Chain A · Cα B factors</title>
<rect width="960" height="404" fill="#fff"/>
<text x="84" y="29" font-weight="bold">Cα B factor (Å²)</text>
<text x="899" y="29" text-anchor="end">4W52  /  Chain A</text>
${[0,10,20,30,40,50].map(t=>`<path stroke="#d4dfdd" d="M84 ${y(t)}H899"/><text x="69" y="${+y(t)+6}" text-anchor="end">${t}</text>`).join("\n")}
<path d="M84 55V305H899" stroke="#173e3b" fill="none"/>
<polyline fill="none" stroke="#006f65" stroke-linejoin="round" stroke-width="2.4" points="${data.map(([n,b])=>x(n)+","+y(b)).join(" ")}"/>
${[1,20,40,60,80,100,120,140,164].map(t=>`<path stroke="#173e3b" d="M${x(t)} 305v7"/><text x="${x(t)}" y="333" text-anchor="middle">${t}</text>`).join("\n")}
<text x="491" y="366" text-anchor="middle">Residue number</text>
<text x="84" y="393" font-size="14">Source: RCSB PDB 4W52 · One Cα per residue · Alternate location A where present</text>
</svg>\n`;
fs.writeFileSync(path.join(dir,"4w52-b.svg"),svg);

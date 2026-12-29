// Checked-in public release dates keep local builds offline. Refresh in CI.
const fs = require('node:fs');
const file = require.resolve('./releases.json');
const highlights = {
  '0.1.6':['Library Campaigns','Keep rounds, compound results and shortlists together. Manage assistant connections from Agents in the workbench.'],
  '0.1.5':['Pocket and docking updates','Corrections to DeepPocket centre reporting and docking interaction analysis.'],
  '0.1.4':['Launcher update','Updated desktop builds for Windows, Linux and macOS.'],
  '0.1.3':['Visual workflows enter preview','The workflow canvas connects docking and molecular dynamics in one run.'],
  '0.1.2':['An assistant connection through MCP','The first beta connector brings AI assistants into the local workbench.'],
  '0.1.1':['Fixes from live testing','Deleted jobs disappear from the list immediately. Completed torsion scans report their status more reliably.'],
  '0.1.0':['The public launcher','Install and manage the workbench from a desktop launcher.']
};
function history(release) {
  const dates = {...require(file)};
  if (release) dates[release.version.replace(/^v/,'')] = release.publishedAt || dates[release.version.replace(/^v/,'')] || '';
  return Object.keys(dates).sort((a,b)=>b.localeCompare(a,'en',{numeric:true})).map(version=>{
    const [title,body] = highlights[version] || ['Ligand-X '+version,'See the official release notes for changes and platform downloads.'];
    return {version,date:dates[version].slice(0,10),title,body};
  });
}
async function refresh() {
  const dates = {};
  for(let page=1;;page++){
    const res=await fetch('https://api.github.com/repos/kon-218/ligand-x-launcher/releases?per_page=100&page='+page,{signal:AbortSignal.timeout(15000)});
    if(!res.ok) throw Error('Release feed '+res.status);
    const items=await res.json();
    for(const r of items){
      const match=/^launcher-v(\d+\.\d+\.\d+)$/.exec(r.tag_name);
      if(match && !r.prerelease && !r.draft && r.published_at) dates[match[1]]=new Date(r.published_at).toISOString().slice(0,10);
    }
    if(items.length<100) break;
  }
  if(Object.keys(dates).length) fs.writeFileSync(file,JSON.stringify(dates,null,2)+'\n');
}
if(require.main===module && (process.env.GITHUB_ACTIONS==='true' || process.argv.includes('--refresh'))) refresh().catch(error=>console.warn('Using bundled timeline.',error.message));
module.exports=history;

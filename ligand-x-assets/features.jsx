// A deterministic illustration. The groups and round membership are examples,
// never computed measurements or results from a customer project.
const exampleMap = (() => {
  let seed=783;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  return [[98,155,52,29],[152,92,53,28],[230,165,70,41],[345,95,55,28],[445,139,66,44],[369,239,62,37],[259,283,47,26],[132,251,41,25],[495,251,35,22],[286,48,31,15]].flatMap(([cx,cy,w,h],group)=>
    Array.from({length:120},(_,i)=>{
      const a=random()*6.283, d=Math.sqrt(random())*(1+.28*Math.sin(3*a+group));
      const x=w*d*Math.cos(a), y=h*d*Math.sin(a);
      return {x:cx+x,y:cy+y+x*Math.sin(group*2)*.53,r:1+random()*1.5,group,filled:i%5!==0};
    }));
})();
const CampaignMap = () => {
  const [round,setRound]=React.useState(0);
  const [playing,play]=React.useState(false);
  React.useEffect(()=>{
    if (!playing) return;
    const timer=setInterval(()=>setRound(i=>(i+1)%3),1800);
    return ()=>clearInterval(timer);
  },[playing]);
  const [x,y,groups]=[[227,167,[1,2,6]],[446,138,[3,4]],[366,238,[5,6]]][round];
  return <figure className="lx-map">
    <figcaption><strong>Chemical space</strong><span>Illustrative data</span></figcaption>
    <svg viewBox="0 0 570 342" role="img" aria-label={'Example library map highlighting round '+(round+1)+' in gold'}>
      {exampleMap.map((p,i)=>{
        const color=groups.includes(p.group)?'#ffca6c':'#49c8b5';
        return <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={p.filled?color:'none'} stroke={color} strokeWidth=".7" opacity={groups.includes(p.group)?1:.36+p.r*.16}/>;
      })}
      <g transform={'translate('+x+' '+y+')'} stroke="#ffe3a2" fill="none">
        <circle r="12"/><circle r="5" fill="#ffbd4e"/><path d="M9 -9l32 -40h49"/>
        <text x="43" y="-56" fill="#ffe3a2" stroke="none" fontSize="13">R0{round+1}</text>
      </g>
    </svg>
    <div className="lx-mapcontrols"><button onClick={()=>play(!playing)}>{playing?'Ⅱ Pause':'▷ Replay'}</button>
    {[0,1,2].map(i=><button key={i} aria-pressed={round===i} onClick={()=>{play(false);setRound(i)}}>Round {i+1}</button>)}</div>
    <small aria-live={playing?'off':'polite'}>Round {round+1} · {groups.length*120} of 1,200 compounds highlighted</small>
  </figure>
};

const TourEnd = () => <section className="lx-end"><div className="lx-wrap lx-section">
  <div className="lx-label">On your hardware</div><h2>Get the free workbench</h2>
  <p>Install the launcher, set up a local account and choose your modules. The core needs no license file. Optional remote services and connected assistants can share data outside your machine.</p>
  <div className="lx-actions"><a href="/download/" className="btn btn-primary btn-lg">Download Ligand-X ↓</a><a href="/pro/" className="lx-link">Compare editions →</a></div>
</div></section>;

const ToolList = () => {
  const [filter,select]=React.useState('all');
  const [open,expand]=React.useState('docking');
  React.useEffect(()=>{
    const jump=()=>{
      const id=location.hash.slice(1);
      if (!id) return;
      if (MODULES.some(m=>m.id===id)) {select('all');expand(id)}
      requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView());
    };
    jump();window.addEventListener('hashchange',jump);
    return ()=>window.removeEventListener('hashchange',jump);
  },[]);
  return <section className="lx-wrap lx-section" id="tools">
    <div className="lx-label">02　/　Tools & engines</div>
    <h2>Tools and engines</h2>
    <div className="lx-tabs">{['all','free','pro'].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>select(f)}>{f==='all'?'All tools':f==='free'?'Free':'Pro'}</button>)}</div>
    {MODULES.filter(m=>filter==='all'||filter===m.edition).map(m=>{
      const guide=GUIDES.find(g=>g.id===m.guide);
      return <article className="lx-tool" key={m.id} id={m.id}>
        <button onClick={()=>expand(open===m.id?'':m.id)} aria-expanded={open===m.id}>
          <small className={m.edition}>{m.edition}</small><strong>{m.name}</strong><span>{m.tools.join('  ·  ')}</span>{open===m.id?'−':'+'}
        </button>
        {open===m.id&&<div className="lx-detail"><div><p>{m.summary}</p>{guide&&<a className="lx-link" href={guide.path}>Read guide ↗</a>}</div>
          <ul>{m.details.map(d=><li key={d}>{d}</li>)}</ul></div>}
      </article>
    })}
    <p className="lx-fine">Tool availability depends on hardware and installed modules. Remote sequence alignment requires permission to send data. Predictions and screening scores need independent validation.</p>
  </section>
};

const Example = ({title,views})=>{
  const [index,set]=React.useState(0);
  return <figure className="lx-example">
    <figcaption><strong>{title}</strong><span>Example</span></figcaption>
    <div className="lx-tabs">{views.map(([name],i)=><button key={name} aria-pressed={index===i} onClick={()=>set(i)}>{name}</button>)}</div>
    <div aria-live="polite">{views[index][1]}</div>
  </figure>
};
const Records=({rows})=><dl>{rows.map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>;
// Small illustrative records linked by the same compound and job IDs as the run below.
const LibrarySample = () => {
  const [selected,pick] = React.useState(0);
  const compounds=[['LX-042','OH','01, 02','Pose 03'],['LX-063','F','01','—'],['LX-081','Cl','02, 03','Pose 01']];
  const [id,,rounds,pose]=compounds[selected];
  return <figure className="lx-library">
    <figcaption><strong>Series A / Library</strong><span>Example records</span></figcaption>
    <div className="lx-compounds">
      {compounds.map(([key,end],i)=><button key={key} aria-pressed={i===selected} onClick={()=>pick(i)}>
        <svg aria-hidden="true" viewBox="0 0 130 94" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M14 46l16-27h32l16 27-16 27H30ZM21 46l12-21M59 25l12 21M34 67h24M78 46l22-13"/>
          <text x="99" y="36" stroke="none" fill="currentColor" fontSize="16">{end}</text>
        </svg>{key}
      </button>)}
    </div>
    <div aria-live="polite"><Records rows={[[ 'Compound',id],['Campaign rounds',rounds],['Stored pose',pose]]}/></div>
  </figure>
};

const FeaturesPage=()=> <div className="lx page-fade">
  <section className="lx-night"><div className="lx-wrap lx-split lx-intro">
    <div><div className="lx-label">Features　/　Project tour</div>
    <h1>Inside the workbench</h1>
    <p>{SITE_COPY.features.lede}</p><div className="lx-actions"><a className="lx-gold" href="#campaigns">Follow the project ↓</a><a className="lx-link" href="#tools">Browse tools</a></div></div>
    <CampaignMap/>
  </div></section>
  <nav className="lx-wrap lx-index" aria-label="Feature chapters">{['Campaigns','Tools','Workflow','Agents','Lineage'].map((t,i)=><a key={t} href={'#'+t.toLowerCase()}>0{i+1}　{t}</a>)}</nav>
  <section id="campaigns" className="lx-wrap lx-section lx-split">
    <div><div className="lx-label">01　/　Library campaigns · Free</div><h2>Compare rounds in your library</h2>
    <p>Draw or import compounds into a project library. Zoom from families on the map to individual structures, then follow the same collection across campaign rounds.</p>
    <p>Group compounds by chemotype, import experimental measurements and compare evidence across rounds. Export a selection as CSV or carry it into a new round.</p>
    <details><summary>What can I do in a round?</summary><p>Inspect pose validity, compare binding modes, save poses and review structure–activity relationships. Explore selectivity, prioritisation, chemotypes, shape screening and analogue enumeration. Some batch calculations require Pro modules.</p></details>
    <p>Colour by a measured property to see coverage. Hollow markers keep missing values visible. Nearby points suggest structural similarity, not activity.</p></div>
    <LibrarySample/>
  </section>
  <ToolList/>
  <section className="lx-wash" id="workflow"><div className="lx-wrap lx-section lx-split">
    <div><div className="lx-label">03　/　Workflow canvas · Free</div><h2>Revisit an earlier run</h2>
    <p>Connect compatible tools on the canvas. Each run keeps its own plan, so you can change the graph and still inspect the choices, warnings and outputs of an earlier run.</p>
    <p>Campaign analyses that depend on round membership stay in the campaign view.</p></div>
    <Example title="Workflow / Run 018" views={[
      ['Canvas',<div className="lx-graph">{['Docking','Select pose','Dynamics'].map((s,i)=><div key={s}><small>0{i+1} / ✓</small>{s}</div>)}</div>],
      ['Run history',<Records rows={[[ 'Run 018','Complete'],['Recorded choice','Pose 03'],['Output producer','Dynamics · Job 115'],['Plan','Frozen at launch']]}/>]
    ]}/>
  </div></section>
  <section id="agents" className="lx-night"><div className="lx-wrap lx-section lx-split">
    <div><div className="lx-label">04　/　Agents & MCP</div><h2>Agent permissions and budgets</h2>
    <p>Connect Claude, Codex or Cursor through MCP. Choose the projects an assistant can see. Review individual plans or approve a budget with defined operations, inputs and checkpoints.</p>
    <p>Worker time is recorded when jobs finish. A time limit can block new work while running jobs and reserved steps finish.</p>
    <p>Check consumption and recent activity in Agents. Pause or revoke a connection when the work is done.</p>
    <a className="lx-link" href="/docs/guides/ai-assistant/">Read the assistant guide ↗</a></div>
    <Example title="Agents / Series A" views={[
      ['Budget',<div className="lx-meters">{[['Jobs',12,30],['CPU · worker seconds',3600,5400],['Concurrent jobs',1,4]].map(([k,v,max])=><label key={k}>{k}<span>{v} / {max}</span><progress value={v} max={max}/></label>)}</div>],
      ['Permissions',<Records rows={[[ 'Project scope','Series A'],['Read summaries','Allowed'],['Raw files','Off'],['Job submission','Within approved scope']]}/>],
      ['Activity',<Records rows={[[ '09:02','Budget approved'],['09:10','Plan admitted'],['09:14','Job completed'],['09:22','Checkpoint pending']]}/>]
    ]}/>
  </div></section>
  <section className="lx-wrap lx-section" id="lineage">
    <div><div className="lx-label">05　/　Results & lineage</div><h2>Which run produced this?</h2>
    <p>Open a saved result in the Results browser and follow its recorded inputs back to the jobs that produced them. Check the engine, settings and seeds where recorded. Download raw files alongside the provenance manifest.</p>
    <p>Expand “Used by” to see direct recorded uses in this project. A verified record helps you check the history. It cannot guarantee identical numerical results.</p></div>
    <div className="lx-trace">
      <ol aria-label="Example record history">
        <li>Library compound<strong>LX-042</strong></li>
        <li>Job 114<strong>Docking</strong></li>
        <li aria-current="true">Stored output<strong>Pose 03</strong></li>
        <li>Job 115<strong>Dynamics</strong></li>
      </ol>
    <Example title="Results / Pose 03" views={[
      ['Inputs',<Records rows={[[ 'Library molecule','LX-042'],['Structure','Prepared receptor'],['Producer','Docking · Job 114'],['Artifact','poses.pdbqt']]}/>],
      ['Settings',<Records rows={[[ 'Engine','AutoDock Vina'],['Seed','Recorded'],['Manifest','Available'],['Result type','Screening']]}/>],
      ['Used by',<Records rows={[[ 'Scope','Current project'],['Direct uses','1'],['Workflow','Run 018'],['Consumer','Dynamics · Job 115']]}/>]
    ]}/>
    </div>
  </section><TourEnd/>
</div>;
Object.assign(window,{FeaturesPage,CampaignMap,TourEnd});

// The same Mol* structure builder and polymer cartoon used by the workbench.
const NativeStructure = ({interactive}) => {
  const host = React.useRef(null);
  const [ready, setReady] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => {
    if (!interactive) {setReady(false);setFailed(false);return;}
    setFailed(false);
    let plugin, disposed = false;
    async function mount() {
      const mol = await loadMolstar();
      if (disposed) return;
      const viewer = await mol.Viewer.create(host.current, {
        extensions:[], layoutIsExpanded:false, layoutShowControls:false, layoutShowLeftPanel:false,
        layoutShowSequence:false, layoutShowLog:false, layoutShowRemoteState:false,
        viewportShowControls:false, viewportShowExpand:false, viewportShowSettings:false,
        viewportShowSelectionMode:false, viewportShowAnimation:false, viewportShowTrajectoryControls:false
      });
      plugin = viewer.plugin;
      if (disposed) return plugin.dispose();
      plugin.canvas3d.setProps({transparentBackground:true, cameraFog:{name:'off',params:{}},
        camera:{helper:{axes:{name:'off',params:{}}}}});
      plugin.canvas3dContext.setProps({pixelScale:1.5});
      const response = await fetch('/ligand-x-assets/molstar/4W52.pdb');
      if (!response.ok) throw Error('Structure unavailable');
      const pdb = await response.text();
      if (disposed) return;
      const data = await plugin.builders.data.rawData({data:pdb,label:'4W52'});
      const b = plugin.builders.structure;
      const structure = await b.createStructure(await b.createModel(await b.parseTrajectory(data,'pdb')));
      const protein = await b.tryCreateComponentStatic(structure,'polymer');
      await b.representation.addRepresentation(protein,{type:'cartoon',color:'uniform',colorParams:{value:0x009985}});
      const ligand = await b.tryCreateComponentStatic(structure,'ligand');
      if (ligand) await b.representation.addRepresentation(ligand,{type:'ball-and-stick',color:'uniform',colorParams:{value:0xe9aa40}});
      if (disposed) return;
      plugin.managers.camera.focusSphere(protein.data.boundary.sphere,{durationMs:0,extraRadius:0});
      setReady(true);
    }
    mount().catch(() => {if (!disposed) setFailed(true)});
    return () => {disposed=true; plugin?.dispose()};
  },[interactive]);
  return <figure className="stage-molecule">
    {!ready && <img alt="T4 lysozyme rendered in Mol*" src="/ligand-x-assets/molstar/4w52.webp"/>}
    <div className={"hero-viewer-container"+(ready?" scene-ready":"")} ref={host} style={{opacity:ready?1:0}}/>
    <span role="status">{failed?"3D unavailable · Mol* still":interactive && !ready?"Loading Mol*…":ready?"Drag to rotate":""}</span>
  </figure>;
};

const workModes = [
  {
    title: 'Workbench', heading: 'Inspect a structure',
    body: 'Open a project structure in Mol*. Switch between the viewer and your library while keeping the project in view.',
    link: '/features/#campaigns', action: 'Explore the library',
    panel: () => <><h3>Structure</h3><b>4W52</b><p>T4 lysozyme L99A with benzene bound</p>
      <Records rows={[['Chain','A'],['Residues','164'],['Ligand','BNZ'],['Method','X-ray']]}/></>
  },{
    title: 'Workflows', heading: 'Keep the plan behind a run',
    body: 'Connect compatible tools on a canvas. Open a past run to see the plan and outputs it used, even after the canvas changes.',
    link: '/features/#workflow', action: 'Explore workflows',
    panel: () => <><h3>Run history</h3><b>Run 018</b><ol>{['Docking','Select pose','Dynamics'].map((s,i)=><li key={s}>0{i+1}　{s}</li>)}</ol></>
  },{
    title: 'Agents', heading: 'Decide what an agent can run',
    body: 'Connect an MCP assistant to selected projects. Review individual plans or approve a budget with checkpoints, job limits and worker time accounting.',
    link: '/features/#agents', action: 'Explore permissions',
    panel: () => <><h3>Agent budget</h3><b>Project scope</b><p>Series A</p>
      <Records rows={[['Jobs','12 / 30'],['Concurrent','1 / 4'],['Raw files','Off']]}/></>
  }
];

function DiscoveryStage() {
  const scene = React.useRef(null);
  const [mode, choose] = React.useState(0);
  const [interactive, enable] = React.useState(false);
  const [entered, enter] = React.useState(false);
  const item = workModes[mode];
  React.useLayoutEffect(() => {
    const el=scene.current;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>{
      const {top,height}=el.getBoundingClientRect();
      const distance=height-el.firstElementChild.offsetHeight;
      const t=Math.max(0,Math.min(1,(56-top)/Math.max(1,distance*.82)));
      const p=motion.matches?Number(t>.5):t*t*(3-2*t);
      el.style.setProperty('--reveal',p);
      enter(p>.6);
    };
    update();
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',update);
    motion.addEventListener('change',update);
    return ()=>{
      window.removeEventListener('scroll',update);
      window.removeEventListener('resize',update);
      motion.removeEventListener('change',update);
    };
  },[]);
  function jump() {
    const el=scene.current;
    window.scrollBy({top:el.getBoundingClientRect().bottom-el.firstElementChild.offsetHeight-56,
      behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  return <section ref={scene} className={'discovery '+(entered?'in-project':'')}>
    <div className="stage">
      <div className="stage-open" inert={entered?'':undefined}>
        <h1>Computational<br/>drug discovery,<br/>connected.</h1>
        <p>{SITE_COPY.home.lede}</p>
        <div className="stage-actions">
          <a href="/download/">Download Ligand-X <Icon name="download" size={16}/></a>
          <button onClick={jump}>Enter the workspace ↓</button>
        </div>
      </div>
      <div className="stage-description" inert={entered?undefined:''}>
        <div className="stage-modes">{workModes.map((m,i)=><button key={m.title} aria-pressed={mode===i}
          onClick={()=>choose(i)}>{m.title}</button>)}</div>
        <div aria-live="polite"><h2>{item.heading}</h2><p>{item.body}</p>
        <a href={item.link}>{item.action} →</a></div>
      </div>
      <div className="stage-window" inert={entered?undefined:''}>
        <div className="stage-chrome">
          <div><BrandMark/> Ligand-X <span>Example　 /　 {item.title}</span></div>
          <aside>{item.panel()}</aside>
          <footer>Illustrative workspace　 /　 Mol* viewer</footer>
        </div>
        <NativeStructure interactive={interactive}/>
        <button className="stage-rotate" aria-pressed={interactive} onClick={()=>enable(!interactive)}>
          {interactive?'Return to still':'Open 3D viewer ↗'}
        </button>
      </div>
      <div className="stage-base">
        <a href="/features/">Explore all features ↗</a>
        <span>Mol*　 /　 <a href="https://www.rcsb.org/structure/4W52">PDB 4W52</a>　 /　 T4 lysozyme L99A</span>
      </div>
    </div>
  </section>;
}

const HomePage = () => <div className="lx">
  <DiscoveryStage/>
  <section className="lx-wrap lx-section evidence">
    <div className="lx-label">Structure record　/　4W52</div>
    <h2>What’s behind the picture?</h2>
    <p>The structure above is a crystallographic model. The trace below shows the B factor recorded for each alpha carbon in chain A. It reflects displacement and disorder in the crystal, not a molecular dynamics trajectory.</p>
    <figure>
      <a href="/ligand-x-assets/molstar/4w52-b.svg" aria-label="Open figure at full resolution"><img src="/ligand-x-assets/molstar/4w52-b.svg" alt="B factors across 164 alpha carbons in 4W52 chain A. The largest value is 44.75 square angstroms at residue 164."/></a>
      <figcaption><span>Fig. 01　 /　 Source data from PDB 4W52</span><a href="/ligand-x-assets/molstar/4w52-b.svg" download>Download SVG ↓</a></figcaption>
    </figure>
    <div className="evidence-note"><p>In Ligand-X, open a result to inspect recorded inputs, settings and producers. Follow “Used by” to see direct recorded uses in the project.</p><a href="/features/#lineage">Trace a result →</a></div>
  </section>
  <TourEnd/>
</div>;
Object.assign(window,{HomePage});

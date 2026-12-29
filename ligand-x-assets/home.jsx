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
  const [mode, choose] = React.useState(0);
  const [interactive, enable] = React.useState(false);
  const item = workModes[mode];
  const root = React.useRef(null);
  React.useLayoutEffect(() => {
    const el = root.current;
    const opening = el.querySelector('.stage-cover');
    const destination = el.querySelector('.stage-molecule');
    const preview = el.querySelector('.project-preview');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    function update() {
      frame = 0;
      if (motion.matches) {
        el.removeAttribute('data-moving');
        el.style.removeProperty('--arrive');
        return;
      }
      // Both sections scroll naturally. Move only the Mol* still relative
      // to its original slot, finishing before the viewer becomes interactive.
      const a = opening.getBoundingClientRect();
      const b = destination.getBoundingClientRect();
      const top = el.getBoundingClientRect().top;
      const distance = preview.getBoundingClientRect().top - top;
      const start = Math.max(0, a.top - top + a.height * .42 - innerHeight * .51);
      const t = Math.min(1, Math.max(0, (56 - top - start) / Math.max(1, distance - start - 35)));
      const progress = t * t * (2 - t);
      const x = (b.left + b.width / 2 - a.left - a.width / 2) * progress;
      const y = (b.top + b.height / 2 - a.top - a.height / 2) * progress;
      // Match object-fit:contain at both ends even on a tall phone.
      const aspect = 1210 / 1038;
      const fittedWidth = rect => Math.min(rect.width, rect.height * aspect);
      const scale = 1 + progress * (fittedWidth(b) / fittedWidth(a) - 1);
      el.style.setProperty('--flight', 'translate3d('+x+'px,'+y+'px,0) scale('+scale+')');
      el.style.setProperty('--arrive', t);
      el.dataset.moving = t < 1 ? 'true' : 'false';
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    [opening, destination, preview].forEach(node => observer.observe(node));
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    motion.addEventListener('change',schedule);
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll',schedule);
      window.removeEventListener('resize',schedule);
      motion.removeEventListener('change',schedule);
    };
  },[]);
  return <div className="discovery" ref={root}>
    <section className="stage stage-intro">
      <div className="stage-open">
        <h1>Computational<br/>drug discovery,<br/>connected.</h1>
        <p>{SITE_COPY.home.lede}</p>
        <div className="stage-actions">
          <a href="/download/">Download Ligand-X <Icon name="download" size={16}/></a>
          <a href="#workspace">Explore the workspace ↓</a>
        </div>
      </div>
      <div className="stage-cover"><img src="/ligand-x-assets/molstar/4w52.webp" alt="Mol* rendering of T4 lysozyme L99A, PDB 4W52"/></div>
      <div className="stage-base">
        <a href="/features/">Explore all features ↗</a>
        <span>Mol*　 /　 <a href="https://www.rcsb.org/structure/4W52">PDB 4W52</a>　 /　 T4 lysozyme L99A</span>
      </div>
    </section>
    <section id="workspace" className="stage project-preview" aria-label="Workspace preview">
      <div className="stage-description">
        <div className="stage-modes">{workModes.map((m,i)=><button key={m.title} aria-pressed={mode===i}
          onClick={()=>choose(i)}>{m.title}</button>)}</div>
        <div aria-live="polite"><h2>{item.heading}</h2><p>{item.body}</p>
        <a href={item.link}>{item.action} →</a></div>
      </div>
      <div className="stage-window">
        <header><BrandMark/> Ligand-X <span>Example　 /　 {item.title}</span></header>
        <aside>{item.panel()}</aside>
        <div className="stage-display">
          <NativeStructure interactive={interactive}/>
          <button className="stage-rotate" aria-pressed={interactive} onClick={()=>enable(!interactive)}>
            {interactive?'Return to still':'Open 3D viewer ↗'}
          </button>
        </div>
      </div>
    </section>
  </div>;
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

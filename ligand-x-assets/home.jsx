// The same Mol* structure builder and polymer cartoon used by the workbench.
const NativeStructure = () => {
  const host = React.useRef(null);
  const [ready, setReady] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => {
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
  },[]);
  return <figure className="lx-structure">
    {!ready && <img alt="T4 lysozyme rendered in Mol*" src="/ligand-x-assets/molstar/4w52.webp"/>}
    <div className="hero-viewer-container" ref={host} style={{opacity:ready?1:0}}/>
    <figcaption>4W52　/　T4 lysozyme <span>{ready?'Drag to rotate ↻':failed?'Mol* still':'Mol*'}</span></figcaption>
  </figure>;
};

const HomePage = () => <div className="lx page-fade">
  <section className="lx-paper"><div className="lx-wrap lx-split lx-intro">
    <div><div className="lx-label">Ligand-X　/　Self-hosted</div>
    <h1>Molecular discovery on your hardware.</h1>
    <p>{SITE_COPY.home.lede}</p>
    <div className="lx-actions"><a className="btn btn-primary btn-lg" href="/download/">Download Ligand-X <Icon name="download" size={15}/></a>
    <a className="lx-link" href="/features/">Explore features →</a></div></div>
    <NativeStructure/>
  </div></section>
  <div className="lx-band"><div className="lx-wrap"><span>Selected engines</span>AutoDock Vina <i/> OpenMM <i/> RDKit <i/> fpocket <i/> P2Rank</div></div>
  <section className="lx-night"><div className="lx-wrap lx-split lx-section">
    <div><div className="lx-label">Library campaigns</div><h2>Replay a campaign</h2>
    <p>Follow a campaign across your chemical space. Each round highlights a different set of compounds in the same library.</p>
    <a href="/features/" className="lx-link">Take the project tour →</a></div><CampaignMap/>
  </div></section>
  <div className="lx-wrap lx-section"><div className="lx-label">In the workbench</div>
  {[
   ['Explore individual tools','Compare structures, inspect poses in Mol* and revisit stored trajectories.','tools'],
   ['Build a workflow','Connect compatible steps on the canvas and revisit the plan behind a run.','workflow'],
   ['Connect an assistant','Choose project access, review plans and set budgets for MCP clients.','agents'],
   ['Trace a result','Follow recorded inputs upstream or see where an output was used next.','lineage']
  ].map(([name,copy,id])=><a key={id} className="lx-row" href={'/features/#'+id}><strong>{name}</strong><span>{copy}</span>↗</a>)}</div>
  <TourEnd/>
</div>;
Object.assign(window,{HomePage});

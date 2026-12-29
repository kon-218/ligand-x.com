const ReleaseHistory=()=> <div className="lx page-fade">
  <section className="lx-night"><div className="lx-wrap lx-section">
    <div className="lx-label">Release history</div><h1>What’s new in Ligand-X</h1>
    <p>{SITE_COPY.news.lede}</p>
  </div></section>
  <div className="lx-wrap lx-section">
    {(window.LX_HISTORY||[]).map(({version,title,date,body},i)=>
      <article key={version} className="lx-release">
        <div><strong>v{version}</strong><time dateTime={date}>{date&&new Date(date).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}</time></div>
        <div>{!i&&<div className="lx-label">Latest release</div>}<h2>{title}</h2><p>{body}</p>
          <a className="lx-link" href={'https://github.com/kon-218/ligand-x-launcher/releases/tag/launcher-v'+version}>Release notes ↗</a>
        </div>
      </article>)}
  </div>
</div>;
window.ReleaseHistory=ReleaseHistory;

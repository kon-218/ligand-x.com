// ============================================================
// guides.js — scientific walkthrough data (shared by docs + build)
// ============================================================
//
// Loaded as a plain script before docs.jsx, and require()d by scripts/build-site.js.

(function () {
  const GUIDES = [
  {
    id: "protein-cleaning",
    title: "Protein cleaning",
    path: "/docs/guides/protein-cleaning/",
    eyebrow: "Guide · Target preparation",
    time: "5 min",
    desc: "Import a raw PDB structure, remove unwanted components, add hydrogens, and produce a modeling-ready receptor.",
    isPro: false,
    prereqs: [
      "A raw PDB file or PDB accession code (e.g. 4W52)",
      "A project already created in Ligand-X",
    ],
    steps: [
      {
        title: "Open or create a project",
        body: "From the Ligand-X dashboard, click New project and give it a name. Your proteins, molecules, pockets, and job results will all live inside this project.",
      },
      {
        title: "Import your protein",
        body: "Open the Input tool. Enter a PDB ID to fetch the structure from the RCSB, or upload a local .pdb or .cif file.",
      },
      {
        title: "Choose which components to keep",
        body: "Open Protein Cleaning and go to Options. Components to keep lists the non-protein components found in the file. Tick the ones you need, such as an active-site metal or a cofactor, and give a reason (and a formal charge when one is required). Anything not ticked is removed.",
      },
      {
        title: "Configure cleaning options",
        body: "Set Keep water, Build missing internal loops, Build terminal tails, and the pH. Missing atoms and hydrogens are always added. Hydrogens already in the file are kept unless you turn on Reassign existing hydrogens at this pH.",
      },
      {
        title: "Submit the job",
        body: "On the Execute step, click Run protein cleaning. Progress is shown in the tool while the job runs.",
      },
      {
        title: "Review and use the output",
        body: "The Results step lists each output file. Click View to open one in the Mol* viewer, or Download to save it. Open Pocket Finder or Molecular Docking to continue with the prepared structure.",
      },
    ],
    outputs: [
      "A prepared structure — hydrogens added, unwanted components removed",
      "Job record with input/output metadata in the project",
    ],
    tips: [
      "If residues are missing from a loop, keep Build missing internal loops on before docking — gaps cause steric clashes.",
      "Turn on Keep water if crystallographic waters in the binding site mediate key contacts.",
    ],
    sections: [
      { id: "prereqs",    title: "Prerequisites" },
      { id: "walkthrough", title: "Walkthrough" },
      { id: "outputs",    title: "Expected outputs" },
      { id: "tips",       title: "Tips" },
    ],
  },
  {
    id: "docking",
    title: "Molecular docking",
    path: "/docs/guides/docking/",
    eyebrow: "Guide · Screening",
    time: "10 min",
    desc: "Prepare a receptor and one or more ligands, define the binding site search box, run AutoDock Vina, and review ranked poses.",
    seoDescription:
      "Prepare a receptor and ligands, define the binding site search box, run AutoDock Vina, and review ranked poses. Free, self-hosted Ligand-X guide.",
    isPro: false,
    prereqs: [
      "A cleaned protein in your project (see the Protein cleaning guide)",
      "At least one ligand — SMILES string, SDF file, or drawn in Ketcher",
    ],
    steps: [
      {
        title: "Add a ligand to the molecule library",
        body: "Use the Input tool to paste a SMILES string (e.g. CC1=CC=CC=C1) or upload an SDF file, or draw the molecule in the Editor. Ligand-X generates a 3D conformer automatically using RDKit.",
      },
      {
        title: "Run pocket finding (optional)",
        body: "Open Pocket Finder, choose a detector (fpocket, P2Rank, or DeepPocket), and start the search. Review the ranked candidate sites in the viewer and pick the one you want to target.",
      },
      {
        title: "Open Molecular Docking",
        body: "The tool has five steps: Selection, Parameters, Grid Box, Execute, and Results. Choose the protein and one or more ligands on the first step.",
      },
      {
        title: "Set the parameters and the search box",
        body: "On Parameters, choose the scoring function, exhaustiveness, and number of poses. The form opens on the current defaults; higher exhaustiveness is more thorough but slower. On Grid Box, check that the box covers the binding site.",
      },
      {
        title: "Submit the docking job",
        body: "On Execute, start the run. With several ligands selected it runs as a batch. Each ligand is prepared and docked independently, and progress streams to the app.",
      },
      {
        title: "Review poses and interactions",
        body: "Open the Results step. Poses are ranked by Vina affinity score (kcal/mol). Click any pose to load it in the Mol* viewer. The interactions panel lists predicted hydrogen bonds, hydrophobics, and pi contacts. Use the pose switcher to compare conformations.",
      },
      {
        title: "Export and continue",
        body: "Download a pose as .sdf for external analysis, or use the docked complex as the starting structure in MD Optimization.",
      },
    ],
    outputs: [
      "Ranked pose list with Vina affinity scores",
      "SDF files for each pose",
      "Interaction summary (H-bonds, hydrophobics, pi contacts)",
    ],
    tips: [
      "If scores are all worse than −5 kcal/mol, the search box may be misplaced — try increasing box size or running pocket finding again.",
      "Lower exhaustiveness raises throughput but searches less thoroughly. Compare settings on a ligand whose pose you know before screening a library.",
    ],
    sections: [
      { id: "prereqs",    title: "Prerequisites" },
      { id: "walkthrough", title: "Walkthrough" },
      { id: "outputs",    title: "Expected outputs" },
      { id: "tips",       title: "Tips" },
    ],
  },
  {
    id: "molecular-dynamics",
    title: "Molecular dynamics",
    path: "/docs/guides/molecular-dynamics/",
    eyebrow: "Guide · Simulation",
    time: "15 min setup",
    desc: "Solvate a protein-ligand complex, run energy minimization and equilibration, then produce an MD trajectory with live progress tracking.",
    seoDescription:
      "Solvate a protein-ligand complex, minimize and equilibrate, then run an MD trajectory with live progress. Free, self-hosted Ligand-X guide.",
    isPro: false,
    prereqs: [
      "A docked complex or a cleaned protein in your project",
      "At least 16 GB RAM (32 GB recommended); GPU optional but strongly recommended for long runs",
    ],
    steps: [
      {
        title: "Select the system to simulate",
        body: "Open MD Optimization and choose the protein and ligand on the Selection step.",
      },
      {
        title: "Choose a force field and water model",
        body: "The protein uses the Amber14 force field. Choose the ligand force field (OpenFF, GAFF, or GAFF2), the charge method, the water model, the box shape, and the solvent padding. The form opens on the current defaults.",
      },
      {
        title: "Set simulation parameters",
        body: "Pick a Simulation Length. Short runs equilibration only, with no production; Medium and Long add production time; Custom lets you set each stage. Then check the temperature, pressure, and ionic strength.",
      },
      {
        title: "Submit and monitor",
        body: "Click Run MD. The system is built (solvation, ionisation, force field assignment), then minimised, equilibrated in NVT then NPT, and finally run in production if you asked for it. Progress updates live. Turn on Preview Before Equilibration to pause after minimisation, review the structure, and then resume.",
      },
      {
        title: "Review the trajectory",
        body: "Open the Results step to play the trajectory in the Mol* viewer and to see the RMSD, RMSF, radius of gyration, and protein–ligand interaction plots.",
      },
      {
        title: "Download outputs",
        body: "Download the trajectory (.dcd) and its structure (.pdb) to use with MDAnalysis or VMD.",
      },
    ],
    outputs: [
      "Trajectory (.dcd) and structure (.pdb) files",
      "RMSD, RMSF, and radius of gyration plots",
      "Equilibration diagnostics",
    ],
    tips: [
      "Check the RMSD plot for the first 5–10 ns — if the protein is still drifting, allow longer equilibration before interpreting results.",
      "A simulation that is interrupted starts again from the beginning when you rerun it. Resume applies only to a run you paused for review.",
    ],
    sections: [
      { id: "prereqs",    title: "Prerequisites" },
      { id: "walkthrough", title: "Walkthrough" },
      { id: "outputs",    title: "Expected outputs" },
      { id: "tips",       title: "Tips" },
    ],
  },
  {
    id: "abfe",
    title: "Absolute binding free energy",
    path: "/docs/guides/abfe/",
    eyebrow: "Guide · Pro · Free energy",
    time: "30 min setup",
    desc: "Calculate the absolute binding free energy ΔG for a single ligand using alchemical decoupling with Boresch restraints.",
    isPro: true,
    prereqs: [
      "A docked ligand pose in your project",
      "Access to the private Pro module image",
      "GPU strongly recommended (each lambda window is an independent MD run)",
    ],
    steps: [
      {
        title: "Select the ligand and complex",
        body: "Open ABFE Calculation and choose the protein and the docked ligand on the Selection step.",
      },
      {
        title: "Review the binding pose",
        body: "Inspect the ligand in the binding site in the Mol* viewer. If the pose looks unreasonable, go back and select a better-ranked docking pose first.",
      },
      {
        title: "Configure the ABFE protocol",
        body: "Pick a preset. The shortest one is exploratory only, the middle one is for screening, and the longest one applies preregistered quality criteria. Boresch restraints are applied automatically to hold the ligand's orientation during decoupling.",
      },
      {
        title: "Submit the calculation",
        body: "Click Run ABFE. The whole calculation runs as one job on the long GPU queue. Wall-clock time depends on your GPU, the preset, and the number of repeats.",
      },
      {
        title: "Check convergence",
        body: "When the job finishes, open the Convergence and Overlap Matrices tabs. If the uncertainty is high or neighbouring windows overlap poorly, run again with a longer preset.",
      },
      {
        title: "Review the result",
        body: "The results page reports ΔG (kcal/mol) with uncertainty, computed via MBAR across all lambda windows. The overlap matrices help diagnose insufficient sampling.",
      },
    ],
    outputs: [
      "ΔG (kcal/mol) with MBAR uncertainty estimate",
      "Overlap matrices and convergence plots",
      "Output files",
    ],
    tips: [
      "Run the shortest preset first to check the setup before committing to a full run. Do not report its number.",
      "Poor overlap between adjacent windows means the estimate is not reliable, whatever its error bar says.",
    ],
    sections: [
      { id: "prereqs",    title: "Prerequisites" },
      { id: "walkthrough", title: "Walkthrough" },
      { id: "outputs",    title: "Expected outputs" },
      { id: "tips",       title: "Tips" },
    ],
  },
  {
    id: "rbfe",
    title: "Relative binding free energy",
    path: "/docs/guides/rbfe/",
    eyebrow: "Guide · Pro · Free energy",
    time: "30 min setup",
    desc: "Calculate relative ΔΔG values across a series of congeneric ligands connected by a perturbation network.",
    isPro: true,
    prereqs: [
      "Two or more docked ligands sharing a common scaffold",
      "Access to the private Pro module image",
      "GPU strongly recommended",
    ],
    steps: [
      {
        title: "Select your ligand series",
        body: "Open RBFE Calculation and select two or more ligands with a common scaffold, then choose the reference binding pose.",
      },
      {
        title: "Set the atom mapper and network",
        body: "Choose how atoms are matched between ligands (Kartograf or LOMAP) and how ligands are connected: a minimal spanning tree, a radial network around one reference ligand, all pairs, or a custom list of edges you choose.",
      },
      {
        title: "Configure the RBFE protocol",
        body: "Pick a simulation preset, or set the lambda windows, equilibration length, production length, and number of repeats yourself. For each edge, Ligand-X runs both a complex leg (protein-bound) and a solvent leg (free ligand) to compute ΔΔG.",
      },
      {
        title: "Submit the calculation",
        body: "Click Run RBFE. The network runs as one job on the long GPU queue, and run time grows with the number of edges, windows, and repeats.",
      },
      {
        title: "Review results and cycle closure",
        body: "When all edges complete, the results page shows ΔΔG for every pair, plus cycle-closure error for any closed loops in the network. Low cycle-closure error (< 1 kcal/mol) indicates good convergence. Ligand-X ranks ligands by predicted relative binding affinity.",
      },
    ],
    outputs: [
      "ΔΔG (kcal/mol) per perturbation edge",
      "Relative ligand ranking",
      "Cycle-closure error for closed network loops",
      "Per-leg free energies for each edge",
    ],
    tips: [
      "Include at least one closed cycle in the network to get cycle-closure error as a convergence check.",
      "A minimal spanning tree has no closed cycle. Use a network with redundant edges when you want the cycle-closure check.",
    ],
    sections: [
      { id: "prereqs",    title: "Prerequisites" },
      { id: "walkthrough", title: "Walkthrough" },
      { id: "outputs",    title: "Expected outputs" },
      { id: "tips",       title: "Tips" },
    ],
  },
  {
    id: "quantum-chemistry",
    title: "Quantum chemistry",
    path: "/docs/guides/quantum-chemistry/",
    eyebrow: "Guide · Pro · QC",
    time: "5–30 min",
    desc: "Run semiempirical or DFT calculations on a ligand to obtain optimised geometry, partial charges, Fukui indices, or vibrational frequencies.",
    isPro: true,
    prereqs: [
      "A ligand in your molecule library (SMILES or 3D SDF)",
      "Access to the private Pro module image",
      "ORCA installed at the path configured in .env.production",
    ],
    steps: [
      {
        title: "Select a molecule",
        body: "Open Quantum Chemistry and choose a molecule. Its 3D geometry is the starting point.",
      },
      {
        title: "Choose the calculation type",
        body: "Choose QC Calculation (geometry optimisation, single-point energy, or frequencies), Fukui Indices, Conformers, BDE (bond dissociation energies), Torsion Scan, or Micro-pKa.",
      },
      {
        title: "Select the method",
        body: "For fast approximate results, choose GFN2-xTB. For higher accuracy, choose a composite method such as r2SCAN-3c, a DFT functional such as ωB97X-D3, or a coupled-cluster method. Set the charge and multiplicity to match your molecule.",
      },
      {
        title: "Set the solvent (optional)",
        body: "Enable the CPCM implicit solvation model and select a solvent (water, DMSO, chloroform) to include solvent effects in the calculation.",
      },
      {
        title: "Submit the job",
        body: "Click Run QC. GFN2-xTB jobs complete in seconds; DFT jobs may take minutes to hours depending on molecule size and basis set. Progress is streamed to the jobs panel.",
      },
      {
        title: "Review results",
        body: "The results page shows: optimised geometry (viewable in Mol*), orbital energies, partial charges (Mulliken and CHELPG), and vibrational frequencies with a simulated IR spectrum if a frequency calculation was run.",
      },
    ],
    outputs: [
      "Optimised geometry (.xyz)",
      "Partial charges (Mulliken / CHELPG)",
      "Frontier molecular orbital energies (HOMO, LUMO, gap)",
      "Fukui f+ / f− indices (Fukui jobs)",
      "Vibrational frequencies and IR spectrum (frequency jobs)",
    ],
    tips: [
      "Pre-optimise with GFN2-xTB before a DFT job. It is fast and gives DFT a better starting geometry.",
      "If a DFT job fails with SCF convergence errors, try increasing the SCF iterations or switching to a smaller basis set for the initial optimisation.",
    ],
    sections: [
      { id: "prereqs",    title: "Prerequisites" },
      { id: "walkthrough", title: "Walkthrough" },
      { id: "outputs",    title: "Expected outputs" },
      { id: "tips",       title: "Tips" },
    ],
  },
  {
    id: "ai-assistant",
    title: "AI assistant (MCP)",
    path: "/docs/guides/ai-assistant/",
    eyebrow: "Guide · Automation",
    time: "8 min",
    desc: "Connect Claude Code, Claude Desktop, Codex, or Cursor to a local Ligand-X workspace from the Agents page in the browser, with every calculation approved by you in Ligand-X.",
    seoDescription:
      "Connect Claude Code, Codex, or Cursor to a local Ligand-X workspace over MCP; every calculation approved by you in the app. Free self-hosted guide.",
    isPro: false,
    prereqs: [
      "Ligand-X running (services started from the launcher)",
      "A local Ligand-X login",
      "Docker available to the assistant on the same machine (the connection runs through docker exec)",
      "Claude Code, Claude Desktop, Codex, or Cursor installed on the same machine",
    ],
    steps: [
      {
        title: "Open Agents in Ligand-X",
        body: "Open Ligand-X in the browser and go to Agents. Connections, permissions, pending approvals, budgets and recent agent activity all live there. The launcher has no assistant settings.",
      },
      {
        title: "Let the assistant set itself up (recommended)",
        body: "Agents shows one sentence to give your assistant. The assistant adds Ligand-X to its own settings and sends a connection request with a short code. Check the code in Agents, choose projects and permissions, and approve. The assistant's configuration then holds no key, and you can skip the next two steps."
      },
      {
        title: "Or create a connection by hand",
        body: "Click New Connection. Name it after the assistant, choose whether it reaches only selected projects or the whole workspace, pick a lifetime (4 to 24 hours) and a daily plan limit. By default a connection can see projects, prepare inputs, read jobs and draft plans; it cannot start anything. Tick Submit jobs only if you want the assistant to start calculations you have approved.",
      },
      {
        title: "Paste the generated configuration (manual connections)",
        body: "Copy the generated configuration and merge its mcpServers.ligand-x block into Claude MCP settings, Codex MCP servers, or Cursor .cursor/mcp.json, then restart the assistant if needed. The configuration contains a secret key: never share it or commit it. Prefer a dedicated assistant session that only connects to Ligand-X.",
      },
      {
        title: "Plan from the assistant",
        body: "Ask the assistant to call ligandx_capabilities and ligandx_list_templates. It can draft a plan from a pinned template (for example docking-from-pdb-smiles or docking-pose-to-md), from a single operation, or as a multi-step workflow plan such as docking then MD. Plans are immutable and wait for your approval; the assistant cannot invent job types outside the catalog.",
      },
      {
        title: "Approve in Ligand-X, then run",
        body: "Review the plan under Pending Approvals in Agents and approve it. If the connection may submit jobs, the assistant can then run that exact plan (ligandx_execute_job_plan or ligandx_execute_workflow_plan) and follow progress with ligandx_get_job or ligandx_get_workflow_run. Jobs started by an assistant are labelled in the job list.",
      },
      {
        title: "Read results and revoke access",
        body: "The assistant reads summaries with ligandx_get_job_result and passes results between steps by opaque handles (ah_…), not file paths. Raw structure and trajectory files stay in Ligand-X unless you grant Read raw files. Revoke or pause the connection from Agents when you are finished.",
      },
    ],
    outputs: [
      "A browser-managed connection with the permissions you chose",
      "Immutable template, operation and workflow plans awaiting your approval",
      "Approved jobs and workflow runs started by the assistant, labelled in the job list",
    ],
    tips: [
      "Planning-only connections are safer for exploration; grant Submit jobs only when you intend the assistant to run approved plans.",
      "Remote egress (for example RCSB PDB fetch) may send identifiers off-host when enabled in Ligand-X settings — treat that as intentional network access.",
      "When a connection expires or is revoked, create a new one in Agents; do not copy the configuration between machines or into a shared repository.",
      "Connections created by older launcher versions should be revoked in Agents and replaced with a new connection.",
    ],
    sections: [
      { id: "prereqs",    title: "Prerequisites" },
      { id: "walkthrough", title: "Walkthrough" },
      { id: "outputs",    title: "Expected outputs" },
      { id: "tips",       title: "Tips" },
    ],
  },
];

  const GUIDE_EXPORTS = { GUIDES };

  if (typeof module !== "undefined" && module.exports) module.exports = GUIDE_EXPORTS;
  if (typeof window !== "undefined") Object.assign(window, GUIDE_EXPORTS);
})();

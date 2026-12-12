/* Phase 1 content. Numerical source: camera-ready Table 1, Sec. 4.3 and Table 4. */
window.CITYMESH3R_DATA = {
  theme: { default: "dark", rememberChoice: true },
  analytics: { enabled: false, googleTagId: "" }, // Set a verified property before enabling.
  // nav: { brand: "City-Mesh3R-v2", abstract: "Abstract", method: "Method", images: "Images", videos: "Videos", results: "Results", bibtex: "BibTeX" },
  nav: { brand: "City-Mesh3R-v2", abstract: "Abstract", method: "Method", images: "Images", videos: "Videos", results: "Results"},
  paper: {
    titleHtml: "<span>City-Mesh3R-v2</span>: Efficient and High-Quality City-Scale 3D Mesh Reconstruction",
    shortTitle: "City-Mesh3R-v2",
    affiliations: ["Visual Computing and Embodied AI, TCS Research, India", "* Equal contribution; author order determined randomly among them"],
    venue: { text: "NeurIPS 2026 · PhysWorldAI Workshop", href:"https://physworld-org.github.io/physworld.github.io/"},
    links: [
      { label: "Paper", icon: "fas fa-file-pdf", href: "https://openreview.net/pdf?id=aPmfNr8H0q" }, // Set the public paper URL here when available.
      { label: "Previous Work (v1)", icon: "fas fa-history", href: "https://citymesh3r.github.io/" },
      { label: "Qualitative Images", icon: "fas fa-image", href: "#image-comparisons" },
      { label: "Qualitative Videos", icon: "fas fa-play", href: "#video-comparisons" },
      //{ label: "BibTeX", icon: "fas fa-quote-right", href: "#bibtex" }
    ],
    tagline: "Sharper details. Smoother surfaces. Faster reconstruction.",
    heroSpacing: {
        titleLineHeight: 1.16,
        textLineHeight: 1.65,
        sectionGapRem: 1.1
    },
  },
  authors: [{name:"Sourav Ghosh*"},{name:"Sayan Paul*"},{name:"Soumyadip Maity"},{name:"Siddharth Katageri"},{name:"Sanjana Sinha"}],
  headings: {
    abstract: {title:"Abstract"},
    contributions: {title:"What’s New in v2?",text:"Four contributions towards accurate, efficient city-scale mesh reconstruction."},
    images: {title:"Qualitative Image Comparisons",text:"Explore matched mesh and surface-normal renders across five urban scenes. Focus on one baseline or compare all three against City-Mesh3R-v2."},
    videos: {title:"Qualitative Video Comparisons",text:"Compare the reconstructed scenes with locked sliders and shared playback controls."},
    results: {title:"Quantitative Results",text:"Whole-scene reconstruction on GauU-Scene under the controlled evaluation protocol. Runtime measures sparse SfM input to final mesh, not image-to-SfM processing."},
    ablations: {title:"Ablation Studies",text:"Quantitative ablations from camera-ready Tables 2–4."},
    bibtex: {title:"BibTeX",text:"If you find this work useful, please cite it."}
  },
  abstractTldr: "City-Mesh3R-v2 improves city-scale mesh refinement with three-stage hybrid optimization, detail-aware surface regularization and frozen-boundary stabilization, achieving higher geometric fidelity and lower average runtime than City-Mesh3R-v1.",
  abstractUi: {previewParagraphs:1,readMoreLabel:"Read full abstract",showLessLabel:"Show less"},
  abstract: [
    "High-fidelity, simulation-ready city-scale 3D mesh reconstruction from multi-view RGB images remains an open challenge due to the scale and geometric complexity of recovering fine-grained urban surfaces solely from 2D image cues. Existing scalable approaches typically adopt hierarchical pipelines based on scene partitioning, per-partition Gaussian or mesh reconstruction, and subsequent global geometry merging. However, these partition-based methods often produce irregular mesh surfaces and structural distortions that limit their suitability for downstream simulation applications.",
    "In this paper, we propose a novel mesh optimization framework based on a three-stage hybrid optimization strategy that jointly improves convergence, geometric fidelity, and surface regularity while preserving fine-grained urban details. We further introduce a detail-aware surface regularization loss that suppresses local mesh artifacts, including noise and geometric distortions. City-Mesh3R-v2 also enhances the scalability of city-scale reconstruction through boundary-aware partition optimization, which stabilizes mesh refinement.",
    "Experiments on large-scale urban reconstruction benchmarks demonstrate that City-Mesh3R-v2 achieves higher geometric accuracy and superior mesh quality than the compared state-of-the-art city-scale reconstruction methods. The proposed frozen boundary support band enables up to a 3× speedup in mesh refinement relative to City-Mesh3R, while the complete pipeline achieves the lowest average end-to-end runtime to reconstruct the mesh surface from the sparse SFM, among the evaluated methods. These results highlight the effectiveness of City-Mesh3R-v2 for scalable, efficient, and simulation-ready city-scale 3D mesh reconstruction."
  ],
  contributions: [
    {icon:"fa-solid fa-diagram-project",title:"Three-stage hybrid optimization",text:"Combine L-BFGS optimization and curvature-aware continuous remeshing for efficient geometry–topology refinement."},
    {icon:"fa-solid fa-draw-polygon",title:"Detail-aware normal consistency",text:"Improve surface smoothness and geometric fidelity without oversmoothing fine-scale urban structures."},
    {icon:"fa-solid fa-vector-square",title:"Frozen boundary support band",text:"Stabilize optimization of partitioned city-scale meshes while substantially reducing mesh-refinement runtime."},
    {icon:"fa-solid fa-chart-simple",title:"Controlled evaluation protocol",text:"Reduce dependence on mesh tessellation density and enable consistent comparison across methods."}
  ],
  media: { 
    manifest: "static/data/media-manifest.json", 
    defaultScene:"lower", 
    defaultBaseline:"citymesh3r-v1", 
    defaultMode:"focus", 
    renderLabels:{mesh:"Mesh",normals:"Normals"},
    sceneMetadata: {
        lower:     { images: 670,  area: "1.02 sq.km." },
        upper:     { images: 715,  area: "0.923 sq.km." },
        lfls:      { images: 1106, area: "1.467 sq.km." },
        sziit:     { images: 1215, area: "1.557 sq.km." },
        residence: { images: 2582, area: "0.1 sq.km." }
    },
  },
  methods: [
    {id:"citygs-v2",label:"CityGS-v2",color:"#ef6464"},
    {id:"citygs-x",label:"CityGS-X",color:"#e6a23c"},
    {id:"citymesh3r-v1",label:"City-Mesh3R-v1",color:"#60a5fa"},
    {id:"citymesh3r-v2",label:"City-Mesh3R-v2",color:"#14b8a6"}
  ],
  // Each row follows the method order above: [precision, recall, F1, runtime minutes].
  metrics: [
    {id:"lfls",label:"LFLS",rows:[[.11313,.11179,.11245,296],[.15561,.14806,.15174,87],[.15418,.16549,.15964,83],[.16483,.17619,.17032,64]]},
    {id:"sziit",label:"SZIIT",rows:[[.09838,.10253,.10041,299],[.10015,.10324,.10167,94],[.10435,.11586,.10980,92],[.11321,.12559,.11908,73]]},
    {id:"lower",label:"CUHK-LOWER",rows:[[.17714,.16724,.17205,340],[.18570,.17157,.17836,75],[.17487,.18174,.17824,95],[.18572,.19035,.18801,75]]},
    {id:"upper",label:"CUHK-UPPER",rows:[[.25090,.20249,.22411,371],[.23558,.19294,.21214,74],[.23659,.19920,.21629,113],[.24360,.20404,.22207,86]]}
  ],
  // Camera-ready Tables 2, 3, 4. null denotes failed refinement, not a zero score.
  ablations: [
    {title:"Three-stage hybrid optimization",note:"CUHK-LOWER · Camera-ready Table 2",columns:["Optimization stages","Precision ↑","Recall ↑","F1 ↑"],directions:["max","max","max"],groups:[{rows:[
      ["Stage I → II",.17633,.17679,.17656],
      ["Stage II → III",.17833,.17976,.17904],
      ["Stage I → II → III",.18509,.18799,.18653]
    ]}]},
    {title:"Detail-aware normal consistency",note:"Camera-ready Table 3 · SI = self-intersection ratio (lower is better). N = normal supervision; NC = uniform normal consistency; DNC = detail-aware normal consistency.",groupLabel:"Scene",columns:["Method ablation","Precision ↑","Recall ↑","F1 ↑","SI ↓"],directions:["max","max","max","min"],groups:[
      {label:"CUHK-LOWER",rows:[
        ["Original-Opt: N",.17797,.18376,.18082,.07116],
        ["Original-Opt: N+NC",.17574,.17386,.17480,.00925],
        ["Hybrid-Opt: N",.17977,.18935,.18444,.08101],
        ["Hybrid-Opt: N+NC",.18102,.17993,.18047,.00310],
        ["Hybrid-Opt: N+DNC",.18572,.19035,.18801,.01481]
      ]},
      {label:"LFLS",rows:[
        ["Original-Opt: N",.15011,.16288,.15624,.12938],
        ["Original-Opt: N+NC",.15786,.16432,.16102,.01615],
        ["Hybrid-Opt: N",.15450,.17180,.16270,.14729],
        ["Hybrid-Opt: N+NC",.15777,.16530,.16145,.00563],
        ["Hybrid-Opt: N+DNC",.16483,.17619,.17032,.02692]
      ]}
    ]},
    {title:"Partition-boundary handling",note:"CUHK-LOWER · Camera-ready Table 4 · Mesh-refinement time summed across all partitions, using the original City-Mesh3R refinement formulation.",columns:["Boundary treatment","Precision ↑","Recall ↑","F1 ↑","Time (min) ↓"],directions:["max","max","max","min"],timeColumn:3,groups:[{rows:[
      ["No-Crop (City-Mesh3R)",.17487,.18174,.17824,30.5],
      ["Crop without Silhouette loss",null,null,null,null],
      ["Crop with Silhouette loss",.17816,.17685,.17750,11],
      ["Crop with BoundaryFreeze",.17797,.18376,.18082,10]
    ]}]}
  ],
  methodRelease: {enabled:false},
  bibtex: `@misc{ghosh2026citymesh3rv2,
  title = {City-Mesh3R-v2: Efficient and High-Quality City-Scale 3D Mesh Reconstruction},
  author = {Ghosh, Sourav and Paul, Sayan and Maity, Soumyadip and Katageri, Siddharth and Sinha, Sanjana},
  booktitle = {NeurIPS 2026 Workshop on PhysWorldAI},
  year = {2026}
}`,
  footer:"This website has been crafted with ♥️ by us. Design adapted from City-Mesh3R-v1 project page."
};

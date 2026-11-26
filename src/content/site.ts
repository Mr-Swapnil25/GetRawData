export const company = {
  name: "GetRawData",
  origin: "West Bengal, India",
  provenance: "real",
} as const;
export const nav = [
  ["Methodology", "/how-it-works/"],
  ["Industries", "/industries/"],
  ["For AI teams", "/for-ai-robotics/"],
  ["About", "/about/"],
];
export const studies = [
  {id:"align",name:"Aligning a collar on a shaft",labels:"Two hands guide the collar towards the shaft.",file:"operator-study.gif",alt:"Green-ink study of a workshop operator wearing head- and chest-mounted phones, aligning a metal collar on a shaft with both hands."},
  {id:"rig",name:"Wearable capture rig",labels:"Headband and camera module",file:"capture-rig.svg",alt:"Technical drawing of an adjustable head-mounted camera with a forward-facing lens."},
  {id:"hand",name:"Pressing a shirt",labels:"One hand holds the shirt taut as the iron moves from collar to hem.",file:"ironing-study.gif",alt:"A garment worker holds a shirt flat while guiding an iron along the fabric."},
  {id:"inspection",name:"Dimensional inspection",labels:"The dial caliper shows how a worker checks a part’s dimensions.",file:"inspection.svg",alt:"Technical drawing of a dial caliper used to check the dimensions of a part."}
].map(s=>({...s,provenance:"demo" as const}));
export const stages = [
  {
    name: "Capture",
    icon: "capture",
    desc: "Define a task and record the work from the participant’s point of view.",
  },
  {
    name: "Annotate",
    icon: "annotate",
    desc: "Mark actions, objects and their timing against an agreed vocabulary.",
  },
  {
    name: "Review",
    icon: "review",
    desc: "Check visibility, sensitive details and the consistency of labels.",
  },
  {
    name: "Package",
    icon: "package",
    desc: "Organise clips, metadata and review notes in the agreed format.",
  },
].map((s) => ({
  ...s,
  status: "designed" as const,
  provenance: "demo" as const,
}));
export const industries = [
  {
    name: "Manufacturing & assembly",
    task: "Part alignment, fastening and tool use",
    use: "Recognising action sequences",
    icon: "assembly",
  },
  {
    name: "Food processing",
    task: "Sorting, portioning and packing",
    use: "Understanding variable objects",
    icon: "food",
  },
  {
    name: "Warehousing & logistics",
    task: "Picking, placing and order packing",
    use: "Studying hand–object interactions",
    icon: "package",
  },
  {
    name: "Quality inspection",
    task: "Measuring, comparing and visual checks",
    use: "Linking observations to decisions",
    icon: "review",
  },
  {
    name: "Maintenance & repair",
    task: "Part replacement and tool changes",
    use: "Understanding multistep procedures",
    icon: "tools",
  },
  {
    name: "Other industrial work",
    task: "A repeatable task proposed by a site",
    use: "Defining a task-specific evaluation",
    icon: "capture",
  },
].map((s) => ({
  ...s,
  status: "planned" as const,
  provenance: "demo" as const,
}));
export const protocol = [
  [
    "Agree the site scope",
    "Map the work area, proposed tasks and no-record zones with the site contact.",
  ],
  [
    "Brief participants",
    "Explain the proposed use, who may access footage, participation choices and withdrawal process.",
  ],
  [
    "Record the task",
    "Use the agreed camera position and task boundaries. Pause whenever a participant or site lead requests it.",
  ],
  [
    "Transfer recordings",
    "Restrict access to the project team and record which session each file belongs to.",
  ],
  [
    "Review and redact",
    "Flag faces, names, screens, documents and sensitive machinery markings for review before sharing.",
  ],
  [
    "Annotate actions",
    "Agree the vocabulary with the buyer, then align action segments and object labels to the footage.",
  ],
  [
    "Check quality",
    "Review blur, exposure, occlusion, label boundaries and privacy flags. Document what was checked.",
  ],
  [
    "Package the dataset",
    "Prepare clips, a manifest, metadata, annotation files and review notes within the agreed licence scope.",
  ],
];
export const trust = [
  [
    "Site permission",
    "Before capture, agree in writing which areas, tasks and uses the site permits. Identify restricted zones and confidential processes.",
  ],
  [
    "Individual consent",
    "Explain the project to each participant. Define who may use the data, for what purpose and how to raise a concern or request withdrawal.",
  ],
  [
    "Review and redaction",
    "Review faces, names, screens, documents and identifying markings. Sharing requires a separate confidentiality check.",
  ],
  [
    "Access and retention",
    "Agree access, storage duration and deletion responsibilities for each project. Any public display requires separate permission.",
  ],
  [
    "Licensing and reuse",
    "Specify the permitted field of use, term and redistribution restrictions before delivery. Changes in use require a new scope review.",
  ],
];

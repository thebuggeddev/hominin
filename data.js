// Ages are in millions of years before the present. See the source links on each species.
const catalog = [
  {
    id:'sapiens', name:'Homo sapiens', alias:'Modern human',
    when:'~300,000 years ago – present', age:[.30,0], volume:1300,
    place:'Africa, now worldwide', traits:'High vault, light brows, prominent chin',
    summary:'Our species evolved in Africa. A tall, rounded braincase rises above a small face, with delicate brow ridges and a distinct bony chin.',
    labels:['High, rounded braincase','Lightly built above the eyes','Small teeth and a lighter jaw','Nearly vertical profile','Small and tucked beneath the vault','Prominent bony point'],
    study:'When did the vault become round?',
    observe:'Trace the steep forehead up over the crown. Then look at a Neanderthal in profile. Both skulls can enclose a large brain, yet the space inside each has a different shape.',
    finding:'A study of 20 fossil skulls found that early members of our species had brain volumes within the range of living people. The more rounded shape seen today emerged gradually within our species.',
    specimen:'Skhūl V, Israel', note:'This skull combines a high forehead and rounded vault with pronounced brows. One trait alone rarely identifies a species.',
    paper:['Neubauer et al. · The evolution of modern human brain shape (2018)','29376123'],
    question:['What distinguishes the vault of a typical living human from a Neanderthal’s?','A higher, rounder outline','A heavier horizontal brow','A more elongated outline','The modern human vault curves up steeply above the face. A Neanderthal vault extends farther back.'],
    compare:3
  },
  {
    id:'neanderthalensis', name:'Homo neanderthalensis', alias:'Neanderthal',
    when:'~400,000 – 40,000 years ago', age:[.40,.04], volume:1500,
    place:'Europe and western to central Asia', traits:'Long vault, large nose, projecting midface',
    summary:'A long, low braincase extends behind the face. Neanderthal brains averaged a larger volume than ours, though individual sizes overlapped.',
    labels:['Long with a bulge at the rear','Thick, rounded arches','Sturdy lower jaw','Low and receding','Large nose and forward midface','Receding jaw tip'],
    study:'How can a low vault hold a large brain?',
    observe:'Compare the front and side views. The forehead slopes back, but the cranium extends behind the ears. Many Neanderthals have a bulge there called an occipital bun.',
    finding:'Height alone misses the width and length of the vault. Neanderthals were also strongly built. A comparison of cranial volumes cannot rank two species by intelligence.',
    specimen:'Neanderthal 1, Germany', note:'The oval vault and strong brows of this skullcap helped scientists recognize an unfamiliar human form in the 19th century.',
    question:['What is an occipital bun?','A bulge at the back of the cranium','A ridge above the eyes','A space behind the last tooth','Occipital refers to the back of the skull. Look for the bulge in profile.'],
    compare:0
  },
  {
    id:'heidelbergensis', name:'Homo heidelbergensis', alias:'Heidelberg human',
    when:'~700,000 – 200,000 years ago', age:[.70,.20], volume:1250,
    place:'Africa, Europe, possibly Asia', traits:'Heavy brows, broad face, robust jaw',
    summary:'A broad face and heavy brow arches sit below a large vault. Researchers disagree about which Middle Pleistocene fossils belong in this group.',
    labels:['Large, broad braincase','Heavy double arch','Deep, sturdy lower jaw','Short and sloping','Broad across the cheeks','No projecting chin'],
    study:'How do fossils get a species name?',
    observe:'Look closely at the two arches of bone above the eyes. A large braincase and a heavy brow can occur together. The brow alone tells us little about the volume behind it.',
    finding:'Scientists named this species from a jaw found near Mauer. Other finds attributed to it include skulls without jaws. Matching isolated bones across sites and ages leaves room for disagreement.',
    specimen:'Mauer 1, Germany', note:'The nearly complete lower jaw has a thick body and lacks a modern human chin. The atlas uses a broad grouping that includes African material.',
    question:['Which fossil gave this group its scientific name?','A lower jaw from Mauer','A footprint from Laetoli','A skullcap from Java','The Mauer mandible is the reference fossil for the name Homo heidelbergensis.'],
    compare:3
  },
  {
    id:'erectus', name:'Homo erectus', alias:'Upright human',
    when:'~1.89 – 0.11 million years ago', age:[1.89,.11], volume:1050,
    place:'Africa and parts of Eurasia', traits:'Low vault, thick bone, heavy brow',
    summary:'A long, low skull and a strong brow characterize many finds. Fossils attributed to this widely dispersed species vary markedly in size and shape.',
    labels:['Long, angular at the rear','Heavy shelf above the eyes','Thick lower jaw','Low, sloping profile','Broad nasal region','No pointed chin'],
    study:'How much variation fits one name?',
    observe:'Follow the top of the skull from the brow to the back. Many Asian specimens show a low ridge along the midline called a keel. The rear of the vault turns down sharply.',
    finding:'The Smithsonian groups many African and Asian fossils together. Some researchers separate African fossils as H. ergaster. The volume here is the Australian Museum’s estimate for the narrower, mainly Asian sample.',
    specimen:'Zhoukoudian 3, China', note:'Researchers assembled fragments of this adolescent skullcap and estimated a volume of 915 cm³. That is one individual within a variable sample.',
    question:['Why can published averages for H. erectus differ?','Different studies group fossils differently','All fossils have the same volume','A brow ridge is a volume measurement','Including or excluding particular fossil populations changes the sample and its average.'],
    compare:0
  },
  {
    id:'habilis', name:'Homo habilis', alias:'Handy human',
    when:'~2.4 – 1.4 million years ago', age:[2.4,1.4], volume:610,
    place:'Eastern and southern Africa', traits:'Small brow, shorter face, strong jaw',
    summary:'An early member of our genus with a somewhat larger braincase and smaller teeth than many australopiths. The lower face still projects forward.',
    labels:['Modest increase in size','Small, arched ridge','Strong jaw, smaller teeth','A slight rise above the eyes','Moderate forward projection','No projecting chin'],
    study:'Where does the genus Homo begin?',
    observe:'Compare the skull with Australopithecus africanus. The face is shorter and the teeth smaller. The jaw remains strong, and the forehead rises only slightly.',
    finding:'Early Homo fossils stretch the range of brain sizes once accepted for our genus. Researchers weigh the shape of the face, teeth and other bones alongside braincase size when classifying fossils.',
    specimen:'KNM-ER 1813, Kenya', note:'This adult skull has a capacity of about 510 cm³. It helps explain why a single volume threshold would be a poor test for membership in Homo.',
    question:['Which comparison best describes H. habilis and many australopiths?','A somewhat larger vault and smaller face in H. habilis','A modern chin in both','A smaller vault and much larger teeth in H. habilis','Several traits shifted together, while the lower face still projected.'],
    compare:6
  },
  {
    id:'afarensis', name:'Australopithecus afarensis', alias:'Afar australopith',
    when:'~3.85 – 2.95 million years ago', age:[3.85,2.95], volume:430,
    place:'Eastern Africa', traits:'Low vault, projecting jaw, small canines',
    summary:'A small braincase sits behind a strongly projecting face. These hominins regularly walked on two legs and retained features useful for climbing.',
    labels:['Small and low','Pronounced over the eyes','Large molars, short canines','Slopes markedly back','Strongly projecting jaws','No projecting chin'],
    study:'What can a young skull tell us?',
    observe:'Look at how little space the vault occupies above the brow. Now consider how much of that volume a young individual would have reached at a particular age.',
    finding:'Researchers compared CT scans of infant and adult skulls. Impressions inside the vault suggested an ape-like arrangement of the brain, while the volume comparisons suggested a prolonged period of growth.',
    specimen:'DIK-1-1, Ethiopia', note:'This young individual from Dikika preserves both teeth and a braincase. Dental development provides a clue to age that can be compared with brain growth.',
    paper:['Gunz et al. · Brain organization and growth in A. afarensis (2020)','32270044'],
    question:['What helps scientists estimate how a brain grew?','Comparing infant and adult volumes with age estimates','Looking only at the longest adult jaw','Measuring a single adult brow','Teeth can help estimate age. An age estimate gives a developing braincase’s volume context.'],
    compare:6
  },
  {
    id:'africanus', name:'Australopithecus africanus', alias:'Southern australopith',
    when:'~3.3 – 2.1 million years ago', age:[3.3,2.1], volume:480,
    place:'South Africa', traits:'Rounder vault, projecting face, large molars',
    summary:'The braincase is rounder than in A. afarensis. A small brow and a projecting lower face accompany large chewing teeth and short canines.',
    labels:['Small but more rounded','Relatively light ridge','Large chewing teeth','Slightly arched','Sloping lower face','No projecting chin'],
    study:'How does a brain leave a fossil trace?',
    observe:'Imagine sediment filling the cavity inside the skull, right up to its inner wall. When it hardens, the sediment can preserve a cast of that space.',
    finding:'The Taung Child preserves a natural endocast, part of the face and the jaw. The cast records aspects of the brain’s outer form. The internal wiring and thoughts of that individual remain out of reach.',
    specimen:'Taung Child, South Africa', note:'This juvenile skull was the first fossil used to describe the species. Its age matters when comparing its braincase with an adult’s.',
    question:['What filled the space that formed a natural endocast?','Sediment inside the braincase','A new row of teeth','A layer of skin over the face','Sediment can harden inside the cavity and preserve its inner contours.'],
    compare:5
  },
  {
    id:'ramidus', name:'Ardipithecus ramidus', alias:'Ardi’s species',
    when:'~4.4 million years ago', age:[4.4,4.4], volume:325, range:'300–350',
    place:'Ethiopia, eastern Africa', traits:'Short cranial base, small canine crowns',
    summary:'A small vault and short cranial base accompany a projecting midface. The fragmented skull of Ardi gives a rare glimpse of this early hominin.',
    labels:['Very small braincase','Above the eye socket','Short canine crowns','Low cranial profile','Projecting central face','Receding jaw tip'],
    study:'How do we recover a crushed skull?',
    observe:'Switch to the side view and trace the vault. In a fossil like Ardi the original outline has been distorted by crushing. The smooth outline here is a reconstruction.',
    finding:'Researchers scanned the surviving pieces and tested how they fitted together. The resulting estimate of 300–350 cm³ reflects uncertainty. The short base of the cranium helps explain how the head balanced on the spine.',
    specimen:'ARA-VP-6/500, Ethiopia', note:'Ardi preserves much of the dentition and portions of the vault, face and skull base. The small canine crowns differ from the projecting canines of many living apes.',
    paper:['Suwa et al. · The Ardipithecus ramidus skull (2009)','19810194'],
    question:['Why is Ardi’s cranial volume shown as a range?','The skull was fragmented and distorted','The brain is still preserved','The jaw expanded each season','The position of reconstructed pieces affects estimates of the space inside the vault.'],
    compare:5
  }
]
const brainSource='https://humanorigins.si.edu/human-characteristics/brains'
const sources = [
  ['Smithsonian Human Origins · Brains and endocasts',brainSource],
  ['Neubauer · What endocasts can tell us (2014)','https://pubmed.ncbi.nlm.nih.gov/25247826/'],
  ['Journal of Anatomy · Reading folds on endocasts','https://pubmed.ncbi.nlm.nih.gov/37935387/']
]
// Reconstructed models are composites. Only use adult dimensions to check adult proportions.
const measurements=['Gordon et al. · Cranial dimensions, Table S1','https://www.albany.edu/~ag856732/Gordonetal2008PNASsupplemental.pdf#page=2']
const baseStudy=['Kimbel & Rak · Skull base, Table 2','https://pmc.ncbi.nlm.nih.gov/articles/PMC2981961/']
const cheeks=['Clarke & Kuman · Comparative measurements, Table 2 (preprint)','https://www.biorxiv.org/content/10.1101/483495v1.full.pdf#page=33']
const fossilLink=(name,id)=>['Smithsonian · '+name,'https://humanorigins.si.edu/evidence/human-fossils/fossils/'+id]
const reconstructionNotes={
 sapiens:[
  'The rounded vault and chin illustrate a recent adult. Turn the skull over to find the foramen magnum. Its rim tilts slightly forward and down. The position and tilt vary among people, and the small sample in the study gives only a guide.',
  [baseStudy,fossilLink('Skhūl V','skh%C5%ABl-v')]],
 neanderthalensis:[
  'The long vault and projecting midface are consistent with Neanderthal anatomy. The width of this vault relative to its length falls between the proportions of La Chapelle and La Ferrassie. The model cannot reliably show the space behind the last molar.',
  [measurements,fossilLink('La Ferrassie','la-ferrassie')]],
 heidelbergensis:[
  'The brow arches and vault proportions draw on Kabwe 1 from Zambia. The name H. heidelbergensis comes from a lower jaw found at Mauer in Germany. The joined skull and jaw here combine evidence from different individuals, and researchers debate how to classify Kabwe.',
  [fossilLink('Kabwe 1','kabwe-1'),measurements]],
 erectus:[
  'Look from the back to see how the vault widens low down, just above the ears. The proportions draw on Sangiran 17 and KNM-ER 3733. Skull shape varies across the long history and geographic range of H. erectus.',
  [fossilLink('Sangiran 17','sangiran-17'),measurements,['Cranial variation in China · Location of maximum breadth','https://pmc.ncbi.nlm.nih.gov/articles/PMC8819364/']]],
 habilis:[
  'In front view, compare the width across the cheeks with the width of the braincase. The cheekbones flare only a little beyond the vault in KNM-ER 1813. The model shows that relationship. Individual tooth shapes and the lower jaw are approximate.',
  [fossilLink('KNM-ER 1813','knm-er-1813'),cheeks]],
 afarensis:[
  'In the underside view, find the opening for the spinal cord. Its position and backward tilt draw on two adult skulls from Hadar, A.L. 444-2 and A.L. 822-1. The child from Dikika featured in the lesson provides separate evidence about growth.',
  [baseStudy]],
 africanus:[
  'The adult skull Sts 5 guides the breadth of the cheeks and braincase, and the position of the spinal opening. The cheeks extend well beyond the vault. The Taung Child featured in the lesson was still growing, so its proportions differ.',
  [fossilLink('Sts 5','sts-5'),cheeks,baseStudy]],
 ramidus:[
  'The middle of the face projects forward. The cheekbones sit farther back and flare less than in Australopithecus. Ardi’s skull was crushed and fragmented, so the exact outline and the spacing of the bones remain particularly uncertain.',
  [fossilLink('ARA-VP-6/500','ara-vp-6500'),['Kimbel et al. · Ardi’s cranial base','https://pmc.ncbi.nlm.nih.gov/articles/PMC3903226/']]]
}
catalog.forEach((s,i)=>{
  const [reconstruction,comparisons]=reconstructionNotes[s.id]
  Object.assign(s,{reconstruction,comparisons})
  const slug=s.name.toLowerCase().replace(' ','-')
  s.links=[['Smithsonian Human Origins · Fossils and dates','https://humanorigins.si.edu/evidence/human-fossils/species/'+slug]]
  if(i) s.links.push(['Australian Museum · Anatomy and volume','https://australian.museum/learn/science/human-evolution/'+slug+'/'])
  if(s.paper)s.links.push([s.paper[0],'https://pubmed.ncbi.nlm.nih.gov/'+s.paper[1]+'/'])
  s.size=(s.range||'~'+s.volume.toLocaleString('en-US'))+' cm³'
  s.short=s.name.replace(/^(\w)\w+ /,'$1. ')
})
const fossilStudy={
  sapiens:{
   reference:'Zlatý kůň · Czechia',basis:'CT measurements and fossil landmarks',
   finding:'The height of the vault was reduced slightly. The frontal bone was checked against landmarks from Skhūl V and Qafzeh 6 and 9. Zlatý kůň has a particularly long skull, so this recent adult model keeps a rounder profile.',
   metric:'Skull height relative to length',values:['74.5%','72.6%','65.0%'],
   limit:'The height runs from the front rim of the spinal opening to the junction of the sutures at the crown. The comparison uses Table 3 of the Zlatý kůň reconstruction.',
   links:[['Rmoutilová et al. · Zlatý kůň CT reconstruction','https://doi.org/10.1371/journal.pone.0201431.t003']]
  },
  neanderthalensis:{
   curves:[[0.2111,0.2472,0.2745,0.2961,0.3152,0.329,0.342,0.3442,0.3437,0.3387,0.3284,0.3159,0.296,0.2677,0.2334],[0.2029,0.2499,0.2791,0.3034,0.3232,0.3388,0.3521,0.3587,0.358,0.3528,0.3422,0.3302,0.3129,0.2874,0.2552],[0.2429,0.2714,0.2919,0.3181,0.3311,0.3443,0.353,0.3594,0.3606,0.3578,0.3496,0.3361,0.3186,0.2977,0.265]],
   values:['2.10%','1.00%','0%'],
   reference:'Saccopastore 1 · Italy',basis:'CT-derived surface mesh',
   finding:'The top of the vault now follows a slightly fuller arc. The fossil lacks both cheek arches and the lower jaw, and parts of the face are distorted. Those areas remain interpretive.',
   links:[['Profico et al. · Saccopastore surface data','https://doi.org/10.5061/dryad.28631'],['Scan and mesh methods','https://doi.org/10.1111/2041-210X.12576'],['Preservation and distortion','https://pmc.ncbi.nlm.nih.gov/articles/PMC5858772/']]
  },
  heidelbergensis:{
   reference:'Kabwe 1 · Zambia',basis:'Cranial landmarks and measurements',
   finding:'The crown rises a little higher and the junction of the sutures sits farther back. Published landmarks from inside the skull also helped constrain the hollow. The original Kabwe scan requires museum permission.',
   metric:'Skull height relative to length',values:['58.7%','60.9%','63.6%'],
   limit:'The comparison uses the basion-to-bregma height divided by maximum length. Kabwe represents one individual in a debated group.',
   links:[['Godinho et al. · Kabwe CT study and access','https://www.nature.com/articles/s41559-018-0528-0']]
  },
  erectus:{
   reference:'Sangiran 17 and KNM-ER 3733',basis:'Fossil landmarks and CT-based reconstruction',
   finding:'The crown rises slightly higher behind the brow. The frontal bone was checked against both individuals. The Kenyan specimen includes a digital correction for distortion, so the model retains an intermediate shape.',
   metric:'Skull height relative to length',values:['50.6%','52.2%','53.4%'],
   limit:'The comparison uses basion-to-bregma height divided by maximum length for Sangiran 17. The same ratio is about 59% in KNM-ER 3733.',
   links:[]
  },
  habilis:{
   reference:'KNM-ER 1813 · Kenya',basis:'Micro-CT measurements and landmarks',
   finding:'The crown was lowered and the upper sides of the braincase narrowed. These edits follow the corrected virtual reconstruction. That study gives different proportions from earlier measurements taken directly on the damaged fossil.',
   metric:'Skull height relative to length',values:['71.1%','68.6%','65.5%'],
   limit:'The comparison uses the reconstructed height index in Table 2. The fossil preserves the cranium. The attached jaw remains an estimate.',
   links:[['Benazzi et al. · Virtual reconstruction of KNM-ER 1813','https://doi.org/10.1002/ajpa.22376']]
  },
  afarensis:{
   curves:[[0.1934,0.2459,0.2889,0.3184,0.3418,0.3568,0.3676,0.3742,0.3745,0.3691,0.358,0.3436,0.323,0.2896,0.2558],[0.2083,0.2567,0.2946,0.321,0.3431,0.358,0.3661,0.3703,0.3691,0.3605,0.3463,0.3301,0.3091,0.2749,0.2381],[0.2264,0.2628,0.2945,0.3204,0.3419,0.3589,0.3672,0.3695,0.3663,0.3545,0.3409,0.3236,0.3029,0.2733,0.2292]],
   values:['1.25%','0.44%','0%'],
   reference:'A.L. 444-2 · Ethiopia',basis:'CT-informed 3D reconstruction',
   finding:'The cheek arches extend farther outward and the back of the vault sits a little lower. The study combined fossil scans with a cast and restored missing regions. The outline reflects that reconstruction.',
   links:[['Strait · 3D model data for A.L. 444-2 and Sts 5','https://zenodo.org/records/6658313'],['Ledogar et al. · Reconstruction methods','https://pmc.ncbi.nlm.nih.gov/articles/PMC9198777/']]
  },
  africanus:{
   curves:[[0.273,0.321,0.3532,0.3793,0.403,0.4199,0.4296,0.4336,0.4363,0.436,0.4291,0.417,0.3999,0.3727,0.3378],[0.2801,0.3235,0.3495,0.3701,0.3886,0.4034,0.4138,0.4184,0.4211,0.4202,0.4116,0.3971,0.3778,0.3489,0.3116],[0.2927,0.3276,0.3541,0.3735,0.3845,0.3972,0.4096,0.4181,0.4198,0.4187,0.4075,0.3919,0.3722,0.3434,0.3028]],
   values:['1.88%','0.47%','0%'],
   reference:'Sts 5 · South Africa',basis:'CT-informed 3D reconstruction',
   finding:'The model now has a less prominent rear vault. The published reconstruction includes repairs and teeth from another individual, Sts 52. The comparison focuses on the braincase.',
   links:[['Strait · 3D model data for Sts 5 and A.L. 444-2','https://zenodo.org/records/6658313'],['Strait et al. · Reconstructing Sts 5','https://pmc.ncbi.nlm.nih.gov/articles/PMC2650119/']]
  },
  ramidus:{
   reference:'ARA-VP-6/500 · Ethiopia',basis:'Published micro-CT proportions',
   finding:'The area above the nose recedes a little more relative to the tooth row. The adjustment follows a published facial proportion. Ardi’s crushed skull had to be pieced together, and the original scan volume was unavailable.',
   metric:'Upper facial projection',values:['0.78','0.75','0.73'],
   limit:'This ratio compares the distance from the ear region to the bridge of the nose with the distance to the front of the upper jaw. The model uses approximate landmarks in side view. See Suwa et al., figure 4A.',
   links:[['Suwa et al. · Ardi’s skull and facial proportions','https://doi.org/10.1126/science.1175825']]
  }
}
for(const [i,s] of catalog.entries()){
  s.evidence=fossilStudy[s.id]
  const e=s.evidence
  if(i<=4)e.links.push(['Baab et al. · Comparative cranial landmarks','https://www.nature.com/articles/s41467-025-66381-9'])
  if(i>=2&&i<=4)e.links.push(['Ponce de León et al. · Endocast landmarks','https://doi.org/10.1126/science.aaz0032'])
  if(i===2||i===3)e.links.push(measurements)
  if(e.curves){
   e.metric='Mean difference in vault height'
   e.limit='The curves compare 15 points across the middle of the skull roof, from the forehead toward the back. The figures show the average gap from the reference as a percentage of skull length. These same points guided the edits. They cannot establish overall accuracy.'
  }
}

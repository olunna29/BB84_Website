/** Educational BB84 model. This models ideal polarization measurements plus
 * configurable channel loss and independent detector/channel bit flips. */
export type Basis = "rectilinear" | "diagonal";
export type EveMode = "none" | "random" | "fixed" | "partial";
export type Photon = { index:number; aliceBit:0|1; aliceBasis:Basis; eveIntercepted:boolean; eveBasis?:Basis; eveBit?:0|1; bobBasis:Basis; received:boolean; bobBit?:0|1; sifted:boolean; error?:boolean };
export type Settings = { count:number; seed:number; eve:EveMode; eveFraction:number; fixedBasis:Basis; distanceKm:number; detectorError:number; sampleFraction:number; qberThreshold:number };
export type Result = { photons:Photon[]; sifted:Photon[]; sample:Photon[]; key:Photon[]; qber:number|null; accepted:boolean; received:number; lossDb:number; theoreticalFullEveQber:number };

/** Small deterministic generator for repeatable lessons and unit tests. */
export function seededRandom(seed:number):()=>number {
  let state = seed >>> 0;
  return () => { state = (state + 0x6D2B79F5) >>> 0; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function simulate(settings:Settings):Result {
  const random=seededRandom(settings.seed), photons:Photon[]=[];
  // ITU-T G.652 typical link value near 1550 nm: 0.275 dB/km. This is fiber-only loss.
  const lossDb=settings.distanceKm*0.275;
  const receiveChance=Math.pow(10,-lossDb/10);
  for(let index=0; index<settings.count; index++) {
    const aliceBit=(random()<0.5?0:1) as 0|1;
    const aliceBasis=(random()<0.5?"rectilinear":"diagonal") as Basis;
    const bobBasis=(random()<0.5?"rectilinear":"diagonal") as Basis;
    const intercept=settings.eve!=="none" && random()< (settings.eve==="partial"?settings.eveFraction:settings.eveFraction);
    const eveBasis=intercept ? (settings.eve==="fixed"?settings.fixedBasis:(random()<0.5?"rectilinear":"diagonal")) : undefined;
    const received=random()<receiveChance;
    let eveBit:0|1|undefined;
    if(intercept) eveBit=(eveBasis===aliceBasis?aliceBit:(random()<0.5?0:1)) as 0|1;
    let bobBit:0|1|undefined;
    if(received) {
      if(intercept) bobBit=(bobBasis===eveBasis ? eveBit! : (random()<0.5?0:1)) as 0|1;
      else bobBit=(bobBasis===aliceBasis ? aliceBit : (random()<0.5?0:1)) as 0|1;
      if(random()<settings.detectorError) bobBit=(1-bobBit) as 0|1;
    }
    const sifted=received && aliceBasis===bobBasis;
    photons.push({index,aliceBit,aliceBasis,eveIntercepted:intercept,eveBasis,eveBit,bobBasis,received,bobBit,sifted,error:sifted?bobBit!==aliceBit:undefined});
  }
  const sifted=photons.filter(p=>p.sifted);
  // Publicly compare a random sample of sifted bits and remove that sample from the final key.
  const shuffled=[...sifted];
  // Fisher–Yates gives a deterministic unbiased sample without relying on the
  // browser/runtime-specific behavior of a random sort comparator.
  for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}
  const sampleCount=sifted.length ? Math.min(sifted.length,Math.max(1,Math.floor(sifted.length*settings.sampleFraction))) : 0;
  const sample=shuffled.slice(0,sampleCount), sampleIds=new Set(sample.map(p=>p.index));
  const errors=sample.filter(p=>p.error).length;
  const qber=sample.length?errors/sample.length:null;
  const accepted=qber!==null && qber<=settings.qberThreshold;
  return {photons,sifted,sample,key:sifted.filter(p=>!sampleIds.has(p.index)),qber,accepted,received:photons.filter(p=>p.received).length,lossDb,theoreticalFullEveQber:0.25};
}

export function bitsToBytes(bits:Photon[]):number[] { const out:number[]=[]; for(let i=0;i+7<bits.length;i+=8){let n=0;for(let j=0;j<8;j++)n=(n<<1)|(bits[i+j].aliceBit);out.push(n);} return out; }
export function xorMessage(message:string,keyBits:Photon[]):{cipherBits:string; recovered:string|null; enough:boolean} {
  const input=Array.from(new TextEncoder().encode(message)); const bits=input.flatMap(byte=>Array.from({length:8},(_,i)=>(byte>>(7-i))&1));
  if(keyBits.length<bits.length)return {cipherBits:"",recovered:null,enough:false};
  // Alice encrypts with her prepared bits; Bob decrypts with his measured bits.
  const encrypted=bits.map((bit,i)=>bit^keyBits[i].aliceBit); const decrypted=encrypted.map((bit,i)=>bit^(keyBits[i].bobBit??0));
  return {cipherBits:encrypted.join(""),recovered:new TextDecoder().decode(Uint8Array.from({length:decrypted.length/8},(_,i)=>decrypted.slice(i*8,i*8+8).reduce((n,b)=>(n<<1)|b,0))),enough:true};
}

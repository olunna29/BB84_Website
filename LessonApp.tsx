"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type ModuleInfo = { id: string; number: string; title: string; summary: string; time: string };
const modules: ModuleInfo[] = [
  { id: "encryption", number: "01", title: "Why encrypt?", summary: "Plaintext, ciphertext, keys, and the problem of sharing a secret.", time: "4 min" },
  { id: "methods", number: "02", title: "Three ways to lock a message", summary: "Caesar shifts, one-time pads, RSA, and the different jobs they do.", time: "6 min" },
  { id: "polarization", number: "03", title: "Light has a direction", summary: "See what polarization means and how a filter selects a direction.", time: "5 min" },
  { id: "malus", number: "04", title: "One photon at a time", summary: "Connect Malus’ law for a beam to probabilities for individual photons.", time: "5 min" },
  { id: "bases", number: "05", title: "Two questions, two bases", summary: "Compare the plus and diagonal bases and why the wrong one is uncertain.", time: "5 min" },
  { id: "protocol", number: "06", title: "Build a key with BB84", summary: "Walk through preparation, measurement, sifting, testing, and key cleanup.", time: "7 min" },
  { id: "security", number: "07", title: "Security and trade-offs", summary: "What an eavesdropper changes, what QKD cannot solve, and practical limits.", time: "5 min" },
  { id: "lab", number: "08", title: "Try the simulator", summary: "Change Eve, loss, and noise in the interactive lab.", time: "Open lab" },
];

const detail: Record<string, { lead: string; sections: { title: string; body: string }[]; goals: string[] }> = {
  encryption: {
    lead: "Encryption is a way to let someone with the right key turn a scrambled message back into something readable.",
    sections: [
      { title: "Start with a message", body: "A readable message is called plaintext. An encryption method combines the plaintext with a key and produces ciphertext. The recipient uses the matching key and a decryption method to recover the message." },
      { title: "The hard part is the key", body: "If Alice sends Bob the message and the key together, an eavesdropper can take both. The encryption method can be public; keeping the key secret is what matters. BB84 focuses on helping Alice and Bob establish a shared key and notice evidence that the quantum channel was disturbed." },
    ],
    goals: ["Plaintext is readable; ciphertext is scrambled.", "A key controls how the message is transformed.", "BB84 distributes a key. Another method still encrypts the message."],
  },
  methods: {
    lead: "Three examples show why “scramble it” is not enough: the key must be usable by the recipient and hard for others to recover.",
    sections: [
      { title: "Caesar cipher: a tiny key space", body: "Shift each letter by the same number of places: with shift 3, A becomes D and X wraps to A. There are only 25 useful shifts, so a computer can try them all. It is a teaching example, not modern security." },
      { title: "One-time pad: strong conditions", body: "Represent the message as bits and combine it with a truly random key of the same length using XOR. XOR is reversible: applying the same key again restores the message. Perfect secrecy requires a uniformly random key, kept secret and used once. Reusing a pad can expose relationships between messages. The remaining challenge is getting that long key to both people safely." },
      { title: "RSA: a different key arrangement", body: "RSA uses a public key that can be shared and a private key that is kept secret. Its security is based on the difficulty of factoring a product of very large primes on ordinary computers. Shor’s algorithm shows why a sufficiently capable fault-tolerant quantum computer could threaten RSA; when such machines will exist is uncertain. Post-quantum cryptography is designed to run on ordinary computers." },
      { title: "Where BB84 fits", body: "BB84 is not a replacement for RSA and it does not scramble the message. It is a way to establish a shared random key. Alice and Bob can use that key with symmetric encryption; a one-time pad is one option when the key is truly random, as long as the message, and never reused." },
    ],
    goals: ["Caesar illustrates substitution and brute force.", "A one-time pad needs a fresh, secret, truly random key.", "RSA protects information with public/private keys; BB84 solves key distribution instead."],
  },
  polarization: {
    lead: "Light travels forward, while its electric field oscillates sideways. Polarization describes the direction of that sideways oscillation.",
    sections: [
      { title: "Picture the wave", body: "The large drawing shows light moving to the right. The blue wave marks the electric field’s sideways motion. The little end-on view looks back along the beam: the arrow points in the polarization direction. A real light beam may contain many photons; unpolarized light has no single, stable direction shared by the whole beam." },
      { title: "What a polarizer does", body: "A polarizer has a transmission axis, shown as a line. It transmits the component aligned with that axis and absorbs or redirects the perpendicular component. For a beam whose polarization is at angle θ to the axis, the transmitted intensity is proportional to cos²θ." },
      { title: "The quantum idea behind a photon", body: "Quantum physics describes how matter and light behave at very small scales. The theory developed in the early 1900s as scientists studied phenomena that classical physics could not explain. Light energy comes in individual quanta called photons. Quantum theory predicts probabilities for measurement outcomes; BB84 uses a photon’s polarization state as a tiny physical carrier for one bit." },
      { title: "Complementarity: measurements ask questions", body: "A measuring device is set up to answer a particular question about a photon. A different, incompatible measurement can give a different kind of information. For the two BB84 bases, the wrong-basis result is unpredictable. This is the practical point of complementarity here: an eavesdropper cannot read every encoded bit without sometimes disturbing the state that Bob receives." },
    ],
    goals: ["The beam travels along one axis; the electric field oscillates across it.", "A polarizer’s line is its transmission direction.", "A filter changes the state of transmitted light; it is not just a window."],
  },
  malus: {
    lead: "Malus’ law describes the average brightness of many photons. For one photon, it predicts a probability; the detector still records a whole click or no click.",
    sections: [
      { title: "Rotate the analyzer", body: "For polarized light passing through an ideal analyzer, Iout = Iin × cos²(θ). At 0° the aligned beam passes; at 90° the crossed beam is blocked; at 45° half the intensity passes on average." },
      { title: "Now send individual photons", body: "A single photon is detected as one event. With a 45° mismatch, each photon has a 50% chance of transmission. Run many trials and the fraction of clicks approaches the probability. No photon arrives as “half a click.” Real detectors also have loss and noise, which the separate simulator can model." },
      { title: "Why a middle filter can help", body: "Two ideal filters crossed at 90° block a beam. Insert a third filter between them at 45°: the first pass leaves a 45°-polarized beam, then the final analyzer transmits half of that. The total is ½ × ½ = ¼ of the original intensity. The middle filter changes the state of the light that gets through." },
    ],
    goals: ["Use the angle between the incoming polarization and analyzer axis.", "For one photon, cos²θ is a probability, not a fractional particle.", "Repeated detections reveal the beam’s average intensity."],
  },
  bases: {
    lead: "A basis is the pair of possible answers a measurement can return. BB84 uses two pairs, rotated by 45° relative to each other.",
    sections: [
      { title: "The plus basis (+)", body: "The rectilinear basis uses horizontal and vertical states: 0° encodes bit 0; 90° encodes bit 1. Those two directions are perpendicular, so a measurement in this basis can distinguish them." },
      { title: "The diagonal basis (×)", body: "The diagonal basis uses 45° for bit 0 and 135° for bit 1. These directions are also perpendicular. The two bases are rotated 45° relative to each other, making them mutually unbiased: if a photon was prepared in one basis and measured in the other, either result has probability ½." },
      { title: "A useful precision", body: "The two states within each basis are 90° apart. The plus and diagonal basis axes are 45° apart. Keeping those facts separate is important: the 45° offset is what makes the wrong-basis result random for these ideal polarization states. A measurement in the wrong basis cannot reveal which of its two equally likely outcomes will occur." },
    ],
    goals: ["Within a basis: the two states are 90° apart.", "Between the plus and diagonal bases: the orientation is offset by 45°.", "Matching basis gives a predictable bit; mismatched basis gives a random bit."],
  },
  protocol: {
    lead: "Alice and Bob use the quantum channel to create correlated random bits, then a public conversation to decide which bits are useful.",
    sections: [
      { title: "Why the name BB84?", body: "The protocol is named for its creators, Charles Bennett and Gilles Brassard, and the year they introduced it: 1984. It became a landmark proposal for quantum key distribution (QKD), the family of methods that uses quantum states to help two parties establish a shared key." },
      { title: "Quantum channel and public channel", body: "Alice sends photons to Bob through a quantum channel. They also need an ordinary public channel to announce basis choices and compare a sample. That public channel must be authenticated so Eve cannot impersonate Alice or Bob. The bit values are not announced when they sift the key." },
      { title: "Sifting is not the end", body: "They keep only positions where their bases matched. Then they disclose a small random sample, compare results, and estimate the quantum bit error rate (QBER). The revealed sample is discarded. If the error estimate is too high, they abort." },
      { title: "From sifted bits to a usable key", body: "If the test passes, classical error correction reconciles small differences and privacy amplification shortens the key to reduce information Eve could have learned. A classroom simulation usually focuses on the earlier steps; it is not a complete security proof or a real key service." },
    ],
    goals: ["Alice chooses random bits and bases; Bob independently chooses bases.", "They publicly reveal bases, not the encoded bits.", "They test a sample, abort if needed, then use error correction and privacy amplification."],
  },
  security: {
    lead: "Quantum physics gives BB84 a way to detect disturbance, but it does not remove every risk or every engineering challenge.",
    sections: [
      { title: "What intercept-and-resend changes", body: "If Eve measures every photon in a randomly chosen BB84 basis and resends what she observed, she chooses the wrong basis half the time. For those intercepted photons, Bob’s matching-basis results are wrong half the time. That gives about 25% errors in the sifted key in the idealized full-attack case. Real noise and loss complicate the evidence." },
      { title: "The test can miss things", body: "Alice and Bob only inspect a sample. A small sample is uncertain: it can miss errors by chance. A QBER threshold is meaningful only alongside a defined security proof, assumptions, sample size, and post-processing. A teaching threshold is not a universal guarantee." },
      { title: "What QKD does not do", body: "QKD distributes shared keys; it does not encrypt messages on its own. It needs authenticated classical communication, specialized optical hardware, and careful defenses against detector and implementation flaws. It does not stop ordinary attacks such as stolen credentials, malware, impersonation, or denial of service. Photon loss limits practical distance and key rate; equipment, installation, and integration also add cost. Automation can help run key exchange, but it does not remove those requirements. Post-quantum cryptography offers a software-based alternative for many uses." },
    ],
    goals: ["Ideal full intercept-and-resend produces about 25% sifted-key errors.", "Passing a sample test is statistical evidence, not proof by itself.", "QKD needs authentication, secure implementation, and a separate encryption method."],
  },
  lab: {
    lead: "You have the pieces. Change the channel and Eve’s behavior, then inspect how sifting and the error estimate respond.",
    sections: [
      { title: "Try the controlled cases", body: "Start with a perfect channel and no Eve. Then use the full intercept-and-resend preset. Compare partial interception, distance loss, detector noise, and the finite sample. A finite run varies from the ideal expected rate." },
      { title: "Read the result carefully", body: "The lab is a simplified teaching simulation. It helps visualize the protocol and error trends; it is not a cryptographic implementation, does not create usable secure keys, and does not model every security assumption." },
      { title: "The big picture", body: "Encryption still needs a key. The one-time pad shows what a perfectly secret key can do; BB84 offers a physics-based way to share random key material and test for disturbance. Whether QKD is practical depends on the equipment, channel, security model, and cost." },
    ],
    goals: ["See how Eve’s basis choice affects Bob’s sifted bits.", "Separate channel loss from bit errors.", "Treat the displayed rates as illustrative simulation outputs."],
  },
};

export default function LessonApp() {
  const [activeId, setActiveId] = useState("encryption");
  const activeIndex = modules.findIndex((m) => m.id === activeId);
  const active = modules[activeIndex];
  const content = detail[activeId];
  const next = () => setActiveId(modules[Math.min(activeIndex + 1, modules.length - 1)].id);
  const previous = () => setActiveId(modules[Math.max(activeIndex - 1, 0)].id);

  return (
    <div className="lesson-shell">
      <section className="lesson-hero">
        <div className="lesson-hero-copy">
          <div className="eyebrow">POLARIZED SECRETS · AN INTERACTIVE FIELD GUIDE</div>
          <h1>How can light help two people share a secret?</h1>
          <p className="lead">Start with a locked message. Follow light through a measurement. Then use the BB84 protocol to see how Alice and Bob build a key and look for signs of interference.</p>
          <div className="lesson-hero-actions">
            <a href="#lesson-map" className="button">Choose a lesson <span aria-hidden="true">↓</span></a>
            <Link href="/lab" className="button secondary">Open the simulator lab ↗</Link>
          </div>
          <div className="lesson-meta"><span>8 short modules</span><span>·</span><span>No physics background needed</span><span>·</span><span>Interactive demonstrations</span></div>
        </div>
        <div className="hero-map" aria-label="Learning path from message to shared quantum key">
          <div className="hero-map-step"><span>01</span><b>Message</b><small>plaintext</small></div>
          <div className="hero-map-arrow" aria-hidden="true">→</div>
          <div className="hero-map-step"><span>02</span><b>Light</b><small>polarization</small></div>
          <div className="hero-map-arrow" aria-hidden="true">→</div>
          <div className="hero-map-step"><span>03</span><b>Shared key</b><small>BB84</small></div>
          <p>Alice sends states. Bob asks a basis question. They compare notes and keep the matching answers.</p>
        </div>
      </section>

      <section className="lesson-dashboard" id="lesson-map" aria-label="Lesson modules">
        <aside className="module-rail">
          <div className="module-rail-head"><span className="eyebrow">LESSON MAP</span><span className="module-count">8 modules</span></div>
          <div className="module-list">
            {modules.map((module, index) => (
              <button key={module.id} type="button" className={"module-choice" + (module.id === activeId ? " selected" : "")}
                aria-current={module.id === activeId ? "step" : undefined}
                onClick={() => setActiveId(module.id)}>
                <span className="module-number">{module.number}</span>
                <span className="module-choice-copy"><strong>{module.title}</strong><small>{module.time}</small></span>
                <span className="module-check" aria-hidden="true">{index < activeIndex ? "✓" : module.id === activeId ? "●" : ""}</span>
              </button>
            ))}
          </div>
          <div className="rail-links"><Link href="/references">Browse all references ↗</Link><Link href="/about">About this project ↗</Link></div>
        </aside>

        <article className="active-lesson" key={activeId}>
          <div className="active-lesson-top"><span className="eyebrow">MODULE {active.number} · {active.time.toUpperCase()}</span><span className="module-count">{activeIndex + 1} of {modules.length}</span></div>
          <label className="module-selectbar"><span>JUMP TO A MODULE</span><select aria-label="Choose a lesson module" value={activeId} onChange={(e) => setActiveId(e.target.value)}>{modules.map((module) => <option key={module.id} value={module.id}>{module.number} · {module.title}</option>)}</select></label>
          <h2 aria-live="polite" aria-atomic="true">{active.title}</h2>
          <p className="module-summary">{active.summary}</p>
          <p className="lesson-lead">{content.lead}</p>

          {activeId === "encryption" && <EncryptionVisual />}
          {activeId === "methods" && <KeyMethodsVisual />}
          {activeId === "polarization" && <PolarizationVisual />}
          {activeId === "malus" && <MalusDemo />}
          {activeId === "bases" && <BasesDemo />}
          {activeId === "protocol" && <ProtocolDemo />}
          {activeId === "security" && <SecurityVisual />}
          {activeId === "lab" && <LabVisual />}

          <div className="lesson-explanation">
            {content.sections.map((section) => <section key={section.title}><h3>{section.title}</h3><p>{section.body}</p></section>)}
          </div>
          <div className="takeaway-box"><div className="eyebrow">CHECK YOUR UNDERSTANDING</div><ul>{content.goals.map((goal) => <li key={goal}>{goal}</li>)}</ul></div>
          <div className="module-citations"><span>LEARN MORE</span>{citations(activeId).map((ref) => <Link key={ref.id} href={"/references#" + ref.id}>[{ref.label}]</Link>)}</div>
          <div className="lesson-pagination"><button className="button secondary" type="button" onClick={previous} disabled={activeIndex === 0}>← Previous module</button><button className="button" type="button" onClick={next} disabled={activeIndex === modules.length - 1}>Next module →</button></div>
        </article>
      </section>
      <footer className="lesson-bottom-links"><span>Finished the field guide?</span><Link className="button" href="/lab">Run the BB84 simulator →</Link><Link href="/references">References</Link><Link href="/about">About</Link></footer>
    </div>
  );
}

function citations(id: string) {
  const refs: Record<string, { id: string; label: string }[]> = {
    encryption: [{ id: "ibm", label: "IBM encryption overview" }, { id: "itif", label: "ITIF" }],
    methods: [{ id: "brit", label: "Britannica" }, { id: "otp", label: "One-time pad" }, { id: "register", label: "Russian code history" }, { id: "rsa", label: "RSA overview" }, { id: "nistpqc", label: "NIST" }],
    polarization: [{ id: "fiber", label: "OpenStax" }, { id: "nobel", label: "Quantum physics" }],
    malus: [{ id: "fiber", label: "OpenStax" }],
    bases: [{ id: "bb84", label: "Original BB84" }, { id: "reddy", label: "Protocol overview" }],
    protocol: [{ id: "bb84", label: "Original BB84" }, { id: "shorpreskill", label: "Security proof" }],
    security: [{ id: "shorpreskill", label: "Security proof" }, { id: "ukqkd", label: "QKD report" }, { id: "nistpqc", label: "NIST PQC" }],
    lab: [{ id: "bb84", label: "Original BB84" }, { id: "ukqkd", label: "QKD report" }],
  };
  return refs[id] || [];
}

function EncryptionVisual() {
  const [message, setMessage] = useState("MEET AT SIX");
  const [shift, setShift] = useState(3);
  const coded = message.toUpperCase().replace(/[A-Z]/g, (letter) => String.fromCharCode(((letter.charCodeAt(0) - 65 + shift) % 26) + 65));
  return <div className="visual-card encryption-visual">
    <div className="visual-card-head"><div><span className="eyebrow">THE ENCRYPTION LOOP</span><h3>Scramble with a key. Unscramble with the key.</h3></div><span className="visual-index">FIG. 01</span></div>
    <div className="message-flow"><div className="flow-person"><span className="person-icon">A</span><b>Alice</b><small>has a message</small></div><div className="flow-step"><span>plaintext</span><strong>{message.toUpperCase() || "…"}</strong></div><div className="flow-lock" aria-hidden="true">⇢</div><div className="flow-step encrypted"><span>ciphertext</span><strong>{coded || "…"}</strong></div><div className="flow-person"><span className="person-icon bob">B</span><b>Bob</b><small>uses the key</small></div></div>
    <div className="visual-controls"><label htmlFor="lesson-message">Try your own short message<input id="lesson-message" value={message} onChange={(e) => setMessage(e.target.value.slice(0, 16))} maxLength={16} /></label><label htmlFor="lesson-shift">Shared shift key: {shift}<input id="lesson-shift" type="range" min="1" max="25" value={shift} onChange={(e) => setShift(Number(e.target.value))} /></label></div>
    <p className="diagram-caption">This toy Caesar cipher uses a shift from 1 to 25. Its tiny key space makes it easy to crack by trying every key.</p>
  </div>;
}

function KeyMethodsVisual() {
  const [message, setMessage] = useState("HI");
  const [key, setKey] = useState("XM");
  const normalized = message.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 8);
  const pad = key.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 8);
  const bits = (text: string) => Array.from(text).map((c) => (c.charCodeAt(0) - 65).toString(2).padStart(5, "0"));
  const mBits = bits(normalized);
  const kBits = bits(pad);
  const equalLength = normalized.length > 0 && normalized.length === pad.length;
  const cipher = equalLength ? mBits.map((b, i) => (parseInt(b, 2) ^ parseInt(kBits[i], 2)).toString(2).padStart(5, "0")) : [];
  const decrypted = cipher.map((b, i) => (parseInt(b, 2) ^ parseInt(kBits[i], 2)).toString(2).padStart(5, "0"));
  return <div className="visual-card">
    <div className="visual-card-head"><div><span className="eyebrow">TWO KEY IDEAS</span><h3>A shared secret, or a public/private pair</h3></div><span className="visual-index">FIG. 02</span></div>
    <div className="key-types"><div><span className="key-type-icon">↔</span><strong>Symmetric</strong><p>Alice and Bob share the same secret key. Fast to use; they need a safe way to get that key to each other.</p></div><div><span className="key-type-icon">🔑</span><strong>Public-key</strong><p>A public key can be shared openly. A private key stays with its owner. RSA is a well-known example.</p></div></div>
    <div className="rsa-mini"><div><span className="eyebrow">RSA · A TINY FACTORING PUZZLE</span><p>Multiply two small primes to make a public number. For real RSA the numbers are enormously larger.</p></div><div className="rsa-equation"><span>17</span><i>×</i><span>19</span><i>→</i><strong>323</strong></div><div className="rsa-directions"><span>easy to multiply</span><span>hard to factor at real RSA sizes</span></div></div>
    <div className="xor-demo"><div className="eyebrow">TINY ONE-TIME-PAD BIT DEMO</div><div className="visual-controls">
      <label htmlFor="otp-plain">Message letters<input id="otp-plain" value={message} onChange={(e) => setMessage(e.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 8))} maxLength={8} /></label>
      <label htmlFor="otp-key">Key letters (same length)<input id="otp-key" value={key} onChange={(e) => setKey(e.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 8))} maxLength={8} /></label>
    </div><div className="xor-lines"><span>MESSAGE</span><code>{mBits.join(" ") || "—"}</code><span>KEY</span><code>{kBits.join(" ") || "—"}</code><span>CIPHERTEXT</span><code>{equalLength ? cipher.join(" ") : "Enter a message and key of equal length"}</code><span>DECRYPT WITH SAME KEY</span><code>{equalLength ? decrypted.join(" ") : "—"}</code></div>
    <p className="diagram-caption">For this illustration A=00000 through Z=11001. XOR flips a bit when the two inputs differ; applying the same key again restores the original bits. Real one-time-pad security also requires a uniformly random, secret, never-reused key.</p><p className="history-note"><b>Why “never reused” matters:</b> a historical account describes British codebreakers exploiting weaknesses in reused Russian codes. Reuse can leak patterns even when each message looks scrambled. <a href="/references#register">Read the history source ↗</a></p></div>
  </div>;
}

function PolarizationVisual() {
  const [angle, setAngle] = useState(45);
  return <div className="visual-card polarization-visual">
    <div className="visual-card-head"><div><span className="eyebrow">A SIDE VIEW + AN END-ON VIEW</span><h3>Light moves forward; its field moves sideways.</h3></div><span className="visual-index">FIG. 03</span></div>
    <div className="wave-layout">
      <svg className="wave-svg" viewBox="0 0 520 220" role="img" aria-label="A polarized light wave travelling to the right, with its electric field oscillating vertically">
        <defs><marker id="waveArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#66efdc" /></marker></defs>
        <line x1="44" y1="112" x2="470" y2="112" stroke="#66828a" strokeWidth="2" markerEnd="url(#waveArrow)" />
        <text x="434" y="136" fill="#9db3b5" fontSize="12">travel direction</text>
        <path d="M55 112 C75 65 95 65 115 112 S155 159 175 112 S215 65 235 112 S275 159 295 112 S335 65 355 112 S395 159 415 112" fill="none" stroke="#7baaff" strokeWidth="4" />
        <line x1="118" y1="112" x2="118" y2="56" stroke="#ffc875" strokeWidth="3" markerEnd="url(#waveArrow)" />
        <text x="72" y="46" fill="#ffc875" fontSize="13">electric field</text>
        <text x="55" y="198" fill="#9db3b5" fontSize="12">The wave oscillates in one plane: vertical polarization.</text>
      </svg>
      <div className="end-on-card"><span>LOOKING INTO THE BEAM</span><svg viewBox="0 0 180 180" role="img" aria-label={"Polarization arrow at " + angle + " degrees"}>
        <circle cx="90" cy="90" r="66" fill="#081519" stroke="#34505a" strokeWidth="2" />
        <line x1="90" y1="18" x2="90" y2="162" stroke="#39525b" strokeDasharray="4 5" /><line x1="18" y1="90" x2="162" y2="90" stroke="#39525b" strokeDasharray="4 5" />
        <line x1="90" y1="90" x2={90 + 58 * Math.cos(angle * Math.PI / 180)} y2={90 - 58 * Math.sin(angle * Math.PI / 180)} stroke="#66efdc" strokeWidth="5" strokeLinecap="round" />
        <circle cx="90" cy="90" r="5" fill="#66efdc" /><text x="144" y="84" fill="#b4c6c7" fontSize="12">0°</text><text x="94" y="26" fill="#b4c6c7" fontSize="12">90°</text>
      </svg><label htmlFor="wave-angle">Rotate the field: {angle}°<input id="wave-angle" type="range" min="0" max="180" value={angle} onChange={(e) => setAngle(Number(e.target.value))} /></label></div>
    </div>
    <div className="polarizer-strip"><span className="eyebrow">A POLARIZER’S TRANSMISSION AXIS</span><div className="polarizer-options">{[0, 45, 90, 135].map((a) => <div className="polarizer-option" key={a}><span className="polarizer-icon"><i style={{ transform: "rotate(" + a + "deg)" }} /></span><b>{a}°</b></div>)}</div></div>
    <p className="diagram-caption">The colored line marks the direction a polarizer allows through. An unpolarized beam contains many polarization directions; one ideal filter selects a direction from the light that passes.</p>
  </div>;
}

function MalusDemo() {
  const [incoming, setIncoming] = useState(45);
  const [analyzer, setAnalyzer] = useState(0);
  const [shots, setShots] = useState<number[]>([]);
  const probability = Math.cos((incoming - analyzer) * Math.PI / 180) ** 2;
  const transmit = () => setShots(Array.from({ length: 48 }, () => Math.random() < probability ? 1 : 0));
  const received = shots.reduce((sum, value) => sum + value, 0);
  return <div className="visual-card">
    <div className="visual-card-head"><div><span className="eyebrow">MALUS’ LAW · SINGLE-PHOTON VIEW</span><h3>A photon clicks whole. Probability describes many clicks.</h3></div><span className="visual-index">FIG. 04</span></div>
    <div className="malus-diagram">
      <div className="mini-beam"><span className="beam-label">incoming state</span><i style={{ transform: "rotate(" + incoming + "deg)" }} /><small>{incoming}°</small></div>
      <div className="diagram-arrow">→</div>
      <div className="mini-analyzer"><span className="beam-label">analyzer axis</span><i style={{ transform: "rotate(" + analyzer + "deg)" }} /><small>{analyzer}°</small></div>
      <div className="diagram-arrow">→</div><div className="probability-card"><span>transmission chance</span><strong>{Math.round(probability * 100)}%</strong><div className="probability-track"><i style={{ width: (probability * 100) + "%" }} /></div></div>
    </div>
    <div className="visual-controls two-controls"><label htmlFor="photon-incoming">Photon’s polarization: {incoming}°<input id="photon-incoming" type="range" min="0" max="180" step="1" value={incoming} onChange={(e) => setIncoming(Number(e.target.value))} /></label><label htmlFor="photon-analyzer">Polarizer axis: {analyzer}°<input id="photon-analyzer" type="range" min="0" max="180" step="1" value={analyzer} onChange={(e) => setAnalyzer(Number(e.target.value))} /></label></div>
    <div className="photon-sampler"><div className="sampler-heading"><div><b>48 individual photon attempts</b><small>{shots.length ? received + " detected · " + (48 - received) + " not transmitted" : "Run a batch to see whole-particle outcomes"}</small></div><button type="button" className="button secondary" onClick={transmit}>Send 48 photons</button></div><div className="photon-dots" aria-label="Photon detection outcomes">{shots.map((value, i) => <span key={i} className={value ? "detected" : ""} title={value ? "Detected" : "Not transmitted"} />)}</div></div>
    <p className="formula-band"><span>Malus’ law for a beam</span><strong>Iout / Iin = cos²(θ)</strong><span>for one photon, the same cos²(θ) is the transmission probability.</span></p>
  </div>;
}

function BasesDemo() {
  const [prepared, setPrepared] = useState<"plus0" | "plus1" | "cross0" | "cross1">("plus0");
  const [measureBasis, setMeasureBasis] = useState("plus");
  const encoded = { plus0: { bit: "0", angle: 0, basis: "+" }, plus1: { bit: "1", angle: 90, basis: "+" }, cross0: { bit: "0", angle: 45, basis: "×" }, cross1: { bit: "1", angle: 135, basis: "×" } }[prepared];
  const match = (encoded.basis === "+" && measureBasis === "plus") || (encoded.basis === "×" && measureBasis === "cross");
  return <div className="visual-card">
    <div className="visual-card-head"><div><span className="eyebrow">TWO MUTUALLY UNBIASED BASES</span><h3>Choose a photon. Choose the question Bob asks.</h3></div><span className="visual-index">FIG. 05</span></div>
    <div className="basis-wheel">
      {[{ label: "+ basis", angle: 0, bit: "0" }, { label: "+ basis", angle: 90, bit: "1" }, { label: "× basis", angle: 45, bit: "0" }, { label: "× basis", angle: 135, bit: "1" }].map((state) => <div className="basis-state" key={state.label + state.angle}><span className="basis-axis"><i style={{ transform: "rotate(" + state.angle + "deg)" }} /></span><b>{state.angle}°</b><small>{state.label} · bit {state.bit}</small></div>)}
    </div>
    <div className="visual-controls basis-controls"><label htmlFor="basis-prepared">Alice prepares<select id="basis-prepared" value={prepared} onChange={(e) => setPrepared(e.target.value as "plus0" | "plus1" | "cross0" | "cross1")}><option value="plus0">+ basis · bit 0 · 0°</option><option value="plus1">+ basis · bit 1 · 90°</option><option value="cross0">× basis · bit 0 · 45°</option><option value="cross1">× basis · bit 1 · 135°</option></select></label><label htmlFor="basis-measure">Bob measures in<select id="basis-measure" value={measureBasis} onChange={(e) => setMeasureBasis(e.target.value)}><option value="plus">+ basis · 0° / 90°</option><option value="cross">× basis · 45° / 135°</option></select></label></div>
    <div className={"measurement-outcome " + (match ? "certain" : "uncertain")}><span className="outcome-icon">{match ? "✓" : "½"}</span><div><b>{match ? "Matching basis: Bob gets bit " + encoded.bit + " with certainty (ideal model)." : "Wrong basis: Bob gets 0 or 1 with equal probability."}</b><small>{match ? "This is why Alice and Bob keep positions where their basis choices match." : "The wrong-basis measurement does not reveal Alice’s bit. The result is unpredictable even though the photon was prepared in a definite state."}</small></div></div>
    <p className="diagram-caption"><b>Keep the angles straight:</b> states within either basis are 90° apart. The two basis directions are offset by 45°.</p>
  </div>;
}

type Photon = { aBit: number; aBasis: number; eveBasis: number | null; eveBit: number | null; bBasis: number; bBit: number; sampleToken: number };
function randomBit() { return crypto.getRandomValues(new Uint8Array(1))[0] & 1; }
function makeRound(intercept: boolean): Photon[] {
  return Array.from({ length: 12 }, () => {
    const aBit = randomBit(), aBasis = randomBit(), bBasis = randomBit();
    const eveBasis = intercept ? randomBit() : null;
    const eveBit = intercept ? (eveBasis === aBasis ? aBit : randomBit()) : null;
    const sentBit = intercept ? eveBit as number : aBit;
    const sentBasis = intercept ? eveBasis as number : aBasis;
    const bBit = bBasis === sentBasis ? sentBit : randomBit();
    return { aBit, aBasis, eveBasis, eveBit, bBasis, bBit, sampleToken: crypto.getRandomValues(new Uint8Array(1))[0] };
  });
}
const basisLabel = (basis: number | null) => basis === null ? "—" : basis ? "×" : "+";
function ProtocolDemo() {
  const [intercept, setIntercept] = useState(false);
  const [round, setRound] = useState<Photon[] | null>(null);
  const [stage, setStage] = useState(0);
  const sifted = useMemo(() => round ? round.map((p, i) => ({ ...p, i })).filter((p) => p.aBasis === p.bBasis) : [], [round]);
  const chosenSample = sifted.filter((p) => p.sampleToken < 64);
  const sample = sifted.length && !chosenSample.length ? [sifted[0]] : chosenSample;
  const errors = sample.filter((p) => p.aBit !== p.bBit).length;
  return <div className="visual-card protocol-visual">
    <div className="visual-card-head"><div><span className="eyebrow">A SMALL ROUND OF BB84</span><h3>Follow the basis choices and the bits they keep.</h3></div><span className="visual-index">FIG. 06</span></div>
    <div className="protocol-actions"><label className="switch-label"><input type="checkbox" checked={intercept} onChange={(e) => setIntercept(e.target.checked)} /> Eve intercepts every photon</label><button className="button" type="button" onClick={() => { setRound(makeRound(intercept)); setStage(0); }}>Run a new round</button></div>
    <div className="protocol-progress">{["Alice prepares", "Photons travel", "Bob measures", "Compare bases", "Test a sample", "Finish the key"].map((label, i) => <button type="button" key={label} className={stage === i ? "current" : stage > i ? "past" : ""} onClick={() => setStage(i)}><span>{i + 1}</span>{label}</button>)}</div>
    {!round ? <div className="protocol-empty"><div className="photon-mark">↗</div><b>Run a round to see the photons</b><p>Each row represents one photon. Alice’s bit and basis are random; Bob’s basis is chosen independently.</p></div> : <>
      <p className="protocol-explainer">{[
        "Alice chooses a random bit and a random basis for each photon. The polarization encodes the bit.",
        intercept ? "Eve measures each photon in a random basis and sends a replacement state to Bob. A wrong guess can change the state." : "The photons travel to Bob. Eve is not intercepting this round.",
        "Bob measures each photon in a random basis. If his basis matches the state sent, the ideal measurement gives that state’s bit.",
        "They announce bases publicly. Matching positions are kept; mismatches are discarded. The bit values stay private.",
        "They compare a small sample of sifted bits to estimate QBER. The sample bits are revealed and then discarded.",
        "If the estimate is acceptable, additional error correction and privacy amplification are needed before a secure key can be used.",
      ][stage]}</p>
      <div className="protocol-table-wrap"><table className="protocol-table"><thead><tr><th>Photon</th><th>Alice bit</th><th>Alice basis</th>{stage >= 1 && intercept && <><th>Eve basis</th><th>Eve result</th></>}{stage >= 2 && <><th>Bob basis</th><th>Bob result</th></>}{stage >= 3 && <th>Decision</th>}{stage >= 4 && <th>Sample?</th>}</tr></thead><tbody>{round.map((p, i) => { const matched = p.aBasis === p.bBasis; const inSample = matched && sample.some((s) => s.i === i); return <tr key={i} className={stage >= 3 && matched ? "kept-row" : ""}><th>{String(i + 1).padStart(2, "0")}</th><td>{p.aBit}</td><td>{basisLabel(p.aBasis)}</td>{stage >= 1 && intercept && <><td>{basisLabel(p.eveBasis)}</td><td>{p.eveBit}</td></>}{stage >= 2 && <><td>{basisLabel(p.bBasis)}</td><td>{p.bBit}</td></>}{stage >= 3 && <td>{matched ? "Keep" : "Discard"}</td>}{stage >= 4 && matched && <td>{inSample ? <span className="sample-mark">Reveal, then discard</span> : "Keep private"}</td>}</tr>; })}</tbody></table></div>
      {stage >= 4 && <div className="measurement-outcome"><span className="outcome-icon">{errors}</span><div><b>Sample check: {errors} error{errors === 1 ? "" : "s"} in {sample.length} revealed bit{sample.length === 1 ? "" : "s"}{sample.length ? " (" + Math.round(errors / sample.length * 100) + "%)" : ""}</b><small>This little random sample is only an illustration. Real security analysis accounts for statistical uncertainty and includes further post-processing.</small></div></div>}
    </>}
    <div className="protocol-controls"><button type="button" className="button secondary" onClick={() => setStage(Math.max(0, stage - 1))} disabled={!round || stage === 0}>← Previous step</button><span>STEP {stage + 1} / 6</span><button type="button" className="button secondary" onClick={() => setStage(Math.min(5, stage + 1))} disabled={!round || stage === 5}>Next step →</button></div>
  </div>;
}

function SecurityVisual() {
  return <div className="visual-card security-visual">
    <div className="visual-card-head"><div><span className="eyebrow">IDEAL INTERCEPT-AND-RESEND</span><h3>Wrong measurement basis means disturbance.</h3></div><span className="visual-index">FIG. 07</span></div>
    <div className="attack-chain"><div><span>01</span><b>Alice prepares</b><small>random basis</small></div><i>→</i><div className="eve-node"><span>02</span><b>Eve measures</b><small>random basis</small></div><i>→</i><div><span>03</span><b>Bob measures</b><small>random basis</small></div></div>
    <div className="error-count"><div className="error-stat"><strong>½</strong><span>chance Eve picks the wrong basis</span></div><div className="error-multiply">×</div><div className="error-stat"><strong>½</strong><span>chance Bob’s sifted result is wrong then</span></div><div className="error-equals">≈</div><div className="error-stat highlight"><strong>25%</strong><span>expected sifted-key error from a full attack</span></div></div>
    <p className="diagram-caption">This expected value assumes ideal equipment and a full intercept-and-resend attack on every photon. A finite sample varies. Loss, detector flaws, and implementation details need separate analysis.</p>
  </div>;
}

function LabVisual() {
  return <div className="visual-card lab-visual">
    <div className="eyebrow">NEXT: EXPERIMENT WITH THE ASSUMPTIONS</div><h3>Change one thing at a time.</h3>
    <div className="lab-starters"><div><b>01 · Perfect channel</b><p>No Eve, no added noise. The sifted bits should agree.</p></div><div><b>02 · Eve intercepts all</b><p>Compare the measured error with the ideal 25% expectation.</p></div><div><b>03 · Add distance or noise</b><p>Separate missing photons from wrong measurement outcomes.</p></div></div>
    <Link className="button" href="/lab">Open the Simulator Lab ↗</Link>
  </div>;
}

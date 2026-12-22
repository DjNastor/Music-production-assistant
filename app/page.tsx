"use client";

import Image from "next/image";
import {
  Activity,
  AudioLines,
  ArrowUpRight,
  Mail,
  BookOpenText,
  Bot,
  Check,
  ChevronDown,
  ChevronRight,
  CircleGauge,
  Clock3,
  Command,
  Disc3,
  Download,
  FileAudio,
  FolderKanban,
  Gauge,
  Headphones,
  Home,
  Keyboard,
  Library,
  Menu,
  MoreHorizontal,
  Music2,
  Plus,
  Radio,
  Search,
  Send,
  Settings2,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Upload,
  WandSparkles,
  X,
  Zap,
} from "lucide-react";
import {
  ChangeEvent,
  FormEvent,
  KeyboardEvent as ReactKeyboardEvent,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { PatternDesk } from "./components/PatternDesk";
import { RecordConsole } from "./components/RecordConsole";
import { ProjectContext } from "./components/studioTypes";

type IconType = typeof Home;
type Message = { id: number; role: "assistant" | "user"; text: string };
type QueueTask = {
  id: number;
  title: string;
  detail: string;
  time: string;
  status: "processing" | "complete" | "waiting";
};

const primaryNav: { label: string; icon: IconType }[] = [
  { label: "Home", icon: Home },
  { label: "Studio", icon: SlidersHorizontal },
  { label: "Projects", icon: FolderKanban },
  { label: "Library", icon: Library },
];

const creationNav: { label: string; icon: IconType }[] = [
  { label: "AI Assistant", icon: Bot },
  { label: "Lyrics", icon: BookOpenText },
  { label: "Prompts", icon: WandSparkles },
  { label: "Reference", icon: Headphones },
  { label: "Mastering", icon: CircleGauge },
];

const projectContexts: ProjectContext[] = [
  { title: "Find A Way", parent: "Digital Retro", genre: "Afro House", bpm: "120", musicalKey: "A minor", duration: "05:20", analysisAvailable: true },
  { title: "Faces", parent: "Latest single · 19 Jun 2026", genre: "Catalog context", bpm: "—", musicalKey: "—", duration: "—", analysisAvailable: false },
  { title: "Digital Retro", parent: "2026 album", genre: "Album context", bpm: "—", musicalKey: "—", duration: "—", analysisAvailable: false },
  { title: "TAHOE", parent: "Catalog project", genre: "Studio context", bpm: "—", musicalKey: "—", duration: "—", analysisAvailable: false },
];

const releases = [
  { title: "Faces", artist: "DJ Nastor", date: "19 JUN 2026", cat: "TPM 026", art: "art-faces", tracks: ["Faces (Original Mix)", "Faces (Dub Mix)"], project: "Faces", status: "OUT NOW" },
  { title: "Find A Way", artist: "DJ Nastor", date: "07 MAY 2026", cat: "TPM 025", art: "art-retro", tracks: ["Find A Way (Extended Mix)", "Find A Way (Dub Version)"], project: "Find A Way", status: "FEATURED" },
  { title: "Digital Retro", artist: "DJ Nastor", date: "22 FEB 2026", cat: "TPM 024", art: "art-tahoe", tracks: ["Digital Retro", "After The Rain", "Memory Lane"], project: "Digital Retro", status: "ALBUM" },
];

const roster = [
  { name: "DJ Nastor", role: "Founder · Producer", note: "Afro House / Organic House" },
  { name: "Tahoe Studios", role: "Production house", note: "Sound design · Engineering" },
  { name: "Phushi Plan Music", role: "Publishing partner", note: "Independent electronic music" },
];

const labelNews = [
  { date: "24 JUN 2026", title: "Faces enters the summer rotation", copy: "A percussion-led cut for long nights and open-air systems." },
  { date: "12 JUN 2026", title: "Inside the Tahoe room", copy: "Notes on space, swing, and building movement without overfilling the mix." },
  { date: "07 MAY 2026", title: "Find A Way — now playing", copy: "The featured single from the Digital Retro sessions is live across platforms." },
];



const quickActions = [
  { title: "Finish MP3 idea", copy: "Upload rough bounce → full production plan", icon: FileAudio },
  { title: "Remix a song", copy: "Upload full track → respectful remix plan", icon: Radio },
  { title: "Open FLP session", copy: "Audit FLP → open FL Studio Web", icon: FolderKanban },
  { title: "Build version pack", copy: "Export full, DJ, radio and stemz", icon: AudioLines },
];

const productionIntelligence = [
  { title: "Idea to finished record", status: "MP3 / WAV intake", copy: "Analyze a phone note, loop, beat bounce, or demo; detect tempo/key/section intent; suggest missing drums, bass, chords, vocals, transitions, and mix fixes." },
  { title: "Remix assistant", status: "Respect original", copy: "Map the source song, keep the strongest hook, rebuild rhythm and arrangement in Nastor's lane, then propose club, radio, dub, instrumental, and alternate energy versions." },
  { title: "FLP / DAW project brain", status: "FL Studio first", copy: "Accept FLP or zipped sessions, inventory tracks/plugins/samples, flag missing files, read arrangement markers, return a producer task list, then open FL Studio Web for hands-on edits." },
  { title: "Version generator", status: "Release pack", copy: "Plan full mix, extended DJ mix, radio edit, dub, instrumental, acapella, clean, short social cut, loop pack, and stemz with loudness/export targets." },
  { title: "Stemz intelligence", status: "Grouped delivery", copy: "Separate or organize drums, bass, music, vocals, FX, and master references; name files cleanly for remixers, labels, DJs, and engineers." },
  { title: "Next-level producer", status: "Creative decisions", copy: "Tell Nastor what to add, remove, automate, humanize, arrange, re-record, sidechain, widen, mute, or export next — not just describe the song." },
];

const deliveryVersions = [
  { name: "Full version", target: "Streaming / label master", length: "4:30–6:30", note: "Complete intro, theme, break, peak and outro." },
  { name: "DJ extended", target: "Club mixing", length: "5:30–8:00", note: "Longer intro/outro, cleaner phrase starts, beat-friendly transitions." },
  { name: "Radio edit", target: "Radio / playlist", length: "2:45–3:30", note: "Fast hook entry, shorter break, strong ending." },
  { name: "Dub / instrumental", target: "DJs / sync", length: "Track dependent", note: "Less vocal, more groove, usable for sets and licensing." },
  { name: "Stemz", target: "Remix / mix engineer", length: "Matched to master", note: "Drums, bass, music, vocal, FX and reference master." },
];


const userFlowInputs = [
  { type: "MP3 idea", accepts: "MP3 / WAV / voice note", output: "Finished production plan", prompt: "Upload a rough bounce and ask: finish this into a full Nastor record." },
  { type: "Full song", accepts: "Master / demo / reference", output: "Remix map + stemz", prompt: "Upload a full track and ask: create respectful remix versions." },
  { type: "FLP project", accepts: ".flp / zipped project / samples", output: "Session audit", prompt: "Upload the FLP zip and ask: find missing parts and next production moves." },
  { type: "Stems", accepts: "Drums / bass / music / vocal / FX", output: "Mix and version pack", prompt: "Upload stems and ask: build full, DJ, radio and dub versions." },
];

const userFlowSteps = [
  { step: "01", title: "Drop the source", detail: "Choose MP3 idea, full song, FLP zip, stems or remix reference. The assistant creates a project session and keeps the original safe." },
  { step: "02", title: "Analyze the music", detail: "Detect tempo, key, sections, energy, groove, loudness, hook moments, missing files, plugin risks and stem groups." },
  { step: "03", title: "Choose the mission", detail: "Finish idea, remix song, continue production, audit FLP, clean mix, separate stemz, or build a release pack." },
  { step: "04", title: "Get producer decisions", detail: "Receive exact next moves: add bass, remove percussion, extend intro, shorten break, automate FX, rework hook, fix low-end or export stems." },
  { step: "05", title: "Generate versions", detail: "Create full version, DJ extended, radio edit, dub, instrumental, acapella/clean if available, social cut and grouped stemz." },
  { step: "06", title: "Deliver release pack", detail: "Download masters, previews, stemz, remix notes, FLP handoff notes, metadata and a version manifest for labels/DJs." },
];

const userFlowOutputs = ["Production brief", "Arrangement map", "Remix plan", "FLP audit", "Mix notes", "Stemz zip", "DJ extended", "Radio edit", "Master checklist"];


const backendModules = [
  { name: "Upload + asset vault", role: "Accept MP3/WAV/ZIP/FLP/stems, store originals, create previews, track ownership and project versions.", stack: "S3/R2 storage · signed URLs · Postgres" },
  { name: "Audio analysis worker", role: "Detect BPM, key, sections, loudness, phase, transients, groove density, hooks and mix risks.", stack: "Python DSP · librosa/Essentia · queue jobs" },
  { name: "Stem separation", role: "Split full songs into vocal, drums, bass, music and FX groups for remixing and stemz packs.", stack: "Demucs/MDX style service · GPU worker" },
  { name: "FLP project reader", role: "Inventory FL Studio projects, zipped samples, plugins, mixer routing, playlist structure and missing files.", stack: "FLP parser · ZIP scanner · plugin manifest" },
  { name: "Production brain API", role: "Turn analysis into decisions: what to add, remove, arrange, humanize, mix, master and export next.", stack: "LLM orchestration · Nastor DNA profile · prompt tools" },
  { name: "Render + export farm", role: "Generate full, DJ, radio, dub, instrumental, preview MP3 and grouped stemz delivery packages.", stack: "DAW/render workers · FFmpeg · loudness targets" },
];

const backendFlow = [
  "Upload song idea, full song, FLP zip, stems or remix source.",
  "Create immutable asset record and low-resolution preview.",
  "Run audio/FLP analysis workers and store structured metadata.",
  "Build a Nastor production brief with risks, missing parts and next moves.",
  "Create editable tasks: finish, remix, arrange, mix, master or version pack.",
  "Render/export deliverables and save every version with stemz and notes.",
];

const backendMilestones = [
  { phase: "MVP 1", scope: "Upload MP3/WAV, analyze BPM/key/sections/loudness, produce a production plan and version checklist." },
  { phase: "MVP 2", scope: "Add stem separation, remix planning, grouped stemz export naming and DJ/radio edit instructions." },
  { phase: "MVP 3", scope: "Add FLP zip intake, session audit, missing sample report, plugin list and handoff notes." },
  { phase: "MVP 4", scope: "Connect render workers for real audio exports, previews, masters and version packs." },
];

const backendRoadmap = [
  { phase: "01", title: "Ingest", stack: "Upload API · Object storage · Job queue", copy: "Accept MP3, WAV, ZIP, FLP, MIDI and stem folders. Store originals safely, create a session id, then queue analysis jobs instead of blocking the browser." },
  { phase: "02", title: "Audio analysis", stack: "BPM/key · sections · loudness · groove", copy: "Extract tempo, key, downbeats, sections, energy curve, headroom, LUFS, stereo correlation, transients, and likely hook moments from full songs or ideas." },
  { phase: "03", title: "DAW project audit", stack: "FLP parser · ZIP scanner · plugin/sample manifest", copy: "For FL Studio projects, read or request exported project bones, MIDI, stems, plugin list, sample paths and routing notes; flag missing assets and risky plugins." },
  { phase: "04", title: "Production brain", stack: "LLM planner · Nastor DNA · arrangement rules", copy: "Turn analysis into producer decisions: what to add, remove, replay, automate, mix, extend, shorten, mute, stem, or export next." },
  { phase: "05", title: "Generation engines", stack: "Stem separation · remix generation · render workers", copy: "Connect audio engines for stem separation, beat reconstruction, idea continuation, alternate versions, previews and final render jobs." },
  { phase: "06", title: "Delivery", stack: "Version builder · Mastering · Export manifests", copy: "Render full, DJ extended, radio edit, dub, instrumental, clean, social cut and stemz with naming, metadata, loudness targets and downloadable zip packs." },
];

const backendGuards = [
  "Only remix or transform songs Nastor owns, licenses, or has permission to use.",
  "Never overwrite an uploaded FLP; create suggested changes, bounced previews, or a new project package.",
  "Keep original audio, generated versions, stems, logs and prompts tied to a project id.",
  "Separate creative planning from final rendering so every expensive job can be reviewed first.",
];

const implementationTickets = [
  { lane: "API", title: "Create upload sessions", detail: "POST /api/projects + POST /api/assets/sign-upload for MP3, WAV, FLP, ZIP, MIDI and stems." },
  { lane: "API", title: "Start production jobs", detail: "POST /api/jobs/analyze, /api/jobs/stems, /api/jobs/remix-plan, /api/jobs/export-pack." },
  { lane: "DB", title: "Project schema", detail: "projects, assets, analyses, jobs, versions, stems, rights_checks, flp_audits and export_manifests." },
  { lane: "QUEUE", title: "Async worker events", detail: "asset.uploaded → analyze.audio → plan.production → separate.stems → render.versions → notify.ready." },
  { lane: "WORKER", title: "Audio analysis worker", detail: "Extract BPM, key, downbeats, sections, LUFS, stereo, transients, hook candidates and groove density." },
  { lane: "WORKER", title: "FLP audit worker", detail: "Read zipped project contents, sample paths, plugin names, project bones, MIDI exports and missing assets." },
  { lane: "AI", title: "Nastor planner tools", detail: "Ground LLM prompts in analysis JSON, Nastor DNA, user mission, rights status and requested output pack." },
  { lane: "EXPORT", title: "Release pack builder", detail: "Create full, DJ extended, radio edit, dub, instrumental, previews, stemz zip and manifest.json." },
];

const storageLayout = [
  "projects/{projectId}/source/original.ext",
  "projects/{projectId}/preview/waveform.json",
  "projects/{projectId}/analysis/audio.json",
  "projects/{projectId}/flp/audit.json",
  "projects/{projectId}/stems/{group}.wav",
  "projects/{projectId}/exports/{versionName}/master.wav",
  "projects/{projectId}/exports/{versionName}/preview.mp3",
  "projects/{projectId}/exports/manifest.json",
];

const launchTemplates = [
  { name: "Afro House", meta: "120 BPM · A MIN", cue: "Build an Afro House foundation with patient low end, organic percussion, and a clear eight-bar question-and-answer phrase." },
  { name: "Amapiano", meta: "112 BPM · F# MIN", cue: "Sketch an Amapiano groove with a restrained log drum, open piano space, and a lift into bar seven." },
  { name: "Hip-Hop", meta: "92 BPM · D MIN", cue: "Start a Hip-Hop pocket with swung drums, one memorable sample gesture, and space for a vocal lead." },
];

const navContext: Record<string, { eyebrow: string; title: string; copy: string }> = {
  Home: { eyebrow: "Production assistant", title: "Take every Nastor idea to the next level.", copy: "Start from a beat, MP3 idea, full song or FLP session, then guide remixing, finishing, arrangement, mixing, stemz and release-ready versions." },
  Studio: { eyebrow: "Active session · Tahoe Studios", title: "Listen like an engineer.", copy: "Shape the energy curve first. Mix decisions become easier when every section has a clear job." },
  Projects: { eyebrow: "Catalog desk", title: "One artist. Several rooms.", copy: "Move between DJ Nastor, Tahoe Studios, Phushi Plan Music, and Lukulu Recordings without losing the session thread." },
  Library: { eyebrow: "Source library", title: "Keep the palette intentional.", copy: "References, stems, notes, and production context stay close to the active record." },
  "AI Assistant": { eyebrow: "Copilot channel", title: "Ask the session what to do next.", copy: "The assistant should understand MP3 ideas, full songs, remix briefs, FLP projects, stems, versions and delivery targets." },
  Lyrics: { eyebrow: "Writing channel", title: "Leave room for the line.", copy: "Build concise vocal ideas around the groove instead of filling every open bar." },
  Prompts: { eyebrow: "Direction deck", title: "Describe movement, not genre tags.", copy: "Turn tension, texture, and club intention into production-ready prompts." },
  Reference: { eyebrow: "Reference monitor", title: "Compare with purpose.", copy: "Focus on structure, low-end behavior, and perceived energy—not imitation." },
  Mastering: { eyebrow: "Delivery chain", title: "Prepare the record to travel.", copy: "Review dynamics, translation, and export intent before the mix leaves the room." },
};

const assistantReplies = [
  "Nastor DNA read: keep the four kick anchors steady, then make the shaker and log-drum answer each other. If this came from an MP3 idea, map sections, choose the strongest 8 bars, then build intro, break, peak and outro around that pocket.",
  "For a remix, protect the hook first. Then rebuild drums, bass and arrangement in Nastor's lane: 120 BPM Afro/organic pulse, controlled ghost notes, strong negative space, and a DJ-friendly extended intro/outro.",
  "For an FLP/project upload, the assistant should inventory channels, plugins, samples, routing and arrangement markers; then return missing files, mix risks, stem groups, and the next five production decisions.",
  "Version pack plan: full master, DJ extended, radio edit, dub/instrumental, acapella if vocals exist, clean edit if needed, short social cut, and grouped stemz for drums, bass, music, vocals and FX.",
  "The style-fit move is restraint. Leave the bass phrase short, widen only the air/texture layer, and keep kick, bass, and lead vocal information on the centre rail with roughly -6 dB headroom.",
];

const initialQueue: QueueTask[] = [
  { id: 1, title: "Find A Way reference map", detail: "Structure and tonal balance · local analysis", time: "01:18", status: "processing" },
  { id: 2, title: "Digital Retro stemz", detail: "Drums, bass, music, vocal, FX groups", time: "18:42", status: "complete" },
  { id: 3, title: "MP3 idea finisher", detail: "Arrangement, missing parts and mix decisions", time: "Ready", status: "waiting" },
  { id: 4, title: "Version pack preview", detail: "Full, DJ, radio, dub and instrumental", time: "Queued", status: "waiting" },
];

function NastorMark() {
  return <Image className="brand-icon" src="/brand/nastor-waveform-mark.svg" width={40} height={40} alt="Nastor Studio" priority />;
}

const Sidebar = memo(function Sidebar({ active, onChange, onShortcut, onProfile, mobile = false, onClose }: { active: string; onChange: (label: string) => void; onShortcut: () => void; onProfile: () => void; mobile?: boolean; onClose?: () => void }) {
  const renderItem = ({ label, icon: Icon }: { label: string; icon: IconType }) => (
    <button className={`nav-item ${active === label ? "active" : ""}`} onClick={() => { onChange(label); onClose?.(); }} aria-current={active === label ? "page" : undefined} key={label}>
      <Icon size={17} strokeWidth={1.7} />
      <span>{label}</span>
      {label === "AI Assistant" && <span className="nav-signal" />}
    </button>
  );

  return (
    <aside className={`sidebar ${mobile ? "sidebar-mobile" : ""}`} aria-label="Studio navigation">
      <div className="brand-row">
        <Image className="brand-lockup" src="/brand/nastor-studio-logo.svg" width={166} height={40} alt="Nastor Music Production Assistant Studio" priority />
        <NastorMark />
        {mobile && <button className="icon-button close-drawer" aria-label="Close navigation" onClick={onClose}><X size={19} /></button>}
      </div>
      <div className="rail-status"><span><i /> Room online</span><small>TAHOE · ZA</small></div>
      <nav className="nav-block" aria-label="Primary">{primaryNav.map(renderItem)}</nav>
      <div className="nav-divider" />
      <p className="nav-label">Production</p>
      <nav className="nav-block" aria-label="Production tools">{creationNav.map(renderItem)}</nav>
      <div className="sidebar-spacer" />
      <button className="shortcut-note" onClick={onShortcut}><Keyboard size={16} /><span>Shortcuts</span><kbd>?</kbd></button>
      <button className="profile-button" aria-label="Open profile settings" onClick={onProfile}>
        <Image className="avatar" src="/brand/dj-nastor-avatar.jpg" width={40} height={40} alt="Illustrated portrait of DJ Nastor" />
        <span className="profile-copy"><strong>DJ Nastor</strong><small>Producer · engineer</small></span>
        <Settings2 size={16} />
      </button>
    </aside>
  );
});

function Briefing({ activeNav }: { context: { eyebrow: string; title: string; copy: string }; activeNav: string }) {
  return (
    <section className="briefing clean-briefing" aria-labelledby="briefing-title">
      <div className="briefing-copy">
        <span className="section-kicker">{activeNav === "Home" ? "CONTROL ROOM" : activeNav.toUpperCase()}</span>
        <h1 id="briefing-title">Nastor Studio</h1>
        <p>Upload. Arrange. Export.</p>
        <div className="ecosystem-tape" aria-label="Creative ecosystem"><span>120 BPM</span><span>A MIN</span><span>STEMZ</span><span>RADIO / DJ</span></div>
      </div>
      <div className="briefing-portrait">
        <Image src="/brand/nastor-studio-logo.svg" fill priority sizes="(max-width: 760px) 100vw, 380px" alt="Nastor Music Production Assistant Studio" />
      </div>
    </section>
  );
}

function LaunchRail({ onLaunch, onOpenStudio }: { onLaunch: (cue: string, name: string) => void; onOpenStudio: () => void }) {
  const steps = [1,0,0,0,1,0,1,0,1,0,0,1,1,0,1,0];
  return <section className="launch-rail" aria-labelledby="launch-title">
    <div className="launch-copy"><span className="launch-badge"><i /> Browser sketch · local prototype</span><h2 id="launch-title">Start with the next <em>eight bars.</em></h2><p>Choose a direction and Nastor turns it into a focused production brief. Build the idea in your DAW, then return for arrangement, mix, and delivery guidance.</p><div className="launch-actions">{launchTemplates.map((item) => <button key={item.name} onClick={() => onLaunch(item.cue, item.name)}><span>{item.name}</span><small>{item.meta}</small><ChevronRight size={15} /></button>)}</div></div>
    <div className="launch-machine" aria-label="Eight-bar groove preview"><header><span>NASTOR / LAUNCH RAIL</span><button onClick={onOpenStudio}>Open FL Studio Web <ArrowUpRight size={13} /></button></header><div className="rail-readout"><strong>8 BAR IDEA</strong><span>120.00</span><span>A MIN</span><span>4 / 4</span></div><div className="step-grid" aria-hidden="true">{steps.map((active,index) => <i key={index} className={`${active ? "active" : ""} ${index % 4 === 0 ? "bar" : ""}`} />)}</div><div className="signal-lanes" aria-hidden="true"><div><span>KICK</span><b style={{width:"86%"}} /></div><div><span>PERC</span><b style={{width:"68%"}} /></div><div><span>VOICE</span><b style={{width:"43%"}} /></div></div><footer><span><i /> READY FOR DIRECTION</span><small>FL Studio Web · DAW handoff</small></footer></div>
  </section>;
}

const FLStudioHandoff = memo(function FLStudioHandoff({ onAsk }: { onAsk: (prompt: string) => void }) {
  const checklist = [
    { label: "Session audit", detail: "Confirm BPM, key, arrangement markers, missing samples and risky plugins before the DAW opens." },
    { label: "Stemz ready", detail: "Group drums, bass, music, vocal and FX so exports are useful for remix, mix and label delivery." },
    { label: "Next five moves", detail: "Decide what to add, remove, automate, humanize and bounce before touching the project." },
  ];
  return (
    <section className="fl-handoff" aria-labelledby="fl-handoff-title">
      <div>
        <span className="section-kicker">FL Studio Web handoff</span>
        <h2 id="fl-handoff-title">Prep the FLP before opening the DAW.</h2>
        <p>Audit the project first, then launch FL Studio Web with a focused checklist instead of guessing inside the session.</p>
      </div>
      <div className="fl-handoff-grid">
        {checklist.map((item) => <article key={item.label}><Check size={14} /><strong>{item.label}</strong><p>{item.detail}</p></article>)}
      </div>
      <div className="fl-handoff-actions">
        <button onClick={() => onAsk("Create an FL Studio Web handoff checklist for this FLP: verify tempo/key, samples, plugins, playlist markers, mixer routing, stem groups, mix risks and the next five production decisions before opening https://fl.studio/app/studio.")}>Load checklist <Sparkles size={14} /></button>
        <a href="https://fl.studio/app/studio" target="_blank" rel="noreferrer">Open FL Studio Web <ArrowUpRight size={14} /></a>
      </div>
    </section>
  );
});

const UploadReleaseFlow = memo(function UploadReleaseFlow({ onAsk, onExport }: { onAsk: (prompt: string) => void; onExport: () => void }) {
  return (
    <section className="user-flow-panel" aria-labelledby="user-flow-title">
      <header>
        <div>
          <span className="section-kicker">User flow · upload to release</span>
          <h2 id="user-flow-title">One path for every Nastor session.</h2>
          <p>Whether the source is an MP3 idea, FLP project, full song, remix reference or stemz, the assistant should guide the same clear route: ingest, analyze, decide, produce, version and deliver.</p>
        </div>
        <button onClick={() => onAsk("Create the exact user journey for uploading an MP3, FLP, remix source or stems, including screens, states, errors, progress messages, outputs and download actions.")}>Map UX states <ArrowUpRight size={15} /></button>
      </header>
      <div className="flow-input-grid">
        {userFlowInputs.map((input) => <button key={input.type} onClick={() => onAsk(`${input.type} user flow: ${input.prompt} Include upload requirements, analysis steps, production decisions and final exports.`)}><span>{input.accepts}</span><strong>{input.type}</strong><small>{input.output}</small></button>)}
      </div>
      <ol className="flow-steps">
        {userFlowSteps.map((item) => <li key={item.step}><span>{item.step}</span><strong>{item.title}</strong><p>{item.detail}</p></li>)}
      </ol>
      <div className="flow-output-strip">
        <div><span className="section-kicker">Outputs</span><strong>What Nastor gets back</strong></div>
        <div>{userFlowOutputs.map((output) => <em key={output}>{output}</em>)}</div>
        <button onClick={onExport}>Open delivery options <Download size={15} /></button>
      </div>
    </section>
  );
});

const BackendPlan = memo(function BackendPlan({ onAsk }: { onAsk: (prompt: string) => void }) {
  return <section className="backend-plan" aria-labelledby="backend-plan-title"><header><div><span className="section-kicker">Real backend plan · build path</span><h2 id="backend-plan-title">Make the assistant actually produce.</h2><p>The prototype needs a backend that can ingest audio and DAW projects, analyze them, queue heavy jobs, run generation engines, and deliver release packs without pretending the browser can do everything alone.</p></div><button onClick={() => onAsk("Turn this backend roadmap into implementation tickets: upload API, storage, queue, analysis workers, FLP audit, stem separation, remix/version generation, mastering/export and permissions.")}>Create build tickets <Command size={15} /></button></header><div className="backend-grid">{backendRoadmap.map((step) => <article key={step.phase}><span>{step.phase}</span><strong>{step.title}</strong><small>{step.stack}</small><p>{step.copy}</p></article>)}</div><div className="backend-guards"><strong>Safety and rights rules</strong><ul>{backendGuards.map((guard) => <li key={guard}>{guard}</li>)}</ul></div></section>;
});

const BuildTickets = memo(function BuildTickets({ onAsk }: { onAsk: (prompt: string) => void }) {
  return (
    <section className="build-tickets" aria-labelledby="build-tickets-title">
      <header>
        <span className="section-kicker">Implementation tickets · backend sprint</span>
        <h2 id="build-tickets-title">Turn the roadmap into engineering work.</h2>
        <p>These are the first concrete tickets for making uploads, analysis, FLP audits, stemz, remix planning and release-pack exports real.</p>
      </header>
      <div className="ticket-grid">
        {implementationTickets.map((ticket) => <button key={`${ticket.lane}-${ticket.title}`} onClick={() => onAsk(`Write the implementation spec for ${ticket.lane}: ${ticket.title}. Include endpoint/schema/worker steps, errors, status states and tests. Details: ${ticket.detail}`)}><span>{ticket.lane}</span><strong>{ticket.title}</strong><p>{ticket.detail}</p></button>)}
      </div>
      <div className="storage-map">
        <div><span className="section-kicker">Asset layout</span><strong>Every generated file needs a predictable path.</strong></div>
        <code>{storageLayout.join("\n")}</code>
      </div>
    </section>
  );
});

const ProductionBrain = memo(function ProductionBrain({ onAsk, onExport }: { onAsk: (prompt: string) => void; onExport: () => void }) {
  return (
    <section className="production-brain" aria-labelledby="production-brain-title">
      <header>
        <div>
          <span className="section-kicker">Production intelligence · roadmap active</span>
          <h2 id="production-brain-title">From rough idea to release pack.</h2>
          <p>Nastor can use this assistant as a producer brain: feed it an MP3 idea, a full song, remix reference, FLP project or stems, then ask for concrete next moves and release-ready versions.</p>
        </div>
        <button onClick={() => onAsk("Build a complete production plan from my next uploaded idea: analyze tempo/key, strongest hook, missing parts, arrangement, remix options, mix problems, stemz and version pack.")}>Plan next upload <Sparkles size={15} /></button>
      </header>
      <div className="brain-grid">
        {productionIntelligence.map((item) => <button key={item.title} onClick={() => onAsk(`${item.title}: ${item.copy} Give Nastor a practical workflow, required inputs, decisions to make, and output versions.`)}><span>{item.status}</span><strong>{item.title}</strong><p>{item.copy}</p><ChevronRight size={15} /></button>)}
      </div>
      <div className="version-strip">
        <div><span className="section-kicker">Version outputs</span><strong>Generate many useful versions, not one bounce.</strong></div>
        <ul>{deliveryVersions.map((version) => <li key={version.name}><strong>{version.name}</strong><span>{version.target}</span><small>{version.length} · {version.note}</small></li>)}</ul>
        <button onClick={onExport}>Open export pack <Download size={15} /></button>
      </div>
    </section>
  );
});

const SimpleHome = memo(function SimpleHome({ project, activeNav, onUpload, onReference, onCopilot, onExport }: { project: ProjectContext; activeNav: string; onUpload: () => void; onReference: () => void; onCopilot: () => void; onExport: () => void }) {
  const focusCards = [
    { title: "Upload source", copy: "Start with an MP3, WAV, FLP package, stems or remix reference.", action: onUpload, icon: Upload },
    { title: "Reference music", copy: "Compare the track with your local library, Traxsource, Beatport and Splice ideas.", action: onReference, icon: Headphones },
    { title: "Ask Copilot", copy: "Get the next production decision without opening every tool.", action: onCopilot, icon: Sparkles },
  ];
  return (
    <section className="simple-home" aria-labelledby="simple-home-title">
      <div className="simple-hero">
        <span className="section-kicker">{activeNav === "Home" ? "Start here" : activeNav}</span>
        <h1 id="simple-home-title">One clear next move.</h1>
        <p>Keep the studio focused: upload the source, choose the mission, get producer decisions, then export the right versions.</p>
        <div className="simple-actions">
          <button onClick={onUpload}><Upload size={17} /> Start project</button>
          <button onClick={onCopilot}><Sparkles size={17} /> Ask Copilot</button>
        </div>
      </div>
      <aside className="simple-project" aria-label="Current project">
        <span>Current project</span>
        <strong>{project.title}</strong>
        <dl>
          <div><dt>BPM</dt><dd>{project.bpm}</dd></div>
          <div><dt>Key</dt><dd>{project.musicalKey}</dd></div>
          <div><dt>Goal</dt><dd>Release pack</dd></div>
        </dl>
        <button onClick={onExport}>Open export options <ChevronRight size={15} /></button>
      </aside>
      <div className="simple-card-grid">
        {focusCards.map(({ title, copy, action, icon: Icon }) => <button key={title} onClick={action} className="simple-card"><Icon size={19} /><span><strong>{title}</strong><small>{copy}</small></span><ChevronRight size={16} /></button>)}
      </div>
    </section>
  );
});

const Copilot = memo(function Copilot({ project, messages, value, setValue, onSubmit, onSuggestion, onOptions, onAttach, attachedFile, mobile, onClose }: { project: ProjectContext; messages: Message[]; value: string; setValue: (value: string) => void; onSubmit: (event: FormEvent) => void; onSuggestion: (text: string) => void; onOptions: () => void; onAttach: (event: ChangeEvent<HTMLInputElement>) => void; attachedFile: string; mobile?: boolean; onClose?: () => void }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [messages]);
  const handleComposerKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); }
  };
  return (
    <aside className={`copilot ${mobile ? "copilot-mobile" : ""}`} aria-label="Nastor Copilot">
      <header className="copilot-header">
        <div className="copilot-identity"><Image src="/brand/nastor-copilot-mark.svg" width={38} height={38} alt="Nastor Copilot" /><div><strong>Nastor Copilot</strong><span><i /> Context: {project.title}</span></div></div>
        {mobile ? <button className="icon-button" aria-label="Close Copilot" onClick={onClose}><X size={19} /></button> : <button className="icon-button" aria-label="Copilot options" onClick={onOptions}><MoreHorizontal size={19} /></button>}
      </header>
      <div className="copilot-context"><span>{project.genre.toUpperCase()}</span><span>{project.analysisAvailable ? "ARRANGEMENT" : "CATALOG"}</span><span>{project.musicalKey.toUpperCase()}</span></div>
      <div className="context-strip"><span>READY</span><p>Finish, remix, stemz, export.</p></div>
      <div className="message-list" ref={scrollRef} aria-live="polite">
        {messages.map((message) => <div key={message.id} className={`message ${message.role}`}>{message.role === "assistant" && <span className="message-mark"><NastorMark /></span>}<div><span className="message-author">{message.role === "assistant" ? "COPILOT" : "YOU"}</span><p>{message.text}</p></div></div>)}
      </div>
      <div className="suggestion-row" aria-label="Suggested prompts">{["Finish this MP3", "Remix version", "Make stemz", "Radio edit"].map((text) => <button key={text} onClick={() => onSuggestion(text)}>{text}</button>)}</div>
      <form className="composer" onSubmit={onSubmit}>
        <label className="sr-only" htmlFor={mobile ? "mobile-copilot-input" : "copilot-input"}>Message Nastor Copilot</label>
        <textarea id={mobile ? "mobile-copilot-input" : "copilot-input"} rows={3} placeholder={`Ask about ${project.title}…`} value={value} onChange={(event) => setValue(event.target.value)} onKeyDown={handleComposerKeyDown} />
        <input ref={fileRef} className="sr-only" type="file" accept="audio/*,.flp,.fst,.zip,.als,.logicx,.mid,.midi" onChange={onAttach} />
        <div><button type="button" className="attach-button" aria-label="Attach project context" onClick={() => fileRef.current?.click()}><Plus size={18} /></button><span title={attachedFile || undefined}>{attachedFile || "Attach local context"}</span><button type="submit" className="send-button" disabled={!value.trim()} aria-label="Send message"><Send size={17} /></button></div>
      </form>
      <p className="copilot-disclaimer">Prototype UI: real audio rendering, FLP editing, stem separation and remix generation require the backend services mapped below.</p>
    </aside>
  );
});

export default function StudioPage() {
  const [activeNav, setActiveNav] = useState("Home");
  const [activeProject, setActiveProject] = useState("Find A Way");
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [commandIndex, setCommandIndex] = useState(0);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportPreset, setExportPreset] = useState("Release pack · Full + DJ + Radio");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [demoEmail, setDemoEmail] = useState("");
  const [demoLink, setDemoLink] = useState("");
  const [collaboratorCount, setCollaboratorCount] = useState(0);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [mobileCopilot, setMobileCopilot] = useState(false);
  const [attachedFile, setAttachedFile] = useState("");
  const [queue, setQueue] = useState<QueueTask[]>(initialQueue);
  const [hideCompleted, setHideCompleted] = useState(false);
  const [toast, setToast] = useState("");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, role: "assistant", text: "Drop an idea. I’ll shape the next move." },
    { id: 2, role: "assistant", text: "Finish, remix, stemz, export." },
  ]);

  const spaceBlockedRef = useRef(false);
  useEffect(() => {
    spaceBlockedRef.current = commandOpen || exportOpen || inviteOpen || shortcutsOpen;
  }, [commandOpen, exportOpen, inviteOpen, shortcutsOpen]);

  const context = navContext[activeNav] ?? navContext.Home;
  const project = useMemo(
    () => projectContexts.find((item) => item.title === activeProject) ?? projectContexts[0],
    [activeProject]
  );
  const commandItems = useMemo(
    () => [...primaryNav, ...creationNav].filter(({ label }) => label.toLowerCase().includes(commandQuery.toLowerCase())),
    [commandQuery]
  );
  const visibleQueue = useMemo(
    () => (hideCompleted ? queue.filter((task) => task.status !== "complete") : queue),
    [hideCompleted, queue]
  );

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping = target?.matches("input, textarea, [contenteditable='true']") ?? false;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setCommandIndex(0); setCommandOpen(true); }
      if (!isTyping && event.key === "?") { event.preventDefault(); setShortcutsOpen(true); }
      if (event.key === "Escape") { setCommandOpen(false); setExportOpen(false); setInviteOpen(false); setShortcutsOpen(false); setMobileNav(false); setMobileCopilot(false); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const submitDemo = useCallback((event: FormEvent) => {
    event.preventDefault();
    if (!demoEmail.trim() || !demoEmail.includes("@") || !demoLink.trim()) {
      setToast("Add a valid email and private listening link");
      return;
    }
    setDemoEmail("");
    setDemoLink("");
    setToast("Demo received — the label team will review it");
  }, [demoEmail, demoLink]);

  const selectProject = useCallback((title: string) => {
    setActiveProject(title);
    setToast(`${title} context loaded`);
  }, []);

  const returnToFindAWay = useCallback(() => {
    selectProject("Find A Way");
  }, [selectProject]);

  const openMobileCopilotIfNarrow = useCallback(() => {
    if (window.matchMedia("(max-width: 1160px)").matches) setMobileCopilot(true);
  }, []);

  const loadIntoCopilot = useCallback((prompt: string, label = "Loaded into Copilot", switchNav = false) => {
    setInput(prompt);
    if (switchNav) setActiveNav("AI Assistant");
    openMobileCopilotIfNarrow();
    setToast(label);
  }, [openMobileCopilotIfNarrow]);

  const handleAsk = useCallback((prompt: string) => {
    loadIntoCopilot(prompt, "Loaded into Copilot", true);
  }, [loadIntoCopilot]);

  const handleFLHandoffAsk = useCallback((prompt: string) => {
    loadIntoCopilot(prompt, "FL Studio handoff loaded into Copilot", true);
  }, [loadIntoCopilot]);

  const handleSectionOptions = useCallback((sectionName: string) => {
    setToast(`${sectionName} controls selected`);
  }, []);

  const runQuickAction = useCallback((title: string) => {
    const prompts: Record<string, string> = {
      "Finish MP3 idea": `Take an MP3 idea for ${activeProject} to the next level: detect tempo/key, choose the strongest 8 bars, write missing parts, arrangement, mix notes and final version outputs.`,
      "Remix a song": "Create a remix workflow: protect the hook, rebuild drums/bass in Nastor style, map sections, choose what to remove, and plan full/DJ/radio/dub versions.",
      "Open FLP session": `Explain how to inspect an FLP project before opening FL Studio Web (https://fl.studio/app/studio): channels, samples, plugins, routing, markers, missing files, mix issues, stem groups and the next five production decisions.`,
      "Build version pack": "Plan exports for full version, DJ extended, radio edit, dub, instrumental, acapella if available, clean edit, social cut and grouped stemz.",
    };
    loadIntoCopilot(prompts[title] ?? title, `${title} loaded into Copilot`, false);
  }, [activeProject, loadIntoCopilot]);

  const handleUploadAction = useCallback(() => {
    runQuickAction("Finish MP3 idea");
  }, [runQuickAction]);

  const handleReferenceAction = useCallback(() => {
    setActiveNav("Reference");
    loadIntoCopilot(
      "Build a focused Afro House reference plan using my local library, Traxsource, Beatport and Splice. Keep it original and practical.",
      "Reference plan loaded into Copilot",
      false
    );
  }, [loadIntoCopilot]);

  const handleCopilotAction = useCallback(() => {
    setActiveNav("AI Assistant");
    setInput("What is the single best next production move for this project?");
    openMobileCopilotIfNarrow();
  }, [openMobileCopilotIfNarrow]);

  const openExport = useCallback(() => setExportOpen(true), []);
  const openShortcuts = useCallback(() => setShortcutsOpen(true), []);
  const openShortcutsFromMobile = useCallback(() => { setMobileNav(false); setShortcutsOpen(true); }, []);
  const closeMobileNav = useCallback(() => setMobileNav(false), []);
  const closeMobileCopilot = useCallback(() => setMobileCopilot(false), []);
  const notifyLocalProfile = useCallback(() => setToast("Account connection is not enabled in this local demo"), []);
  const notifyCopilotOptions = useCallback(() => setToast("Copilot is using local project and section context"), []);

  const sendMessage = useCallback((event: FormEvent) => {
    event.preventDefault();
    const text = input.trim();
    if (!text) return;
    setMessages((current) => [...current, { id: Date.now(), role: "user", text }, { id: Date.now() + 1, role: "assistant", text: assistantReplies[current.length % assistantReplies.length] }]);
    setInput("");
  }, [input]);

  const chooseCommand = useCallback((label: string) => { setActiveNav(label); setCommandOpen(false); setCommandQuery(""); setToast(`${label} workspace opened`); }, []);
  const navigateTo = useCallback((label: string) => { setActiveNav(label); setToast(`${label} workspace opened`); }, []);

  const shareProject = useCallback(async () => {
    const url = `${window.location.origin}${window.location.pathname}?project=${encodeURIComponent(activeProject)}`;
    try {
      await navigator.clipboard.writeText(url);
      setToast("Project link copied to clipboard");
    } catch {
      window.prompt("Copy this project link:", url);
      setToast("Project link ready to copy");
    }
  }, [activeProject]);

  const inviteCollaborator = useCallback((event: FormEvent) => {
    event.preventDefault();
    const email = inviteEmail.trim();
    if (!email || !email.includes("@")) { setToast("Enter a valid collaborator email"); return; }
    setCollaboratorCount((count) => count + 1);
    setInviteEmail("");
    setInviteOpen(false);
    setToast(`Local invite prepared for ${email}`);
  }, [inviteEmail]);

  const attachProjectFile = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setAttachedFile(file.name);
    setToast(`${file.name} ready for production intelligence`);
    event.target.value = "";
  }, []);

  const addExportToQueue = useCallback(() => {
    setQueue((tasks) => [{ id: Date.now(), title: `${activeProject} export`, detail: `${exportPreset} · local mock`, time: "Queued", status: "waiting" }, ...tasks]);
    setExportOpen(false);
    setToast(`${exportPreset} added to the queue`);
  }, [activeProject, exportPreset]);

  const handleCommandKeyDown = useCallback((event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (!commandItems.length) return;
    if (event.key === "ArrowDown") { event.preventDefault(); setCommandIndex((index) => (index + 1) % commandItems.length); }
    if (event.key === "ArrowUp") { event.preventDefault(); setCommandIndex((index) => (index - 1 + commandItems.length) % commandItems.length); }
    if (event.key === "Enter") { event.preventDefault(); chooseCommand(commandItems[commandIndex]?.label ?? commandItems[0].label); }
  }, [chooseCommand, commandIndex, commandItems]);

  return (
    <main className="app-shell">
      <Sidebar active={activeNav} onChange={navigateTo} onShortcut={openShortcuts} onProfile={notifyLocalProfile} />
      <section className="workspace">
        <header className="topbar">
          <div className="topbar-left"><button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileNav(true)}><Menu size={21} /></button><div className="breadcrumbs"><span>CONTROL ROOM</span><ChevronRight size={14} /><strong>{activeProject}</strong><span className="autosave"><i /> Saved locally</span></div></div>
          <div className="topbar-actions">
            <button className="command-trigger" onClick={() => { setCommandIndex(0); setCommandOpen(true); }}><Search size={16} /><span>Search tools</span><kbd>Ctrl K</kbd></button>
            <button className="icon-button share-button" aria-label="Copy project link" onClick={shareProject}><Share2 size={18} /></button>
            <button className="invite-button" onClick={() => setInviteOpen(true)}><Plus size={16} /> Invite{collaboratorCount ? ` · ${collaboratorCount}` : ""}</button>
            <button className="export-button" onClick={openExport}><Download size={16} /> Export<ChevronDown size={15} /></button>
          </div>
        </header>

        <div className="canvas-scroll">
          <div className="canvas-inner">
            <SimpleHome project={project} activeNav={activeNav} onUpload={handleUploadAction} onReference={handleReferenceAction} onCopilot={handleCopilotAction} onExport={openExport} />

            <section className="queue simple-queue panel-shell" aria-labelledby="queue-title">
              <div className="section-heading compact"><div><span className="section-kicker">Queue</span><h2 id="queue-title">Recent jobs</h2></div><button className={`filter-button ${hideCompleted ? "active" : ""}`} aria-label={hideCompleted ? "Show completed tasks" : "Hide completed tasks"} aria-pressed={hideCompleted} onClick={() => setHideCompleted((value) => !value)}>{hideCompleted ? "ALL" : "ACTIVE"}</button></div>
              <div className="queue-list">{visibleQueue.slice(0, 3).map((task) => { const QueueIcon = task.status === "processing" ? Activity : task.status === "complete" ? Check : Clock3; const label = task.status === "processing" ? "Live" : task.status === "complete" ? "Done" : "Wait"; return <div className="queue-row" key={task.id}><span className={`queue-icon ${task.status}`}><QueueIcon size={16} /></span><span className="queue-copy"><strong>{task.title}</strong><small>{task.detail}</small></span><span className={`status-tag ${task.status}`}>{label}</span></div>; })}{!visibleQueue.length && <div className="queue-empty"><Check size={20} /><span>No active tasks.</span></div>}</div>
            </section>

            <details className="studio-tools">
              <summary>Show studio tools</summary>
              <RecordConsole project={project} spaceBlockedRef={spaceBlockedRef} onSectionOptions={handleSectionOptions} onReturn={returnToFindAWay} />
              <FLStudioHandoff onAsk={handleFLHandoffAsk} />
              <PatternDesk onAsk={handleAsk} />
            </details>

            <details className="deep-mode">
              <summary>Deep mode</summary>
              <ProductionBrain onAsk={handleAsk} onExport={openExport} />
              <UploadReleaseFlow onAsk={handleAsk} onExport={openExport} />
              <BackendPlan onAsk={handleAsk} />
              <BuildTickets onAsk={handleAsk} />
            </details>

          </div>
        </div>
      </section>

      <Copilot project={project} messages={messages} value={input} setValue={setInput} onSubmit={sendMessage} onSuggestion={setInput} onOptions={notifyCopilotOptions} onAttach={attachProjectFile} attachedFile={attachedFile} />
      <button className="mobile-copilot-trigger" aria-label="Open Nastor Copilot" onClick={() => setMobileCopilot(true)}><Sparkles size={18} /><span>Copilot</span><i /></button>

      {mobileNav && <div className="overlay mobile-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setMobileNav(false); }}><Sidebar active={activeNav} onChange={navigateTo} onShortcut={openShortcutsFromMobile} onProfile={notifyLocalProfile} mobile onClose={closeMobileNav} /></div>}
      {mobileCopilot && <div className="overlay mobile-overlay copilot-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setMobileCopilot(false); }}><Copilot project={project} messages={messages} value={input} setValue={setInput} onSubmit={sendMessage} onSuggestion={setInput} onOptions={notifyCopilotOptions} onAttach={attachProjectFile} attachedFile={attachedFile} mobile onClose={closeMobileCopilot} /></div>}

      {commandOpen && <div className="overlay dialog-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCommandOpen(false); }}><section className="command-dialog" role="dialog" aria-modal="true" aria-labelledby="command-title"><h2 id="command-title" className="sr-only">Command palette</h2><div className="command-input"><Search size={19} /><label className="sr-only" htmlFor="command-search">Search commands</label><input id="command-search" autoFocus placeholder="Jump to a studio tool…" value={commandQuery} onChange={(event) => { setCommandQuery(event.target.value); setCommandIndex(0); }} onKeyDown={handleCommandKeyDown} aria-activedescendant={commandItems[commandIndex] ? `command-${commandItems[commandIndex].label.replaceAll(" ", "-")}` : undefined} /><kbd>ESC</kbd></div><div className="command-results"><span className="command-group-label">Studio tools</span>{commandItems.map(({ label, icon: Icon }, index) => <button id={`command-${label.replaceAll(" ", "-")}`} key={label} className={commandIndex === index ? "active" : ""} onMouseEnter={() => setCommandIndex(index)} onClick={() => chooseCommand(label)}><Icon size={18} /><span>{label}</span><small>Open workspace</small><ChevronRight size={15} /></button>)}{!commandItems.length && <p className="empty-command">No matching studio command.</p>}</div><footer><span><Command size={14} />K to open</span><span>↑↓ to navigate</span><span>Enter to select</span></footer></section></div>}

      {exportOpen && <div className="overlay dialog-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setExportOpen(false); }}><section className="export-dialog" role="dialog" aria-modal="true" aria-labelledby="export-title"><header><div><span className="section-kicker">Local delivery</span><h2 id="export-title">Export project</h2></div><button className="icon-button" aria-label="Close export dialog" onClick={() => setExportOpen(false)}><X size={19} /></button></header><p>Choose a mock export preset for <strong>{activeProject}</strong>. No audio will be rendered.</p><div className="preset-list" role="radiogroup" aria-label="Export preset">{[{ name: "Release pack · Full + DJ + Radio", sub: "Main master, extended club mix and short edit", icon: Disc3 }, { name: "Stemz · Drums/Bass/Music/Vocal/FX", sub: "Grouped WAV delivery for remix and mix work", icon: AudioLines }, { name: "Remix pack", sub: "Original reference, reconstructed groove, dub and instrumental", icon: Radio }, { name: "MP3 preview set", sub: "Fast private listening versions", icon: Music2 }, { name: "FLP handoff notes", sub: "Session audit, missing files and next decisions", icon: FolderKanban }].map(({ name, sub, icon: Icon }) => <button key={name} role="radio" aria-checked={exportPreset === name} className={exportPreset === name ? "selected" : ""} onClick={() => setExportPreset(name)}><Icon size={19} /><span><strong>{name}</strong><small>{sub}</small></span><i>{exportPreset === name && <Check size={14} />}</i></button>)}</div><div className="export-details"><span><Gauge size={15} /> Local mock</span><span>44.1 kHz</span><span>Prototype workflow</span></div><footer><button className="cancel-button" onClick={() => setExportOpen(false)}>Cancel</button><button className="primary-action" onClick={addExportToQueue}>Add to queue <ChevronRight size={16} /></button></footer></section></div>}

      {inviteOpen && <div className="overlay dialog-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setInviteOpen(false); }}><form className="utility-dialog" role="dialog" aria-modal="true" aria-labelledby="invite-title" onSubmit={inviteCollaborator}><header><div><span className="section-kicker">Local collaboration</span><h2 id="invite-title">Invite to this project</h2></div><button type="button" className="icon-button" aria-label="Close invite dialog" onClick={() => setInviteOpen(false)}><X size={19} /></button></header><p>Prepare a local invite for <strong>{activeProject}</strong>. No email will be sent.</p><label htmlFor="invite-email">Email address</label><input id="invite-email" type="email" autoFocus required placeholder="producer@example.com" value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} /><footer><button type="button" className="cancel-button" onClick={() => setInviteOpen(false)}>Cancel</button><button type="submit" className="primary-action">Prepare invite <ChevronRight size={16} /></button></footer></form></div>}

      {shortcutsOpen && <div className="overlay dialog-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShortcutsOpen(false); }}><section className="utility-dialog shortcut-dialog" role="dialog" aria-modal="true" aria-labelledby="shortcuts-title"><header><div><span className="section-kicker">Studio controls</span><h2 id="shortcuts-title">Keyboard shortcuts</h2></div><button className="icon-button" aria-label="Close keyboard shortcuts" onClick={() => setShortcutsOpen(false)}><X size={19} /></button></header><dl><div><dt>Command palette</dt><dd><kbd>Ctrl</kbd><span>+</span><kbd>K</kbd></dd></div><div><dt>Play or pause</dt><dd><kbd>Space</kbd></dd></div><div><dt>Show shortcuts</dt><dd><kbd>?</kbd></dd></div><div><dt>Close dialogs</dt><dd><kbd>Esc</kbd></dd></div><div><dt>Send Copilot message</dt><dd><kbd>Enter</kbd></dd></div><div><dt>New line in Copilot</dt><dd><kbd>Shift</kbd><span>+</span><kbd>Enter</kbd></dd></div></dl></section></div>}

      {toast && <div className="toast" role="status"><Zap size={16} /><span>{toast}</span><button onClick={() => setToast("")} aria-label="Dismiss notification"><X size={15} /></button></div>}
    </main>
  );
}

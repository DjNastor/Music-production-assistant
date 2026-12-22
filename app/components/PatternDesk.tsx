"use client";

import {
  ArrowUpRight,
  ChevronRight,
  Download,
  Pause,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  Search,
  Sparkles,
  Undo2,
  Upload,
} from "lucide-react";
import {
  ChangeEvent,
  CSSProperties,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type PatternSlot = 0 | 1;
type PatternState = {
  steps: number[][];
  bpm: number;
  swing: number;
  muted: boolean[];
  solo: number | null;
  patternSlots?: number[][][];
  activeSlot?: PatternSlot;
};

type GrooveAnalysis = {
  hits: number[];
  density: number;
  syncopation: number;
  space: number;
  score: number;
  advice: string;
  averageVelocity: number;
  ghostNotes: number;
  barBalance: number[];
};

const CHANNEL_NAMES = ["Foundation kick", "Shaker pocket", "Log drum", "Vocal air"];
const CHANNEL_COLORS = ["#ff5c26", "#41f295", "#b366ff", "#e6ebed"];
const CHANNEL_ROLES = ["Anchor", "Motion", "Answer", "Texture"];
const DEVICES = ["Kong", "Dr. Octo Rex", "Mimic", "Grain"];
const ARRANGEMENT: PatternSlot[] = [0, 0, 1, 0, 1, 1, 0, 1];
const BROWSER_TABS = ["Sounds", "Devices", "Presets", "Lessons"];
const SOUND_ITEMS = ["Cape Town drums", "Organic percussion", "Log drum studies", "Vocal textures"];
const DEVICE_ITEMS = ["Kong drum designer", "Dr. Octo Rex", "Mimic sampler", "Grain texture"];
const LESSON_ITEMS = ["Design the pocket", "Use call and response", "Open the break", "Prepare the drop"];

const DEFAULT_STEPS: number[][] = [
  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
  [0, 0, 0.72, 0, 0, 0.58, 0, 0.86, 0, 0, 0.74, 0, 0, 0.62, 0, 0.9],
  [0, 0, 0, 0, 0, 0, 0.92, 0, 0, 0, 0, 0.82, 0, 0, 0.64, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 0, 0.66],
];

const PRESETS = [
  { name: "Afro House starter", bpm: 120, swing: 38, steps: DEFAULT_STEPS },
  {
    name: "Amapiano log answer",
    bpm: 113,
    swing: 44,
    steps: [
      [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
      [0, 0.48, 0, 0.62, 0, 0.7, 0, 0.58, 0, 0.54, 0, 0.78, 0, 0.64, 0, 0.82],
      [0, 0, 0, 0.7, 0, 0, 0.96, 0, 0, 0.62, 0, 0, 0.88, 0, 0.72, 0],
      [0, 0, 0, 0, 0, 0.42, 0, 0, 0, 0, 0, 0.52, 0, 0, 0, 0.44],
    ],
  },
  {
    name: "Hip-Hop half-time",
    bpm: 92,
    swing: 24,
    steps: [
      [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0.72, 0, 0, 0.54, 0, 0.68, 0, 0, 0.74, 0, 0, 0.56, 0, 0.82],
      [0, 0, 0, 0, 0.86, 0, 0, 0, 0, 0, 0, 0, 0.78, 0, 0, 0],
      [0, 0, 0, 0.48, 0, 0, 0, 0, 0, 0, 0, 0.58, 0, 0, 0.42, 0],
    ],
  },
];

const NASTOR_STYLE_PROFILE = {
  reference: "Uploaded Nastor beat",
  url: "https://cdn.acedata.cloud/uploads/fbbbc31d-1fbd-4c07-b761-73d26ae7f7a1",
  genre: "Afro House",
  tempo: { target: 120, min: 118, max: 122 },
  keyCenter: "minor",
  feel: ["organic", "hypnotic", "open-air", "warm", "restrained", "club-ready"],
  rules: [
    "Keep the four-on-the-floor kick stable before adding decoration.",
    "Use organic shaker, rim, log-drum, and vocal-air answers for movement.",
    "Let ghost notes and velocity movement create pocket without overcrowding.",
    "Make one useful change every 8 or 16 bars instead of forcing a big drop.",
    "Preserve negative space and leave the kick, bass, and lead vocal in the centre.",
  ],
  avoid: ["EDM supersaw drops", "busy fills", "too many chord changes", "basslines that fight the kick"],
};

const normalizePatternStep = (value: number) => (value > 0 ? Math.max(0.35, Math.min(1, Number(value))) : 0);
const clonePatternSteps = (value: number[][]) => value.map((row) => row.map(normalizePatternStep));
const createPatternVariation = (source: number[][]) =>
  source.map((row, channel) =>
    row.map((value, step) => {
      if (channel === 0) return [0, 4, 8, 12].includes(step) ? Math.max(value, 0.92) : 0;
      if (channel === 1 && [3, 7, 10, 15].includes(step)) return value ? 0 : 0.72;
      if (channel === 2 && [6, 11, 14].includes(step)) return value ? Math.max(0.55, value - 0.18) : 0.78;
      if (channel === 3 && [5, 9, 13, 15].includes(step)) return value ? 0 : 0.48;
      return value;
    })
  );

function scoreNastorFit(analysis: GrooveAnalysis, bpm: number, swing: number) {
  const tempoScore =
    bpm >= NASTOR_STYLE_PROFILE.tempo.min && bpm <= NASTOR_STYLE_PROFILE.tempo.max
      ? 20
      : Math.max(0, 20 - Math.abs(bpm - NASTOR_STYLE_PROFILE.tempo.target) * 2);
  const anchorScore = Math.min(20, analysis.hits[0] * 5);
  const ghostScore =
    analysis.ghostNotes >= 3 && analysis.ghostNotes <= 8
      ? 15
      : Math.max(0, 15 - Math.abs(5 - analysis.ghostNotes) * 3);
  const spaceScore =
    analysis.space >= 58 && analysis.space <= 82
      ? 15
      : Math.max(0, 15 - Math.abs(70 - analysis.space) * 0.45);
  const densityScore =
    analysis.density >= 24 && analysis.density <= 46
      ? 12
      : Math.max(0, 12 - Math.abs(35 - analysis.density) * 0.35);
  const swingScore =
    swing >= 28 && swing <= 46 ? 10 : Math.max(0, 10 - Math.abs(38 - swing) * 0.35);
  const callResponseScore =
    analysis.hits[2] >= 2 && analysis.hits[2] <= 4
      ? 8
      : Math.max(0, 8 - Math.abs(3 - analysis.hits[2]) * 2);
  const score = Math.round(
    tempoScore + anchorScore + ghostScore + spaceScore + densityScore + swingScore + callResponseScore
  );
  const notes = [
    bpm < NASTOR_STYLE_PROFILE.tempo.min || bpm > NASTOR_STYLE_PROFILE.tempo.max
      ? "Return the tempo toward 120 BPM."
      : "Tempo sits in Nastor's Afro House lane.",
    analysis.hits[0] < 4
      ? "Restore all four kick anchors before adding extra percussion."
      : "Kick anchor is stable enough for club movement.",
    analysis.space < 58
      ? "Remove one upper-percussion hit to recover negative space."
      : "The loop leaves enough air for vocal texture and arrangement moves.",
    analysis.ghostNotes < 3
      ? "Add two softer ghost hits for human pocket."
      : "Ghost notes are supporting the pocket without becoming the hook.",
  ];
  return {
    score,
    label:
      score >= 88
        ? "NASTOR_LOCKED"
        : score >= 74
          ? "CLOSE_TO_NASTOR"
          : score >= 58
            ? "NEEDS_MORE_POCKET"
            : "OFF_STYLE",
    notes,
  };
}

const ChannelRow = memo(function ChannelRow({
  channel,
  name,
  device,
  color,
  hits,
  rowSteps,
  isSelected,
  isMuted,
  isSolo,
  onSelect,
  onToggleMute,
  onToggleSolo,
  onToggleStep,
  registerCell,
}: {
  channel: number;
  name: string;
  device: string;
  color: string;
  hits: number;
  rowSteps: number[];
  isSelected: boolean;
  isMuted: boolean;
  isSolo: boolean;
  onSelect: (channel: number) => void;
  onToggleMute: (channel: number) => void;
  onToggleSolo: (channel: number) => void;
  onToggleStep: (channel: number, step: number) => void;
  registerCell: (channel: number, step: number, el: HTMLButtonElement | null) => void;
}) {
  return (
    <div className={`channel-row ${isSelected ? "selected" : ""} ${isMuted ? "muted" : ""}`}>
      <button className="channel-name" onClick={() => onSelect(channel)}>
        <i style={{ background: color }} />
        <span>
          {name}
          <small>
            {device} · {hits} hits
          </small>
        </span>
      </button>
      <div className="channel-controls">
        <button
          className={isMuted ? "active" : ""}
          onClick={() => onToggleMute(channel)}
          aria-label={`Mute ${name}`}
          aria-pressed={isMuted}
        >
          M
        </button>
        <button
          className={isSolo ? "active" : ""}
          onClick={() => onToggleSolo(channel)}
          aria-label={`Solo ${name}`}
          aria-pressed={isSolo}
        >
          S
        </button>
      </div>
      <div className="rack-steps">
        {rowSteps.map((active, step) => (
          <button
            key={step}
            ref={(el) => registerCell(channel, step, el)}
            aria-label={`${active ? "Change" : "Enable"} ${name} step ${step + 1}`}
            aria-pressed={Boolean(active)}
            className={`${active ? "active" : ""} ${active && active < 0.7 ? "ghost" : ""} ${step % 4 === 0 ? "beat" : ""}`}
            style={{ "--level": active || 0.14 } as CSSProperties}
            onClick={() => onToggleStep(channel, step)}
          />
        ))}
      </div>
    </div>
  );
});

const DnaPanel = memo(function DnaPanel({ notes }: { notes: string[] }) {
  return (
    <div className="nastor-dna-panel">
      <div>
        <span className="section-kicker">Reference DNA · Nastor style active</span>
        <strong>{NASTOR_STYLE_PROFILE.reference}</strong>
        <p>
          {NASTOR_STYLE_PROFILE.genre} around {NASTOR_STYLE_PROFILE.tempo.target} BPM ·{" "}
          {NASTOR_STYLE_PROFILE.keyCenter} keys · {NASTOR_STYLE_PROFILE.feel.join(" / ")}
        </p>
        <audio
          className="reference-player"
          controls
          preload="none"
          src={NASTOR_STYLE_PROFILE.url}
        >
          Your browser does not support audio playback.
        </audio>
      </div>
      <div className="dna-intel">
        <ul>
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
        <div className="dna-rule-grid">
          <div>
            <span>Listen for</span>
            {NASTOR_STYLE_PROFILE.rules.slice(0, 4).map((rule) => (
              <em key={rule}>{rule}</em>
            ))}
          </div>
          <div>
            <span>Avoid</span>
            {NASTOR_STYLE_PROFILE.avoid.map((item) => (
              <em key={item}>{item}</em>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});

const SoundBrowser = memo(function SoundBrowser({
  browserTab,
  swing,
  onTabChange,
  onSelectChannel,
  onApplyPreset,
  onAskLesson,
  onSwingChange,
}: {
  browserTab: string;
  swing: number;
  onTabChange: (tab: string) => void;
  onSelectChannel: (channel: number) => void;
  onApplyPreset: (name: string) => void;
  onAskLesson: (item: string) => void;
  onSwingChange: (value: number) => void;
}) {
  return (
    <aside className="sound-browser" aria-label="Sound browser">
      <div className="browser-search">
        <Search size={13} />
        <span>Find a starting sound</span>
      </div>
      <div className="browser-tabs">
        {BROWSER_TABS.map((tab) => (
          <button
            className={browserTab === tab ? "active" : ""}
            key={tab}
            onClick={() => onTabChange(tab)}
          >
            {tab}
          </button>
        ))}
      </div>
      <div className="browser-list">
        {browserTab === "Sounds" &&
          SOUND_ITEMS.map((item, index) => (
            <button key={item} onClick={() => onSelectChannel(index)}>
              <span className={`browser-dot tone-${index}`} />
              <span>
                {item}
                <small>{index + 8} sources</small>
              </span>
              <Plus size={12} />
            </button>
          ))}
        {browserTab === "Devices" &&
          DEVICE_ITEMS.map((item, index) => (
            <button key={item} onClick={() => onSelectChannel(index)}>
              <span className="browser-dot device" />
              <span>
                {item}
                <small>Browser instrument</small>
              </span>
              <Plus size={12} />
            </button>
          ))}
        {browserTab === "Presets" &&
          PRESETS.map((preset) => (
            <button key={preset.name} onClick={() => onApplyPreset(preset.name)}>
              <span className="browser-dot lesson" />
              <span>
                {preset.name}
                <small>
                  {preset.bpm} BPM · {preset.swing}% swing
                </small>
              </span>
              <ChevronRight size={12} />
            </button>
          ))}
        {browserTab === "Lessons" &&
          LESSON_ITEMS.map((item) => (
            <button key={item} onClick={() => onAskLesson(item)}>
              <span className="browser-dot lesson" />
              <span>
                {item}
                <small>Guided move</small>
              </span>
              <ChevronRight size={12} />
            </button>
          ))}
      </div>
      <div className="swing-control">
        <label htmlFor="pattern-swing">
          Swing <strong>{swing}%</strong>
        </label>
        <input
          id="pattern-swing"
          type="range"
          min="0"
          max="70"
          value={swing}
          onChange={(event) => onSwingChange(Number(event.target.value))}
        />
      </div>
    </aside>
  );
});

/**
 * Isolated drum sequencer.
 * Step highlight moves directly across DOM button refs (classList.toggle("playing"))
 * without updating React state, so playing the groove causes ZERO React re-renders.
 * Live pattern parameters (steps, bpm, swing, muted, solo) are read from refs so
 * edits never tear down or restart the Web Audio scheduler.
 */
export const PatternDesk = memo(function PatternDesk({
  onAsk,
}: {
  onAsk: (prompt: string) => void;
}) {
  const [steps, setSteps] = useState<number[][]>(() => clonePatternSteps(DEFAULT_STEPS));
  const [selected, setSelected] = useState(1);
  const [deskPlaying, setDeskPlaying] = useState(false);
  const [browserTab, setBrowserTab] = useState("Sounds");
  const [bpm, setBpm] = useState(120);
  const [swing, setSwing] = useState(38);
  const [muted, setMuted] = useState<boolean[]>([false, false, false, false]);
  const [solo, setSolo] = useState<number | null>(null);
  const [history, setHistory] = useState<PatternState[]>([]);
  const [future, setFuture] = useState<PatternState[]>([]);
  const [activePreset, setActivePreset] = useState("Afro House starter");
  const [patternSlots, setPatternSlots] = useState<number[][][]>(() => [
    clonePatternSteps(DEFAULT_STEPS),
    createPatternVariation(DEFAULT_STEPS),
  ]);
  const [activeSlot, setActiveSlot] = useState<PatternSlot>(0);

  const importRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);
  const stepCellsRef = useRef<(HTMLButtonElement | null)[][]>([
    new Array(16).fill(null),
    new Array(16).fill(null),
    new Array(16).fill(null),
    new Array(16).fill(null),
  ]);
  const activePlayStepRef = useRef(-1);

  // Latest-state refs for jitter-free, teardown-free Web Audio scheduling
  const stepsRef = useRef(steps);
  const bpmRef = useRef(bpm);
  const swingRef = useRef(swing);
  const mutedRef = useRef(muted);
  const soloRef = useRef(solo);
  useEffect(() => {
    stepsRef.current = steps;
  }, [steps]);
  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);
  useEffect(() => {
    swingRef.current = swing;
  }, [swing]);
  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);
  useEffect(() => {
    soloRef.current = solo;
  }, [solo]);

  const registerCell = useCallback(
    (channel: number, step: number, el: HTMLButtonElement | null) => {
      stepCellsRef.current[channel][step] = el;
    },
    []
  );

  const setDomPlayStep = useCallback((nextStep: number) => {
    const prevStep = activePlayStepRef.current;
    if (prevStep === nextStep) return;
    if (prevStep >= 0) {
      for (let ch = 0; ch < 4; ch += 1) {
        stepCellsRef.current[ch][prevStep]?.classList.remove("playing");
      }
    }
    if (nextStep >= 0) {
      for (let ch = 0; ch < 4; ch += 1) {
        stepCellsRef.current[ch][nextStep]?.classList.add("playing");
      }
    }
    activePlayStepRef.current = nextStep;
  }, []);

  const snapshot = useCallback(
    (): PatternState => ({
      steps: clonePatternSteps(steps),
      bpm,
      swing,
      muted: [...muted],
      solo,
      patternSlots: patternSlots.map(clonePatternSteps),
      activeSlot,
    }),
    [steps, bpm, swing, muted, solo, patternSlots, activeSlot]
  );

  const restore = useCallback((state: PatternState) => {
    setSteps(clonePatternSteps(state.steps));
    setBpm(state.bpm);
    setSwing(state.swing);
    setMuted([...state.muted]);
    setSolo(state.solo);
    if (Array.isArray(state.patternSlots) && state.patternSlots.length === 2) {
      setPatternSlots(state.patternSlots.map(clonePatternSteps));
    }
    if (state.activeSlot === 0 || state.activeSlot === 1) {
      setActiveSlot(state.activeSlot);
    }
  }, []);

  const checkpoint = useCallback(() => {
    const snap = snapshot();
    setHistory((items) => [...items.slice(-24), snap]);
    setFuture([]);
  }, [snapshot]);

  const undo = useCallback(() => {
    const previous = history.at(-1);
    if (!previous) return;
    setFuture((items) => [snapshot(), ...items].slice(0, 25));
    restore(previous);
    setHistory((items) => items.slice(0, -1));
  }, [history, restore, snapshot]);

  const redo = useCallback(() => {
    const next = future[0];
    if (!next) return;
    setHistory((items) => [...items.slice(-24), snapshot()]);
    restore(next);
    setFuture((items) => items.slice(1));
  }, [future, restore, snapshot]);

  const toggleStep = useCallback(
    (channel: number, step: number) => {
      checkpoint();
      setSteps((current) =>
        current.map((row, rowIndex) =>
          rowIndex === channel
            ? row.map((value, stepIndex) =>
                stepIndex === step ? (value === 0 ? 0.68 : value < 0.85 ? 1 : 0) : value
              )
            : row
        )
      );
    },
    [checkpoint]
  );

  const toggleMute = useCallback(
    (channel: number) => {
      checkpoint();
      setMuted((items) => items.map((value, index) => (index === channel ? !value : value)));
    },
    [checkpoint]
  );

  const toggleSolo = useCallback(
    (channel: number) => {
      checkpoint();
      setSolo((value) => (value === channel ? null : channel));
    },
    [checkpoint]
  );

  const updateBpm = useCallback((value: number) => {
    if (!Number.isFinite(value)) return;
    setBpm(Math.max(70, Math.min(150, value)));
  }, []);

  const applyPreset = useCallback(
    (name: string) => {
      const preset = PRESETS.find((item) => item.name === name);
      if (!preset) return;
      checkpoint();
      const presetSteps = clonePatternSteps(preset.steps);
      setActivePreset(preset.name);
      setActiveSlot(0);
      setPatternSlots([clonePatternSteps(presetSteps), createPatternVariation(presetSteps)]);
      setSteps(presetSteps);
      setBpm(preset.bpm);
      setSwing(preset.swing);
      setMuted([false, false, false, false]);
      setSolo(null);
    },
    [checkpoint]
  );

  const clearChannel = useCallback(() => {
    checkpoint();
    setSteps((current) =>
      current.map((row, index) => (index === selected ? row.map(() => 0) : row))
    );
  }, [checkpoint, selected]);

  const duplicateChannel = useCallback(() => {
    checkpoint();
    setSteps((current) =>
      current.map((row, index) =>
        index === (selected + 1) % current.length ? [...current[selected]] : row
      )
    );
    setSelected((selected + 1) % 4);
  }, [checkpoint, selected]);

  const humanizeChannel = useCallback(() => {
    checkpoint();
    setSteps((current) =>
      current.map((row, index) =>
        index === selected
          ? row.map((value, step) =>
              value ? Math.max(0.42, Math.min(1, value + (((step * 37) % 9) - 4) / 50)) : 0
            )
          : row
      )
    );
  }, [checkpoint, selected]);

  const switchSlot = useCallback(
    (slot: PatternSlot) => {
      if (slot === activeSlot) return;
      checkpoint();
      const savedSlots = patternSlots.map(clonePatternSteps);
      savedSlots[activeSlot] = clonePatternSteps(steps);
      setPatternSlots(savedSlots);
      setSteps(clonePatternSteps(savedSlots[slot]));
      setActiveSlot(slot);
    },
    [activeSlot, checkpoint, patternSlots, steps]
  );

  const captureSlot = useCallback(() => {
    checkpoint();
    setPatternSlots((slots) =>
      slots.map((slotSteps, index) =>
        index === activeSlot ? clonePatternSteps(steps) : clonePatternSteps(slotSteps)
      )
    );
  }, [activeSlot, checkpoint, steps]);

  const generateVariation = useCallback(() => {
    checkpoint();
    const variation = createPatternVariation(steps);
    const savedSlots = patternSlots.map(clonePatternSteps);
    savedSlots[activeSlot] = clonePatternSteps(steps);
    savedSlots[1] = variation;
    setPatternSlots(savedSlots);
    setSteps(variation);
    setActiveSlot(1);
    setActivePreset("Generated B variation");
  }, [activeSlot, checkpoint, patternSlots, steps]);

  const shiftSelected = useCallback(
    (direction: -1 | 1) => {
      checkpoint();
      setSteps((current) =>
        current.map((row, index) =>
          index === selected ? row.map((_, step) => row[(step - direction + 16) % 16]) : row
        )
      );
    },
    [checkpoint, selected]
  );

  const fillOffbeats = useCallback(() => {
    checkpoint();
    setSteps((current) =>
      current.map((row, index) =>
        index === selected
          ? row.map((value, step) => value || ([2, 6, 10, 14].includes(step) ? 0.56 : 0))
          : row
      )
    );
  }, [checkpoint, selected]);

  const thinSelected = useCallback(() => {
    checkpoint();
    setSteps((current) =>
      current.map((row, index) =>
        index === selected
          ? row.map((value, step) => (step % 4 === 0 ? value : step % 2 === 0 ? 0 : value))
          : row
      )
    );
  }, [checkpoint, selected]);

  const setChannelVelocity = useCallback(
    (velocity: number) => {
      checkpoint();
      setSteps((current) =>
        current.map((row, index) =>
          index === selected ? row.map((value) => (value ? velocity : 0)) : row
        )
      );
    },
    [checkpoint, selected]
  );

  // Hydrate saved pattern once on mount
  useEffect(() => {
    const hydrate = window.setTimeout(() => {
      try {
        const saved =
          window.localStorage.getItem("nastor-pattern-v4") ??
          window.localStorage.getItem("nastor-pattern-v3") ??
          window.localStorage.getItem("nastor-pattern-v2");
        if (!saved) return;
        const data = JSON.parse(saved) as Partial<PatternState>;
        if (
          Array.isArray(data.steps) &&
          data.steps.length === 4 &&
          data.steps.every((row) => Array.isArray(row) && row.length === 16)
        ) {
          setSteps(clonePatternSteps(data.steps));
        }
        if (typeof data.bpm === "number") updateBpm(data.bpm);
        if (typeof data.swing === "number") setSwing(Math.max(0, Math.min(70, data.swing)));
        if (Array.isArray(data.muted) && data.muted.length === 4) {
          setMuted(data.muted.map(Boolean));
        }
        if (Array.isArray(data.patternSlots) && data.patternSlots.length === 2) {
          setPatternSlots(data.patternSlots.map(clonePatternSteps));
        }
        if (data.activeSlot === 0 || data.activeSlot === 1) {
          setActiveSlot(data.activeSlot);
        }
        if (
          data.solo === null ||
          (typeof data.solo === "number" && data.solo >= 0 && data.solo < 4)
        ) {
          setSolo(data.solo);
        }
      } catch {
        window.localStorage.removeItem("nastor-pattern-v4");
      }
    }, 0);
    return () => window.clearTimeout(hydrate);
  }, [updateBpm]);

  // Debounced persistence so rapid step editing never stalls the main thread
  useEffect(() => {
    const saveTimer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(
          "nastor-pattern-v4",
          JSON.stringify({ steps, bpm, swing, muted, solo, patternSlots, activeSlot })
        );
      } catch {
        // Ignore storage quota errors in private browsing
      }
    }, 250);
    return () => window.clearTimeout(saveTimer);
  }, [steps, bpm, swing, muted, solo, patternSlots, activeSlot]);

  // Isolated Web Audio step clock — depends ONLY on deskPlaying
  useEffect(() => {
    if (!deskPlaying) {
      setDomPlayStep(-1);
      return;
    }

    const AudioContextClass = window.AudioContext;
    if (!AudioContextClass) return;
    const context = audioRef.current ?? new AudioContextClass();
    audioRef.current = context;
    void context.resume();

    // Cache white-noise buffer once per AudioContext instead of allocating per hit
    if (!noiseBufferRef.current || noiseBufferRef.current.sampleRate !== context.sampleRate) {
      const length = Math.floor(context.sampleRate * 0.055);
      const buffer = context.createBuffer(1, length, context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      noiseBufferRef.current = buffer;
    }
    const noiseBuffer = noiseBufferRef.current;

    const output = context.createGain();
    output.gain.value = 0.34;
    output.connect(context.destination);

    let step = 0;
    let timer = 0;

    const triggerTone = (channel: number, stepIndex: number, time: number, velocity: number) => {
      const currentMuted = mutedRef.current;
      const currentSolo = soloRef.current;
      if (currentMuted[channel] || (currentSolo !== null && currentSolo !== channel)) return;
      const level = Math.max(0.35, velocity);

      if (channel === 0) {
        const osc = context.createOscillator();
        const gain = context.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(145, time);
        osc.frequency.exponentialRampToValueAtTime(48, time + 0.11);
        gain.gain.setValueAtTime(0.9 * level, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
        osc.connect(gain).connect(output);
        osc.start(time);
        osc.stop(time + 0.21);
      } else if (channel === 1) {
        const source = context.createBufferSource();
        const filter = context.createBiquadFilter();
        const gain = context.createGain();
        source.buffer = noiseBuffer;
        filter.type = "highpass";
        filter.frequency.value = 5200;
        gain.gain.setValueAtTime(0.16 * level, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.055);
        source.connect(filter).connect(gain).connect(output);
        source.start(time);
      } else {
        const osc = context.createOscillator();
        const gain = context.createGain();
        osc.type = channel === 2 ? "triangle" : "sine";
        osc.frequency.value = channel === 2 ? (stepIndex % 4 === 2 ? 65.41 : 55) : 440;
        gain.gain.setValueAtTime((channel === 2 ? 0.32 : 0.08) * level, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + (channel === 2 ? 0.18 : 0.35));
        osc.connect(gain).connect(output);
        osc.start(time);
        osc.stop(time + 0.36);
      }
    };

    const tick = () => {
      const currentSteps = stepsRef.current;
      const now = context.currentTime;
      setDomPlayStep(step);
      for (let ch = 0; ch < currentSteps.length; ch += 1) {
        const velocity = currentSteps[ch][step];
        if (velocity) triggerTone(ch, step, now, velocity);
      }
      const base = 60000 / bpmRef.current / 4;
      const currentSwing = swingRef.current;
      const delay =
        step % 2 === 0 ? base * (1 + currentSwing / 200) : base * (1 - currentSwing / 200);
      step = (step + 1) % 16;
      timer = window.setTimeout(tick, delay);
    };

    tick();
    return () => {
      window.clearTimeout(timer);
      output.disconnect();
      setDomPlayStep(-1);
    };
  }, [deskPlaying, setDomPlayStep]);

  const analysis = useMemo<GrooveAnalysis>(() => {
    const hits = steps.map((row) => row.filter(Boolean).length);
    const total = hits.reduce((sum, value) => sum + value, 0);
    const averageVelocity = total
      ? Math.round((steps.flat().reduce((sum, value) => sum + value, 0) / total) * 100)
      : 0;
    const offbeats = steps.flatMap((row) =>
      row.filter((value, index) => value && index % 4 !== 0)
    ).length;
    const anchorHits = [0, 4, 8, 12].filter((index) => steps[0][index]).length;
    const collisions = Array.from({ length: 16 }, (_, index) =>
      steps.filter((row) => row[index]).length
    ).filter((value) => value >= 3).length;
    const ghostNotes = steps.flat().filter((value) => value > 0 && value < 0.7).length;
    const barBalance = [0, 1, 2, 3].map(
      (bar) => steps.flatMap((row) => row.slice(bar * 4, bar * 4 + 4)).filter(Boolean).length
    );
    const density = Math.round((total / 64) * 100);
    const syncopation = total ? Math.round((offbeats / total) * 100) : 0;
    const space = Math.max(0, 100 - density - collisions * 5);
    const score = Math.max(
      0,
      Math.min(
        100,
        Math.round(anchorHits * 12 + Math.min(syncopation, 35) + space * 0.24 + Math.min(ghostNotes * 2, 12))
      )
    );
    const advice =
      anchorHits < 4
        ? "Restore the four anchor beats before adding more movement."
        : ghostNotes < 3
          ? "Add softer ghost notes to make the loop feel less grid-stiff."
          : collisions > 2
            ? "Several moments stack three or more voices. Remove one hit at the busiest step."
            : hits[1] > 7
              ? "The shaker is carrying too many events. Remove one late offbeat to create breath."
              : hits[2] < 2
                ? "The low melodic answer is too rare to establish a phrase. Add one response after beat three."
                : "The pattern has a stable anchor, useful ghost notes, and negative space. Create a B variation next.";
    return {
      hits,
      density,
      syncopation,
      space: Math.round(space),
      score,
      advice,
      averageVelocity,
      ghostNotes,
      barBalance,
    };
  }, [steps]);

  const nastorFit = useMemo(() => scoreNastorFit(analysis, bpm, swing), [analysis, bpm, swing]);

  const askLesson = useCallback(
    (item: string) => {
      onAsk(
        `Teach me how to ${item.toLowerCase()} using this pattern. Current groove score: ${analysis.score}, average velocity ${analysis.averageVelocity}%, ghost notes ${analysis.ghostNotes}.`
      );
    },
    [analysis.averageVelocity, analysis.ghostNotes, analysis.score, onAsk]
  );

  const exportPattern = useCallback(() => {
    const blob = new Blob([JSON.stringify({ version: 4, name: activePreset, ...snapshot() }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "nastor-pattern-v4.json";
    link.click();
    URL.revokeObjectURL(url);
  }, [activePreset, snapshot]);

  const importPattern = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result)) as PatternState;
          if (
            !Array.isArray(data.steps) ||
            data.steps.length !== 4 ||
            !data.steps.every((row) => Array.isArray(row) && row.length === 16)
          ) {
            throw new Error("Invalid pattern");
          }
          checkpoint();
          restore({
            steps: clonePatternSteps(data.steps),
            bpm: Math.max(70, Math.min(150, Number(data.bpm) || 120)),
            swing: Math.max(0, Math.min(70, Number(data.swing) || 0)),
            muted:
              Array.isArray(data.muted) && data.muted.length === 4
                ? data.muted.map(Boolean)
                : [false, false, false, false],
            solo: typeof data.solo === "number" ? data.solo : null,
            patternSlots:
              Array.isArray(data.patternSlots) && data.patternSlots.length === 2
                ? data.patternSlots
                : undefined,
            activeSlot: data.activeSlot === 0 || data.activeSlot === 1 ? data.activeSlot : undefined,
          });
          setActivePreset("Imported pattern");
        } catch {
          onAsk("The imported pattern file was invalid. Explain the expected Nastor pattern format.");
        }
      };
      reader.readAsText(file);
      event.target.value = "";
    },
    [checkpoint, onAsk, restore]
  );

  const reset = useCallback(() => {
    checkpoint();
    const fresh = clonePatternSteps(DEFAULT_STEPS);
    setSteps(fresh);
    setBpm(120);
    setSwing(38);
    setMuted([false, false, false, false]);
    setSolo(null);
    setActiveSlot(0);
    setPatternSlots([clonePatternSteps(fresh), createPatternVariation(fresh)]);
    setActivePreset("Afro House starter");
  }, [checkpoint]);

  return (
    <section className="pattern-desk" aria-labelledby="pattern-desk-title">
      <header className="desk-top">
        <div>
          <span className="section-kicker">Pattern desk · performance prototype</span>
          <h2 id="pattern-desk-title">Build the pocket before the playlist.</h2>
        </div>
        <div className="desk-tools">
          <button onClick={undo} disabled={!history.length} aria-label="Undo pattern edit">
            <Undo2 size={14} />
          </button>
          <button onClick={redo} disabled={!future.length} aria-label="Redo pattern edit">
            <Redo2 size={14} />
          </button>
          <button onClick={() => importRef.current?.click()} aria-label="Import pattern">
            <Upload size={14} />
          </button>
          <button onClick={exportPattern} aria-label="Export pattern">
            <Download size={14} />
          </button>
          <input
            ref={importRef}
            className="sr-only"
            type="file"
            accept="application/json,.json"
            onChange={importPattern}
          />
          <div className="desk-transport">
            <button
              aria-label={deskPlaying ? "Pause pattern" : "Play pattern"}
              onClick={() => setDeskPlaying((value) => !value)}
            >
              {deskPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
            </button>
            <label>
              <span>BPM</span>
              <input
                aria-label="Pattern tempo"
                type="number"
                min="70"
                max="150"
                value={bpm}
                onChange={(event) => updateBpm(Number(event.target.value))}
              />
            </label>
            <small>{activePreset.toUpperCase()}</small>
          </div>
        </div>
      </header>

      <div className="intelligence-bar">
        <div>
          <span>Groove score</span>
          <strong>{analysis.score}</strong>
        </div>
        <div>
          <span>Nastor fit</span>
          <strong>{nastorFit.score}</strong>
          <small>{nastorFit.label}</small>
        </div>
        <div>
          <span>Velocity</span>
          <strong>{analysis.averageVelocity}%</strong>
        </div>
        <div>
          <span>Ghosts</span>
          <strong>{analysis.ghostNotes}</strong>
        </div>
        <div>
          <span>Space</span>
          <strong>{analysis.space}%</strong>
        </div>
        <p>
          <Sparkles size={13} /> {nastorFit.notes[2]} {analysis.advice}
        </p>
      </div>

      <div className="performance-strip">
        <div className="slot-switcher">
          <button className={activeSlot === 0 ? "active" : ""} onClick={() => switchSlot(0)}>
            Pattern A
          </button>
          <button className={activeSlot === 1 ? "active" : ""} onClick={() => switchSlot(1)}>
            Pattern B
          </button>
          <button onClick={captureSlot}>Capture slot</button>
        </div>
        <div className="arranger-preview" aria-label="Mini arrangement preview">
          {ARRANGEMENT.map((slot, index) => (
            <button
              key={`${slot}-${index}`}
              onClick={() => switchSlot(slot)}
              className={activeSlot === slot ? "active" : ""}
            >
              <span>{index + 1}</span>
              {slot === 0 ? "A" : "B"}
            </button>
          ))}
        </div>
        <div className="bar-balance">
          {analysis.barBalance.map((count, index) => (
            <span key={index} style={{ "--height": `${Math.max(16, count * 12)}%` } as CSSProperties}>
              {count}
            </span>
          ))}
        </div>
      </div>

      <DnaPanel notes={nastorFit.notes} />

      <div className="desk-body">
        <SoundBrowser
          browserTab={browserTab}
          swing={swing}
          onTabChange={setBrowserTab}
          onSelectChannel={setSelected}
          onApplyPreset={applyPreset}
          onAskLesson={askLesson}
          onSwingChange={setSwing}
        />

        <div className="channel-rack">
          <div className="rack-ruler">
            <span>CHANNEL</span>
            {[1, 2, 3, 4].map((bar) => (
              <b key={bar}>0{bar}</b>
            ))}
          </div>
          {CHANNEL_NAMES.map((name, channel) => (
            <ChannelRow
              key={name}
              channel={channel}
              name={name}
              device={DEVICES[channel]}
              color={CHANNEL_COLORS[channel]}
              hits={analysis.hits[channel]}
              rowSteps={steps[channel]}
              isSelected={selected === channel}
              isMuted={muted[channel]}
              isSolo={solo === channel}
              onSelect={setSelected}
              onToggleMute={toggleMute}
              onToggleSolo={toggleSolo}
              onToggleStep={toggleStep}
              registerCell={registerCell}
            />
          ))}
          <div className="rack-actions">
            <button onClick={() => shiftSelected(-1)}>Shift left</button>
            <button onClick={() => shiftSelected(1)}>Shift right</button>
            <button onClick={fillOffbeats}>Fill offbeats</button>
            <button onClick={thinSelected}>Thin selected</button>
            <button onClick={clearChannel}>Clear selected</button>
            <button onClick={duplicateChannel}>Duplicate to next</button>
            <button onClick={humanizeChannel}>Humanize velocity</button>
            <button onClick={() => setChannelVelocity(0.52)}>Ghost lane</button>
            <button onClick={() => setChannelVelocity(1)}>Accent lane</button>
            <button onClick={generateVariation}>Make B variation</button>
          </div>
          <div className="rack-footer">
            <button onClick={reset}>
              <RotateCcw size={11} /> Reset
            </button>
            <span>16 STEPS · A/B SLOTS · AUTOSAVED</span>
            <button
              onClick={() =>
                onAsk(
                  `Analyze this pattern against the uploaded Nastor beat style: groove score ${analysis.score}, Nastor fit ${nastorFit.score} (${nastorFit.label}), density ${analysis.density}%, syncopation ${analysis.syncopation}%, space ${analysis.space}%, average velocity ${analysis.averageVelocity}%, ghost notes ${analysis.ghostNotes}. Focus on ${CHANNEL_NAMES[selected]} with ${analysis.hits[selected]} hits. Give one specific edit, one 8-bar variation move, and one thing to avoid copying too directly.`
                )
              }
            >
              Ask Copilot <Sparkles size={12} />
            </button>
          </div>
        </div>

        <aside className="coach-strip">
          <span className="section-kicker">Studio feature coach</span>
          <strong>{CHANNEL_NAMES[selected]}</strong>
          <p>{analysis.advice}</p>
          <div className="coach-meter">
            <i style={{ height: `${Math.max(18, analysis.density)}%` }} />
            <i style={{ height: `${Math.max(18, analysis.averageVelocity)}%` }} />
            <i style={{ height: `${Math.max(18, analysis.space)}%` }} />
            <i style={{ height: `${Math.max(18, analysis.score)}%` }} />
          </div>
          <dl>
            <div>
              <dt>Role</dt>
              <dd>{CHANNEL_ROLES[selected]}</dd>
            </div>
            <div>
              <dt>Density</dt>
              <dd>{analysis.hits[selected]}/16</dd>
            </div>
            <div>
              <dt>Preset</dt>
              <dd>{activePreset}</dd>
            </div>
          </dl>
          <button
            onClick={() =>
              onAsk(
                `Create a focused browser-studio exercise to improve ${CHANNEL_NAMES[selected]} in Nastor's uploaded reference style. The pattern currently scores ${analysis.score}/100, Nastor fit ${nastorFit.score}/100, has ${analysis.ghostNotes} ghost notes, ${analysis.space}% space, and is editing Pattern ${activeSlot === 0 ? "A" : "B"}.`
              )
            }
          >
            Open guided exercise <ArrowUpRight size={13} />
          </button>
        </aside>
      </div>
    </section>
  );
});

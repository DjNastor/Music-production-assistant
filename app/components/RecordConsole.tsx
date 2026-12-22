"use client";

import { ChevronRight, Disc3, MoreHorizontal, Pause, Play } from "lucide-react";
import { CSSProperties, memo, useCallback, useEffect, useRef, useState } from "react";
import { ProjectContext, sections, waveform } from "./studioTypes";

function formatTimecode(progress: number, totalSeconds: number) {
  const currentSeconds = (progress * totalSeconds) / 100;
  return `${String(Math.floor(currentSeconds / 60)).padStart(2, "0")}:${String(Math.floor(currentSeconds % 60)).padStart(2, "0")}`;
}

const WaveformBars = memo(function WaveformBars() {
  return (
    <>
      {waveform.map((height, index) => (
        <span
          key={index}
          style={{ "--bar-height": `${height}%`, "--bar-index": index } as CSSProperties}
        />
      ))}
    </>
  );
});

const SectionStrips = memo(function SectionStrips({
  disabled,
  selected,
  onSelect,
}: {
  disabled: boolean;
  selected: string;
  onSelect: (name: string) => void;
}) {
  return (
    <div className="section-strips">
      {sections.map((section) => (
        <button
          key={section.name}
          disabled={disabled}
          onClick={() => onSelect(section.name)}
          className={selected === section.name ? "selected" : ""}
          style={
            {
              width: `${section.end - section.start}%`,
              "--section-color": section.color,
            } as CSSProperties
          }
        >
          <span>{section.name}</span>
        </button>
      ))}
    </div>
  );
});

type RecordConsoleProps = {
  project: ProjectContext;
  spaceBlockedRef: { current: boolean };
  onSectionOptions: (sectionName: string) => void;
  onReturn: () => void;
};

/**
 * Isolated transport console.
 * Playback progress, playhead transform, timecode text, and scope arm rotation
 * update directly via DOM refs inside requestAnimationFrame so the parent
 * StudioPage, waveform bars, PatternDesk, and Copilot never re-render on ticks.
 */
export const RecordConsole = memo(function RecordConsole({
  project,
  spaceBlockedRef,
  onSectionOptions,
  onReturn,
}: RecordConsoleProps) {
  const initialProgress = project.title === "Find A Way" ? 58 : 0;
  const initialSection = project.title === "Find A Way" ? "Peak" : "Intro";

  const [playing, setPlaying] = useState(false);
  const [selectedSection, setSelectedSection] = useState(initialSection);
  const [prevProjectTitle, setPrevProjectTitle] = useState(project.title);

  if (prevProjectTitle !== project.title) {
    setPrevProjectTitle(project.title);
    setPlaying(false);
    setSelectedSection(project.title === "Find A Way" ? "Peak" : "Intro");
  }

  const progressRef = useRef(initialProgress);
  const lastFrameRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  const timecodeRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const playheadTrackRef = useRef<HTMLDivElement>(null);
  const scopeRef = useRef<HTMLDivElement>(null);

  const totalSeconds = project.analysisAvailable ? 320 : 0;

  const applyProgressToDom = useCallback(
    (value: number) => {
      const clamped = Math.max(0, Math.min(100, value));
      progressRef.current = clamped;
      if (timecodeRef.current) {
        timecodeRef.current.textContent = project.analysisAvailable
          ? formatTimecode(clamped, totalSeconds)
          : "--:--";
      }
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${project.analysisAvailable ? clamped / 100 : 0})`;
      }
      if (playheadTrackRef.current) {
        playheadTrackRef.current.style.transform = `translate3d(${clamped}%, 0, 0)`;
      }
      if (scopeRef.current) {
        scopeRef.current.style.setProperty("--scope-progress", `${clamped * 3.6}deg`);
      }
    },
    [project.analysisAvailable, totalSeconds]
  );

  useEffect(() => {
    applyProgressToDom(project.title === "Find A Way" ? 58 : 0);
  }, [project.title, applyProgressToDom]);

  useEffect(() => {
    if (!playing || !project.analysisAvailable) {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameRef.current = null;
      return;
    }

    const step = (timestamp: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = timestamp;
      }
      const deltaMs = Math.min(timestamp - lastFrameRef.current, 100);
      lastFrameRef.current = timestamp;

      // Matches previous 0.12% per 120ms transport pace (1.0% / sec)
      const next = progressRef.current + deltaMs * 0.001;
      applyProgressToDom(next >= 100 ? 0 : next);
      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameRef.current = null;
    };
  }, [playing, project.analysisAvailable, applyProgressToDom]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space") return;
      const target = event.target as HTMLElement | null;
      const isTyping = target?.matches("input, textarea, [contenteditable='true']") ?? false;
      if (isTyping || spaceBlockedRef.current || !project.analysisAvailable) return;
      event.preventDefault();
      setPlaying((value) => !value);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project.analysisAvailable, spaceBlockedRef]);

  const togglePlay = useCallback(() => {
    setPlaying((value) => !value);
  }, []);

  const selectSection = useCallback(
    (name: string) => {
      setSelectedSection(name);
      const target = sections.find((item) => item.name === name);
      if (target) {
        applyProgressToDom((target.start + target.end) / 2);
      }
    },
    [applyProgressToDom]
  );

  const handleOptions = useCallback(() => {
    onSectionOptions(selectedSection);
  }, [onSectionOptions, selectedSection]);

  return (
    <div className="record-console clean-console">
      <section className="arrangement panel-shell" aria-labelledby="arrangement-title">
        <header className="arrangement-heading">
          <div className="record-title">
            <span className="section-kicker">Active record · {project.parent}</span>
            <h2 id="arrangement-title">{project.title}</h2>
            <p>{project.genre}</p>
          </div>
          <dl className="track-metrics" aria-label="Track details">
            <div>
              <dt>BPM</dt>
              <dd>{project.bpm}</dd>
            </div>
            <div>
              <dt>Key</dt>
              <dd>{project.musicalKey}</dd>
            </div>
            <div>
              <dt>Length</dt>
              <dd>{project.duration}</dd>
            </div>
          </dl>
        </header>

        <div className="transport-row">
          <button
            className="play-button"
            onClick={togglePlay}
            disabled={!project.analysisAvailable}
            aria-label={playing ? "Pause preview" : "Play preview"}
          >
            {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
          </button>
          <span className="timecode" ref={timecodeRef}>
            {project.analysisAvailable ? formatTimecode(initialProgress, totalSeconds) : "--:--"}
          </span>
          <div className="transport-rail" aria-hidden="true">
            <span
              className="transport-fill"
              ref={fillRef}
              style={{
                transform: `scaleX(${project.analysisAvailable ? initialProgress / 100 : 0})`,
              }}
            />
          </div>
          <span className="transport-end">{project.duration}</span>
          <button
            className="icon-button subtle"
            aria-label="More track options"
            onClick={handleOptions}
          >
            <MoreHorizontal size={19} />
          </button>
        </div>

        <div className={`waveform-shell ${project.analysisAvailable ? "" : "unavailable"}`}>
          <SectionStrips
            disabled={!project.analysisAvailable}
            selected={selectedSection}
            onSelect={selectSection}
          />
          <div
            className="waveform"
            aria-label={
              project.analysisAvailable
                ? `Energy waveform. ${selectedSection} selected.`
                : "No local analysis loaded for this catalog item."
            }
          >
            <WaveformBars />
            <div className="wave-grid" aria-hidden="true" />
            {project.analysisAvailable && (
              <div
                className="playhead-track"
                ref={playheadTrackRef}
                style={{ transform: `translate3d(${initialProgress}%, 0, 0)` }}
                aria-hidden="true"
              >
                <div className="playhead">
                  <span />
                </div>
              </div>
            )}
          </div>
          {!project.analysisAvailable && (
            <div className="analysis-empty">
              <Disc3 size={22} />
              <strong>Catalog context selected</strong>
              <span>Add session audio to unlock arrangement analysis.</span>
            </div>
          )}
        </div>

        <footer className="arrangement-footer">
          {project.analysisAvailable ? (
            <>
              <span className="live-label">
                <i /> SECTION 05
              </span>
              <p>
                <strong>{selectedSection}</strong> · Pull 12% density from the break so the final
                peak lands with more authority.
              </p>
              <button onClick={() => selectSection(selectedSection === "Break" ? "Peak" : "Break")}>
                Jump to {selectedSection === "Break" ? "peak" : "break"}
                <ChevronRight size={15} />
              </button>
            </>
          ) : (
            <>
              <span className="live-label muted">
                <i /> ANALYSIS OFF
              </span>
              <p>Return to the active record to resume the live energy map.</p>
              <button onClick={onReturn}>
                Open Find A Way
                <ChevronRight size={15} />
              </button>
            </>
          )}
        </footer>
      </section>

      <section className="phase-panel panel-shell" aria-labelledby="phase-title">
        <header className="hardware-heading">
          <div>
            <span className="section-kicker">Preview analysis · local</span>
            <h2 id="phase-title">Phase / motion</h2>
          </div>
          <span className={`analysis-status ${playing ? "live" : ""}`}>
            <i /> {playing ? "Tracing" : "Held"}
          </span>
        </header>
        <div className="scope-wrap">
          <div
            ref={scopeRef}
            className={`phase-scope ${playing ? "spinning" : ""}`}
            style={{ "--scope-progress": `${initialProgress * 3.6}deg` } as CSSProperties}
            aria-label="Circular phase scope showing groove score 87 and stable stereo correlation"
          >
            <span className="scope-ticks" />
            <span className="scope-track" />
            <span className="scope-signal" />
            <span className="scope-arm" />
            <span className="scope-core">
              <strong>87</strong>
              <small>GROOVE</small>
              <i>LOCKED</i>
            </span>
          </div>
        </div>
        <dl className="scope-metrics">
          <div>
            <dt>Phase</dt>
            <dd>+0.82</dd>
          </div>
          <div>
            <dt>Headroom</dt>
            <dd>
              −6.2 <small>dB</small>
            </dd>
          </div>
          <div>
            <dt>Dynamics</dt>
            <dd>
              10.8 <small>LU</small>
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
});

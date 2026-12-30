import { useState } from 'react';
import {
  CheckCircle2,
  Clapperboard,
  Film,
  Lock,
  Mic,
  Play,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
  Subtitles,
  Volume2,
  X,
} from 'lucide-react';
import { gameActions, useGameStore } from '../GameState';
import { STORY_AUDIO_ASSET_MANIFEST, STORY_EPISODES } from '../story/StoryCatalog';
import { VOICE_PROFILES, type VoiceCharacterRole } from '../audio/AudioManager';

/**
 * Full-screen cinematic letterbox Web Series cutscene player.
 * Includes:
 * - Synchronized Hindi subtitles + English hint with ON/OFF toggle
 * - Replay current shot, Next shot, Skip / Skip Intro controls
 * - Inline Voice / Music / SFX volume sliders (synced with Settings & persisted)
 * - Automatic ducking & voice-active visual indicator
 */
export function CutsceneOverlay() {
  const cutscene = useGameStore((s) => s.cutscene);
  const voiceSpeaking = useGameStore((s) => s.voiceSpeaking);
  const settings = useGameStore((s) => s.settings);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const [showMixer, setShowMixer] = useState(false);

  if (!cutscene || !cutscene.active) return null;
  const hasChoices = cutscene.choices.length > 0;

  const setMixer = (patch: Partial<typeof settings>) => {
    updateSettings(patch);
    gameActions.applySettings?.();
  };

  return (
    <div className="fixed inset-0 z-[70] flex flex-col justify-between pointer-events-none select-none">
      {/* Top Cinema Letterbox Bar */}
      <div className="w-full bg-black/95 px-3 sm:px-8 py-3 sm:py-3.5 flex flex-wrap items-center justify-between gap-2 pointer-events-auto border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <Film className="w-4 h-4 text-amber-400 shrink-0" />
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-400">
              {cutscene.isIntro ? 'JHARKHAND LIFE · WEB SERIES INTRO' : 'CINEMATIC CUTSCENE'}
            </div>
            <div className="font-hindi text-sm sm:text-base font-bold text-white leading-tight">
              {cutscene.title}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="rounded bg-white/10 px-2 py-1 font-mono text-[10px] text-slate-300">
            SHOT {cutscene.shotIndex + 1}/{cutscene.totalShots}
          </span>
          <button
            type="button"
            onClick={() => setMixer({ showSubtitles: !settings.showSubtitles })}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-bold flex items-center gap-1 ${
              settings.showSubtitles
                ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                : 'bg-white/10 text-slate-300 hover:bg-white/20'
            }`}
            title="Toggle Subtitles"
          >
            <Subtitles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{settings.showSubtitles ? 'Sub On' : 'Sub Off'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowMixer((v) => !v)}
            className="rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1.5 text-xs font-bold text-white flex items-center gap-1"
            title="Audio Mixer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Audio</span>
          </button>
          <button
            type="button"
            onClick={() => gameActions.replayCutsceneShot?.()}
            className="rounded-lg bg-sky-500/25 hover:bg-sky-500/40 border border-sky-400/40 px-2.5 py-1.5 text-xs font-bold text-sky-100 flex items-center gap-1"
            title="Replay Dialogue"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Replay</span>
          </button>
          {!hasChoices && (
            <button
              type="button"
              onClick={() => gameActions.advanceCutsceneShot?.()}
              className="rounded-lg bg-amber-500 hover:bg-amber-400 px-3 py-1.5 text-xs font-black text-slate-950 flex items-center gap-1"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Next
            </button>
          )}
          <button
            type="button"
            onClick={() => gameActions.skipCutscene?.()}
            className="rounded-lg bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-bold text-white flex items-center gap-1"
          >
            <SkipForward className="w-3.5 h-3.5" />
            {cutscene.isIntro ? 'Skip Intro' : 'Skip'}
          </button>
        </div>
      </div>

      {/* Optional Inline Story Audio Mixer (Voice / Music / SFX sliders) */}
      {showMixer && (
        <div className="mx-auto mt-2 w-full max-w-md px-4 pointer-events-auto">
          <div className="rounded-xl border border-white/15 bg-slate-950/95 p-3 shadow-2xl space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-black uppercase tracking-wider text-amber-300 text-[10px]">
                Story Audio Mixer
              </span>
              <button
                type="button"
                onClick={() => setShowMixer(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <label className="flex items-center gap-3 text-slate-200">
              <span className="w-12 font-bold">Voice</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.voiceVolume}
                onChange={(e) => setMixer({ voiceVolume: Number(e.target.value) })}
                className="flex-1 accent-emerald-400"
              />
              <span className="w-9 text-right font-mono">{Math.round(settings.voiceVolume * 100)}%</span>
            </label>
            <label className="flex items-center gap-3 text-slate-200">
              <span className="w-12 font-bold">Music</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.musicVolume}
                onChange={(e) => setMixer({ musicVolume: Number(e.target.value) })}
                className="flex-1 accent-amber-400"
              />
              <span className="w-9 text-right font-mono">{Math.round(settings.musicVolume * 100)}%</span>
            </label>
            <label className="flex items-center gap-3 text-slate-200">
              <span className="w-12 font-bold">SFX</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.envVolume}
                onChange={(e) => setMixer({ envVolume: Number(e.target.value) })}
                className="flex-1 accent-sky-400"
              />
              <span className="w-9 text-right font-mono">{Math.round(settings.envVolume * 100)}%</span>
            </label>
          </div>
        </div>
      )}

      {/* Center Branching Choice Card */}
      {hasChoices && (
        <div className="mx-auto w-full max-w-xl px-4 pointer-events-auto">
          <div className="rounded-2xl border-2 border-amber-400/70 bg-slate-950/95 p-4 sm:p-5 shadow-2xl">
            <div className="text-[10px] font-black uppercase tracking-widest text-amber-400 mb-1">
              STORY DECISION · कहानी का मोड़
            </div>
            <div className="text-sm sm:text-base font-bold text-white mb-3">
              {cutscene.choicePrompt}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {cutscene.choices.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => gameActions.selectStoryChoice?.(ch.id)}
                  className={`rounded-xl border p-3 text-left transition active:scale-[0.98] ${
                    ch.id === 'syndicate'
                      ? 'border-red-500/60 bg-red-950/60 hover:bg-red-900/70'
                      : 'border-emerald-500/60 bg-emerald-950/60 hover:bg-emerald-900/70'
                  }`}
                >
                  <div className="font-hindi text-sm font-black text-white">{ch.hindiLabel}</div>
                  <div className="text-xs font-bold text-amber-200 mt-0.5">{ch.label}</div>
                  <div className="text-[11px] text-slate-300 mt-1">{ch.consequence}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Cinema Letterbox Bar with Synchronized Hindi Subtitles */}
      <div className="w-full bg-black/95 px-4 sm:px-10 py-3.5 sm:py-5 border-t border-white/10 pointer-events-auto">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-2 mb-1.5">
            <span
              className="rounded px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-slate-950"
              style={{ backgroundColor: cutscene.badgeColor }}
            >
              {cutscene.speaker}
            </span>
            <Volume2 className={`w-3.5 h-3.5 ${voiceSpeaking.active ? 'text-emerald-400' : 'text-amber-300'}`} />
            {voiceSpeaking.active && (
              <span className="inline-flex items-end gap-0.5 h-3" aria-label="Voice active">
                <span className="w-0.5 h-2 rounded-full bg-emerald-400" />
                <span className="w-0.5 h-3 rounded-full bg-amber-300" />
                <span className="w-0.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="ml-1 text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                  {voiceSpeaking.provider === 'recorded_mp3' ? 'Studio MP3' : 'Hindi Voice'}
                </span>
              </span>
            )}
          </div>
          {settings.showSubtitles && (
            <>
              <p className="font-hindi text-base sm:text-xl font-bold text-white leading-snug">
                “{cutscene.hindi}”
              </p>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">{cutscene.english}</p>
            </>
          )}

          {/* Progress Bar */}
          <div className="mt-3 h-1 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-amber-400 transition-all duration-100"
              style={{ width: `${Math.round(cutscene.progress01 * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Story Mode Episode Selector & Voice Audio Asset Manifest Modal.
 */
export function StoryEpisodesModal() {
  const overlay = useGameStore((s) => s.overlay);
  const progress = useGameStore((s) => s.storyProgress);
  const settings = useGameStore((s) => s.settings);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const setOverlay = useGameStore((s) => s.setOverlay);
  const resetStoryProgress = useGameStore((s) => s.resetStoryProgress);
  const [showManifest, setShowManifest] = useState(false);

  if (overlay !== 'story') return null;

  const setMixer = (patch: Partial<typeof settings>) => {
    updateSettings(patch);
    gameActions.applySettings?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-5">
      <div className="hud-surface-strong w-full max-w-4xl rounded-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2">
              <Clapperboard className="w-5 h-5 text-amber-400" />
              <h2 className="font-display text-2xl font-black text-white tracking-wide">
                KOYLA NAGARI · STORY MODE
              </h2>
            </div>
            <p className="font-hindi text-xs text-amber-300">
              कोयला नगरी: राख और अंगारे · 6 Connected Crime Thriller Episodes
              {progress.choiceBranch && (
                <span className="ml-2 rounded bg-white/10 px-1.5 py-0.5 font-sans text-[10px] font-bold text-cyan-300 uppercase">
                  Path: {progress.choiceBranch}
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowManifest((v) => !v)}
              className="rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-[11px] font-bold text-slate-200"
            >
              {showManifest ? 'Episodes' : 'Audio Manifest'}
            </button>
            <button
              type="button"
              onClick={() => gameActions.startStoryIntro?.()}
              className="rounded-lg bg-amber-500 hover:bg-amber-400 px-3 py-1.5 text-xs font-black text-slate-950 flex items-center gap-1"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Play Intro
            </button>
            <button
              type="button"
              onClick={() => setOverlay('none')}
              className="min-h-[36px] min-w-[36px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
              aria-label="Close story mode"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Dedicated Story Audio Controls Bar */}
        <div className="px-4 sm:px-5 py-2.5 border-b border-white/10 bg-black/35 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-slate-200">
          <label className="flex items-center gap-2">
            <span className="font-bold text-emerald-300">Voice</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.voiceVolume}
              onChange={(e) => setMixer({ voiceVolume: Number(e.target.value) })}
              className="w-20 accent-emerald-400"
            />
          </label>
          <label className="flex items-center gap-2">
            <span className="font-bold text-amber-300">Music</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.musicVolume}
              onChange={(e) => setMixer({ musicVolume: Number(e.target.value) })}
              className="w-20 accent-amber-400"
            />
          </label>
          <label className="flex items-center gap-2">
            <span className="font-bold text-sky-300">SFX</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.envVolume}
              onChange={(e) => setMixer({ envVolume: Number(e.target.value) })}
              className="w-20 accent-sky-400"
            />
          </label>
          <button
            type="button"
            onClick={() => setMixer({ showSubtitles: !settings.showSubtitles })}
            className={`ml-auto rounded px-2.5 py-1 font-bold flex items-center gap-1 ${
              settings.showSubtitles
                ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                : 'bg-white/10 text-slate-400'
            }`}
          >
            <Subtitles className="w-3.5 h-3.5" />
            Subtitles: {settings.showSubtitles ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {showManifest ? (
            <div className="space-y-3">
              <div className="rounded-xl border border-emerald-400/35 bg-emerald-950/30 p-3 text-xs text-emerald-100">
                <div className="font-black uppercase tracking-wider text-emerald-300 mb-1">
                  Offline Music Tracks Packaged (6 / 6)
                </div>
                <p className="text-[11px] text-emerald-100/90">
                  Original looping MP3 beds saved in <code className="font-mono text-emerald-300">public/audio/story/music/</code>:
                  thriller, station, mine, race, forest, and finale — auto-ducking smoothly during dialogue.
                </p>
              </div>

              <div className="rounded-xl border border-amber-400/35 bg-amber-950/35 p-3.5 text-xs text-amber-100 space-y-1.5">
                <div className="flex items-center gap-1.5 font-black uppercase tracking-wider text-amber-300">
                  <Mic className="w-3.5 h-3.5" />
                  Voice Engine Status
                </div>
                <p>
                  {gameActions.getVoiceProviderLabel?.() ??
                    'Hindi Web Speech (hi-IN) · External ElevenLabs/Cloud TTS not configured'}
                </p>
                <p className="text-[11px] text-amber-200/80">
                  No API keys are shipped in this app. Drop recorded/TTS Hindi MP3s into{' '}
                  <code className="font-mono text-amber-300">public/audio/story/</code> and add their filenames to{' '}
                  <code className="font-mono text-amber-300">manifest.json → files</code> to override Web Speech automatically.
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="text-[10px] font-black uppercase tracking-wider text-slate-300 mb-2">
                  Character Hindi Voice Tester (Distinct Pitch, Rate & Gender Hint)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(Object.keys(VOICE_PROFILES) as VoiceCharacterRole[]).map((role) => {
                    const prof = VOICE_PROFILES[role];
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => {
                          gameActions.unlockAudio?.();
                          gameActions.speakCharacterDialogue?.(role, prof.sampleHindi);
                        }}
                        className="rounded-lg border border-white/15 bg-slate-900/90 hover:border-amber-400/60 hover:bg-slate-800 px-2.5 py-2 text-left transition"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-bold text-white">{prof.label}</span>
                          <Volume2 className="w-3 h-3 text-amber-400 shrink-0" />
                        </div>
                        <div className="font-hindi text-[10px] text-amber-200 truncate">{prof.hindiLabel}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-1.5">
                {STORY_AUDIO_ASSET_MANIFEST.requiredAssets.map((a) => (
                  <div
                    key={a.key}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                  >
                    <code className="font-mono text-cyan-300 text-[11px]">{a.key}</code>
                    <span className="font-hindi text-slate-300 truncate max-w-md">{a.hindi}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {STORY_EPISODES.map((ep, idx) => {
                  const completed = progress.completedEpisodes.includes(ep.id);
                  const active = progress.activeEpisodeId === ep.id;
                  const unlocked =
                    idx === 0 ||
                    completed ||
                    active ||
                    progress.completedEpisodes.includes(STORY_EPISODES[idx - 1].id);

                  return (
                    <div
                      key={ep.id}
                      className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 ${
                        completed
                          ? 'border-emerald-500/45 bg-emerald-950/25'
                          : active
                            ? 'border-amber-400/75 bg-amber-950/30'
                            : unlocked
                              ? 'border-white/15 bg-white/5'
                              : 'border-white/10 bg-black/30 opacity-70'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                              Episode {ep.number} · {ep.locationLabel}
                            </div>
                            <h3 className="text-base font-black text-white">{ep.title}</h3>
                            <div className="font-hindi text-xs font-bold text-amber-200">{ep.hindiTitle}</div>
                          </div>
                          {completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                          ) : !unlocked ? (
                            <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                          ) : null}
                        </div>
                        <p className="text-xs text-slate-300 mt-1.5 leading-snug">{ep.summary}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-bold">
                          <span className="rounded bg-white/10 px-2 py-0.5 text-emerald-300">
                            +₹{ep.rewardMoney.toLocaleString()}
                          </span>
                          <span className="rounded bg-white/10 px-2 py-0.5 text-cyan-300">
                            +{ep.rewardXp} XP
                          </span>
                          {ep.endingChoices && (
                            <span className="rounded bg-red-500/20 px-2 py-0.5 text-red-200">
                              Branching Choice
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <button
                          type="button"
                          disabled={!unlocked}
                          onClick={() => gameActions.startStoryEpisode?.(ep.id)}
                          className="rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-white/10 disabled:text-slate-400 px-3 py-1.5 text-[11px] font-black text-slate-950"
                        >
                          {completed ? 'Replay Mission' : active ? 'Resume GPS' : 'Start Episode'}
                        </button>
                        <button
                          type="button"
                          onClick={() => gameActions.watchEpisodeCutscene?.(ep.id)}
                          className="rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-[11px] font-bold text-white"
                        >
                          Watch Cutscene
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <span className="text-[11px] text-slate-400">
                  Completed {progress.completedEpisodes.length} / {STORY_EPISODES.length} Episodes
                </span>
                <button
                  type="button"
                  onClick={() => resetStoryProgress()}
                  className="rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-[11px] font-bold text-slate-200 flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Story
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

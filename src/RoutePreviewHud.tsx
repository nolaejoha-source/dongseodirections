import { useMemo, type CSSProperties } from 'react'
import {
  CornerUpLeft,
  CornerUpRight,
  FastForward,
  Flag,
  Navigation,
  Pause,
  Play,
  Rewind,
  RotateCcw,
  X,
} from 'lucide-react'
import type { Language } from './data'
import { classifySlope, type ActiveRouteData, type RouteSamplePoint } from './FirstPerson3DNavigator'
import { EXT_UI_COPY } from './i18nCatalog'

export default function RoutePreviewHud({
  route,
  samples,
  totalDistance,
  currentSample,
  previewDist,
  isPlaying,
  speed,
  cameraLock,
  mapViewMode,
  onTogglePlay,
  onRewind,
  onForward,
  onRestart,
  onScrub,
  onCycleSpeed,
  onRecenterCamera,
  onToggleMapViewMode,
  onCancel,
  language,
}: {
  route: ActiveRouteData
  samples: RouteSamplePoint[]
  totalDistance: number
  currentSample: RouteSamplePoint
  previewDist: number
  isPlaying: boolean
  speed: 1 | 1.5 | 2
  cameraLock: boolean
  mapViewMode: '2d' | '3d'
  onTogglePlay: () => void
  onRewind: () => void
  onForward: () => void
  onRestart: () => void
  onScrub: (distM: number) => void
  onCycleSpeed: () => void
  onRecenterCamera: () => void
  onToggleMapViewMode: () => void
  onCancel: () => void
  language: Language
}) {
  const tx = EXT_UI_COPY[language]
  const safeTotal = Math.max(1, totalDistance)
  const walkedDist = Math.max(0, Math.min(safeTotal, previewDist))
  const remainingDist = Math.max(0, Math.round(safeTotal - walkedDist))
  const progressPct = Math.min(100, Math.round((walkedDist / safeTotal) * 100))
  const isAtEnd = walkedDist >= safeTotal - 0.5
  const remainingMin =
    remainingDist <= 5 ? 0 : Math.max(1, Math.ceil((remainingDist / safeTotal) * route.estimated_minutes))

  const currentSlopeInfo = classifySlope(currentSample.slope_pct, currentSample.is_step_free, language)

  const turnGuidance = useMemo(() => {
    if (remainingDist <= 4) {
      return {
        type: 'arrived' as const,
        title: tx.arrivedTitle(route.destinationName),
      }
    }
    const maxLookDist = Math.min(safeTotal, walkedDist + 42)
    let turnCandidate: { diff: number; distToTurn: number } | null = null
    for (const s of samples) {
      if (s.distFromStart <= walkedDist + 4) continue
      if (s.distFromStart > maxLookDist) break
      let diff = s.headingDeg - currentSample.headingDeg
      while (diff > 180) diff -= 360
      while (diff < -180) diff += 360
      if (Math.abs(diff) > 24) {
        turnCandidate = {
          diff,
          distToTurn: Math.max(4, Math.round(s.distFromStart - walkedDist)),
        }
        break
      }
    }
    if (turnCandidate) {
      return {
        type: turnCandidate.diff > 0 ? ('right' as const) : ('left' as const),
        title:
          turnCandidate.diff > 0
            ? tx.turnRightTitle(turnCandidate.distToTurn)
            : tx.turnLeftTitle(turnCandidate.distToTurn),
      }
    }
    return {
      type: 'straight' as const,
      title: tx.straightTitle(remainingDist, currentSample.nearBuildingName),
    }
  }, [currentSample, samples, walkedDist, remainingDist, safeTotal, route.destinationName, tx])

  const primaryLabel = isPlaying ? tx.pauseBtn : isAtEnd ? tx.previewRestartBtn : tx.previewResumeBtn

  return (
    <section className="route-preview-hud" role="region" aria-label={tx.previewBadge}>
      <div className="preview-hud-top">
        <div className="preview-turn-icon" aria-hidden="true">
          {turnGuidance.type === 'arrived' ? (
            <Flag size={16} />
          ) : turnGuidance.type === 'left' ? (
            <CornerUpLeft size={17} />
          ) : turnGuidance.type === 'right' ? (
            <CornerUpRight size={17} />
          ) : (
            <Navigation size={16} />
          )}
        </div>
        <div className="preview-hud-heading">
          <div className="preview-title-row">
            <span className="preview-badge-pill">{tx.previewBadge}</span>
            <strong>{turnGuidance.title}</strong>
          </div>
          <div className="preview-meta-row">
            <span className="preview-remain-text">{tx.remainMeta(remainingDist, remainingMin, progressPct)}</span>
            <span className="naver2d-slope-tag" style={{ background: currentSlopeInfo.color }}>
              {currentSlopeInfo.shortLabel}
            </span>
          </div>
        </div>
        <button
          type="button"
          className="preview-cancel-btn"
          onClick={onCancel}
          aria-label={tx.previewStopBtn}
          title={tx.previewStopBtn}
        >
          <X size={14} />
          <span>{tx.cancelBtn}</span>
        </button>
      </div>

      <div className="preview-timeline-row">
        <div className="preview-endpoints">
          <span className="preview-endpoint start">{route.startName}</span>
          <span className="preview-dist-readout">
            {Math.round(walkedDist)}m / {Math.round(safeTotal)}m
          </span>
          <span className="preview-endpoint end">{route.destinationName}</span>
        </div>
        <input
          type="range"
          className="preview-scrubber"
          min={0}
          max={safeTotal}
          step={0.5}
          value={walkedDist}
          onChange={(e) => onScrub(Number(e.target.value))}
          aria-label={`${tx.previewBadge} (${progressPct}%)`}
          style={{ '--preview-pct': `${progressPct}%` } as CSSProperties}
        />
      </div>

      <div className="preview-controls-row">
        <button
          type="button"
          className="preview-ctrl-btn"
          onClick={onRestart}
          title={tx.previewRestartBtn}
          aria-label={tx.previewRestartBtn}
        >
          <RotateCcw size={13} />
          <span>{tx.previewRestartBtn}</span>
        </button>
        <button
          type="button"
          className="preview-ctrl-btn"
          onClick={onRewind}
          disabled={walkedDist <= 0.1}
          title={tx.previewRewindBtn}
          aria-label={tx.previewRewindBtn}
        >
          <Rewind size={13} />
          <span>{tx.previewRewindBtn}</span>
        </button>
        <button
          type="button"
          className={isPlaying ? 'preview-ctrl-btn primary playing' : 'preview-ctrl-btn primary'}
          onClick={onTogglePlay}
          title={primaryLabel}
          aria-label={primaryLabel}
        >
          {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          <span>{primaryLabel}</span>
        </button>
        <button
          type="button"
          className="preview-ctrl-btn"
          onClick={onForward}
          disabled={isAtEnd}
          title={tx.previewForwardBtn}
          aria-label={tx.previewForwardBtn}
        >
          <FastForward size={13} />
          <span>{tx.previewForwardBtn}</span>
        </button>
        <button
          type="button"
          className="preview-ctrl-btn speed"
          onClick={onCycleSpeed}
          title={tx.speedBtn(speed)}
          aria-label={tx.speedBtn(speed)}
        >
          <span>{speed}x</span>
        </button>
        <button
          type="button"
          className="preview-ctrl-btn mode"
          onClick={onToggleMapViewMode}
          title={mapViewMode === '3d' ? tx.switchTo2DBtn : tx.switchTo3DBtn}
        >
          <span>{mapViewMode === '3d' ? '2D' : '3D'}</span>
        </button>
        {!cameraLock && (
          <button
            type="button"
            className="preview-ctrl-btn recenter"
            onClick={onRecenterCamera}
            title={tx.previewRecenterBtn}
          >
            <Navigation size={12} />
            <span>{tx.previewRecenterBtn}</span>
          </button>
        )}
      </div>
    </section>
  )
}

import React, { useState } from 'react';
import { Activity, Copy, Check, ChevronDown, ChevronUp, Map, Sun, Moon } from 'lucide-react';
import { formatMatchClock, getMatchPeriod } from '../data/initialMatch';

export default function LiveHud({
  matchState,
  stadium,
  selectedSeat,
  debugMode,
  cameraDebug,
  onBackToMap,
  timeOfDay = 'day',
  onToggleTimeOfDay,
}) {
  const [feedOpen, setFeedOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 820 : true
  );
  const [copied, setCopied] = useState(false);

  const { teams, score, elapsedSeconds, isRunning, stats, events, activeAlert } = matchState;
  const clock = formatMatchClock(elapsedSeconds);
  const period = getMatchPeriod(elapsedSeconds);
  const possessionAway = 100 - stats.possessionHome;

  const handleCopyCoords = () => {
    if (!cameraDebug) return;
    const snippet = `posicao: [${cameraDebug.x}, ${cameraDebug.y}, ${cameraDebug.z}], fov: ${cameraDebug.fov}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(snippet).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      });
    }
  };

  return (
    <div className="hud-layer">
      {/* Botões superiores esquerdos: Voltar ao mapa e alternar Dia/Noite */}
      <div className="top-left-actions">
        {onBackToMap && (
          <button type="button" className="back-to-map-btn" onClick={onBackToMap}>
            <Map size={15} />
            <span>Mapa</span>
          </button>
        )}
        {onToggleTimeOfDay && (
          <button
            type="button"
            className="back-to-map-btn"
            onClick={onToggleTimeOfDay}
            title="Alternar iluminação Dia / Noite"
          >
            {timeOfDay === 'day' ? <Sun size={15} /> : <Moon size={15} />}
            <span>{timeOfDay === 'day' ? 'Dia' : 'Noite'}</span>
          </button>
        )}
      </div>

      {/* Canto Superior: Placar ao vivo, cronômetro e status */}
      <header className="hud-top-bar">
        <div className="scoreboard-pill">
          <div className="team-side home">
            <span className="team-badge" style={{ backgroundColor: teams.home.color }} />
            <span className="team-name-full">{teams.home.name}</span>
            <span className="team-name-short">{teams.home.shortName}</span>
          </div>

          <div className="score-center">
            <span className="score-digit">{score.home}</span>
            <span className="score-sep">×</span>
            <span className="score-digit">{score.away}</span>
          </div>

          <div className="team-side away">
            <span className="team-name-short">{teams.away.shortName}</span>
            <span className="team-name-full">{teams.away.name}</span>
            <span className="team-badge" style={{ backgroundColor: teams.away.color }} />
          </div>

          <div className="match-clock-box">
            <span className={`live-dot ${isRunning ? 'is-live' : ''}`} />
            <span className="clock-time">{clock}</span>
            <span className="clock-period">{period}</span>
          </div>
        </div>

        <div className="hud-view-hint">
          <span>
            {stadium?.shortName} • {selectedSeat.nome}
          </span>
          <span className="hint-divider">•</span>
          <span>Arraste para olhar ao redor</span>
        </div>
      </header>

      {/* Alerta visual de evento importante */}
      {activeAlert && (
        <div
          className="event-toast"
          style={{ '--alert-color': activeAlert.alertColor || '#38bdf8' }}
          role="status"
          aria-live="polite"
        >
          <span className="event-toast-icon">{activeAlert.icon}</span>
          <div>
            <strong>
              {activeAlert.minute}&apos; {activeAlert.title}
            </strong>
            <p>{activeAlert.description}</p>
          </div>
        </div>
      )}

      {/* Modo Debug Câmera (coordenadas em tempo real) */}
      {debugMode && cameraDebug && (
        <aside className="camera-debug-card" aria-label="Modo Debug Câmera">
          <div className="debug-header">
            <span>DEBUG CÂMERA</span>
            <button type="button" className="debug-copy-btn" onClick={handleCopyCoords}>
              {copied ? <Check size={12} /> : <Copy size={12} />}
              <span>{copied ? 'Copiado' : 'Copiar'}</span>
            </button>
          </div>
          <div className="debug-grid">
            <span>X: {cameraDebug.x}</span>
            <span>Y: {cameraDebug.y}</span>
            <span>Z: {cameraDebug.z}</span>
            <span>FOV: {cameraDebug.fov}°</span>
            <span>Yaw: {cameraDebug.yawDeg}°</span>
            <span>Pitch: {cameraDebug.pitchDeg}°</span>
          </div>
        </aside>
      )}

      {/* Canto Inferior Esquerdo: Feed compacto e estatísticas rápidas */}
      <aside className={`hud-feed-card ${feedOpen ? 'is-open' : 'is-collapsed'}`} aria-label="Eventos e estatísticas">
        <button
          type="button"
          className="hud-feed-header"
          onClick={() => setFeedOpen((prev) => !prev)}
          aria-expanded={feedOpen}
        >
          <span className="feed-title">
            <Activity size={14} />
            Ao Vivo & Estatísticas
          </span>
          {feedOpen ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
        </button>

        {feedOpen && (
          <div className="hud-feed-body">
            {/* Estatísticas rápidas */}
            <div className="quick-stats">
              <div className="stat-row">
                <span>{stats.possessionHome}%</span>
                <span className="stat-label">Posse</span>
                <span>{possessionAway}%</span>
              </div>
              <div
                className="possession-bar"
                style={{ backgroundColor: teams.away.color }}
              >
                <div
                  className="possession-fill"
                  style={{ width: `${stats.possessionHome}%`, backgroundColor: teams.home.color }}
                />
              </div>
              <div className="stat-metrics-row">
                <div>
                  <small>Finalizações</small>
                  <strong>
                    {stats.shotsHome} - {stats.shotsAway}
                  </strong>
                </div>
                <div>
                  <small>Escanteios</small>
                  <strong>
                    {stats.cornersHome} - {stats.cornersAway}
                  </strong>
                </div>
                <div>
                  <small>Amarelos</small>
                  <strong>
                    {stats.yellowCardsHome} - {stats.yellowCardsAway}
                  </strong>
                </div>
              </div>
            </div>

            {/* Feed dos últimos eventos */}
            <ul className="event-feed-list">
              {events.slice(0, 4).map((evt) => (
                <li key={evt.id} className="event-feed-item">
                  <span className="event-min">{evt.minute}&apos;</span>
                  <span className="event-ico">{evt.icon}</span>
                  <div className="event-text">
                    <strong>{evt.title}</strong>
                    <span>{evt.description}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>
    </div>
  );
}

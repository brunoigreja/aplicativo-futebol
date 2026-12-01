import React, { useState } from 'react';
import { Play, Pause, RotateCcw, Sliders, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';

const SPEED_OPTIONS = [1, 5, 15];

export default function MatchSimulator({
  matchState,
  onToggleRun,
  onResetMatch,
  onChangeSpeed,
  onToggleAutoEvents,
  onTriggerEvent,
}) {
  const [open, setOpen] = useState(false);

  return (
    <aside className={`simulator-drawer ${open ? 'is-open' : 'is-closed'}`} aria-label="Simulador de partida">
      <button
        type="button"
        className="simulator-toggle-btn"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
      >
        <Sliders size={15} />
        <span>Simulador</span>
        {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
      </button>

      {open && (
        <div className="simulator-body">
          <div className="sim-section">
            <span className="sim-label">Controle do Tempo</span>
            <div className="sim-row">
              <button
                type="button"
                className={`sim-btn primary ${matchState.isRunning ? 'is-running' : ''}`}
                onClick={onToggleRun}
              >
                {matchState.isRunning ? <Pause size={14} /> : <Play size={14} />}
                <span>{matchState.isRunning ? 'Pausar' : 'Iniciar'}</span>
              </button>

              <button type="button" className="sim-btn" onClick={onResetMatch}>
                <RotateCcw size={14} />
                <span>Reiniciar</span>
              </button>
            </div>
          </div>

          <div className="sim-section">
            <span className="sim-label">Velocidade</span>
            <div className="sim-speed-group">
              {SPEED_OPTIONS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  className={`sim-speed-btn ${matchState.speed === spd ? 'is-active' : ''}`}
                  onClick={() => onChangeSpeed(spd)}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          <div className="sim-section">
            <label className="sim-auto-toggle">
              <input
                type="checkbox"
                checked={matchState.autoEvents}
                onChange={onToggleAutoEvents}
              />
              <Sparkles size={14} />
              <span>Modo Automático de Eventos</span>
            </label>
          </div>

          <div className="sim-section">
            <span className="sim-label">Disparar Evento Manual</span>
            <div className="sim-events-grid">
              <button type="button" className="sim-evt-btn goal-home" onClick={() => onTriggerEvent('goal_home')}>
                ⚽ Gol {matchState.teams.home.shortName}
              </button>
              <button type="button" className="sim-evt-btn goal-away" onClick={() => onTriggerEvent('goal_away')}>
                ⚽ Gol {matchState.teams.away.shortName}
              </button>
              <button type="button" className="sim-evt-btn" onClick={() => onTriggerEvent('corner')}>
                🚩 Escanteio
              </button>
              <button type="button" className="sim-evt-btn" onClick={() => onTriggerEvent('yellow_card')}>
                🟨 Cartão Amarelo
              </button>
              <button type="button" className="sim-evt-btn full-span" onClick={() => onTriggerEvent('substitution')}>
                🔄 Substituição
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

import React, { useState } from 'react';
import { Compass, Crosshair, Eye, ChevronUp, ChevronDown } from 'lucide-react';
import { SECTORS as DEFAULT_SECTORS, SEATS as DEFAULT_SEATS } from '../data/seats';

export default function SeatSelector({
  stadium,
  sectors = DEFAULT_SECTORS,
  seats = DEFAULT_SEATS,
  selectedSeat,
  onSelectSeat,
  onResetLook,
  debugMode,
  onToggleDebug,
}) {
  const [expanded, setExpanded] = useState(true);
  const [activeSectorTab, setActiveSectorTab] = useState(selectedSeat.setor);

  const handleSectorSelect = (sectorId) => {
    setActiveSectorTab(sectorId);
    const firstInSector = seats.find((s) => s.setor === sectorId);
    if (firstInSector && selectedSeat.setor !== sectorId) {
      onSelectSeat(firstInSector);
    }
  };

  const visibleSeats = seats.filter((s) => s.setor === activeSectorTab);

  return (
    <section className={`seat-panel ${expanded ? 'is-open' : 'is-collapsed'}`} aria-label="Seletor de assentos">
      <div className="seat-panel-header">
        <button
          type="button"
          className="seat-panel-toggle"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
        >
          <Compass size={16} />
          <span>{stadium?.shortName || 'Estádio'} • Setores</span>
          <span className="seat-current-chip">{selectedSeat.nome}</span>
          {expanded ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
        </button>

        <div className="seat-quick-actions">
          <button
            type="button"
            className="icon-pill-btn"
            onClick={onResetLook}
            title="Centralizar visão no campo"
          >
            <Crosshair size={14} />
            <span className="hide-xs">Centralizar</span>
          </button>
          <button
            type="button"
            className={`icon-pill-btn ${debugMode ? 'is-active' : ''}`}
            onClick={onToggleDebug}
            title="Modo Debug Câmera"
          >
            <Eye size={14} />
            <span className="hide-xs">Debug</span>
          </button>
        </div>
      </div>

      {expanded && (
        <div className="seat-panel-body">
          {/* Mapa tático simplificado do estádio para clique direto no setor */}
          <div className="mini-stadium-map" aria-label="Mapa de setores do estádio">
            <button
              type="button"
              className={`map-sector map-norte ${activeSectorTab === 'Norte' ? 'is-active' : ''}`}
              onClick={() => handleSectorSelect('Norte')}
              title="Arquibancada Norte - Gol Norte / Visitante"
            >
              Norte
            </button>

            <div className="map-middle-row">
              <button
                type="button"
                className={`map-sector map-oeste ${activeSectorTab === 'Oeste' ? 'is-active' : ''}`}
                onClick={() => handleSectorSelect('Oeste')}
                title="Setor Oeste - Camarote Morumbis e Área Técnica"
              >
                Oeste
              </button>

              <div className="map-pitch-preview" aria-hidden="true">
                <div className="map-pitch-line" />
                <div className="map-pitch-circle" />
              </div>

              <button
                type="button"
                className={`map-sector map-leste ${activeSectorTab === 'Leste' ? 'is-active' : ''}`}
                onClick={() => handleSectorSelect('Leste')}
                title="Setor Leste - Cadeiras Centrais"
              >
                Leste
              </button>
            </div>

            <button
              type="button"
              className={`map-sector map-sul ${activeSectorTab === 'Sul' ? 'is-active' : ''}`}
              onClick={() => handleSectorSelect('Sul')}
              title={`Arquibancada Sul - Torcida ${stadium?.match?.home?.shortName || 'Mandante'}`}
            >
              Sul ({stadium?.match?.home?.shortName || 'Casa'})
            </button>
          </div>

          {/* Lista de setores e pontos de vista */}
          <div className="seat-list-area">
            <div className="sector-tabs" role="tablist">
              {sectors.map((sector) => (
                <button
                  key={sector.id}
                  type="button"
                  role="tab"
                  aria-selected={activeSectorTab === sector.id}
                  className={`sector-tab ${activeSectorTab === sector.id ? 'is-active' : ''}`}
                  style={{ '--sector-color': sector.color }}
                  onClick={() => handleSectorSelect(sector.id)}
                >
                  <span className="sector-dot" />
                  <span>{sector.shortLabel}</span>
                </button>
              ))}
            </div>

            <div className="seat-cards">
              {visibleSeats.map((seat) => {
                const isSelected = seat.id === selectedSeat.id;
                const sectorMeta = sectors.find((sec) => sec.id === seat.setor);
                return (
                  <button
                    key={seat.id}
                    type="button"
                    className={`seat-card ${isSelected ? 'is-selected' : ''}`}
                    style={{ '--sector-color': sectorMeta?.color || '#38bdf8' }}
                    onClick={() => onSelectSeat(seat)}
                  >
                    <div className="seat-card-top">
                      <strong>{seat.nome}</strong>
                      <span className="seat-level-badge">{seat.nivel}</span>
                    </div>
                    <p>{seat.descricao}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

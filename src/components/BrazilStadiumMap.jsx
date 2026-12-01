import React, { useMemo, useState } from 'react';
import { Search, Radio, MapPin, ArrowRight, Users } from 'lucide-react';
import { BRAZIL_OUTLINE_PATH, SOUTH_AMERICA_BG_PATH, STADIUMS } from '../data/stadiums';

/**
 * Miniatura SVG estilizada em perspectiva 3D para representar cada estádio no mapa.
 */
function MiniatureStadiumSvg({ variant, accentColor, isHovered }) {
  const scale = isHovered ? 1.18 : 1;

  if (variant === 'rect-arena') {
    return (
      <g transform={`scale(${scale})`}>
        <ellipse cx="0" cy="8" rx="22" ry="11" fill="rgba(0,0,0,0.45)" />
        <rect x="-20" y="-10" width="40" height="22" rx="5" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.6" />
        <rect x="-15" y="-6" width="30" height="14" rx="3" fill="#0f172a" stroke={accentColor} strokeWidth="1.4" />
        <rect x="-10" y="-3" width="20" height="8" rx="1.5" fill="#1f7a39" />
        <line x1="0" y1="-3" x2="0" y2="5" stroke="rgba(255,255,255,0.65)" strokeWidth="0.8" />
        <rect x="-21" y="-11" width="42" height="5" rx="2" fill="#e2e8f0" opacity="0.82" />
      </g>
    );
  }

  if (variant === 'oval-tricolor') {
    return (
      <g transform={`scale(${scale})`}>
        <ellipse cx="0" cy="9" rx="25" ry="12" fill="rgba(0,0,0,0.5)" />
        <ellipse cx="0" cy="2" rx="23" ry="13" fill="#cbd5e1" stroke="#dc2626" strokeWidth="1.8" />
        <ellipse cx="0" cy="1" rx="19" ry="10" fill="#18181b" stroke="#f8fafc" strokeWidth="1.2" />
        <ellipse cx="0" cy="1" rx="15" ry="7.5" fill="#8f3929" />
        <rect x="-10" y="-3.5" width="20" height="9" rx="2" fill="#228b40" />
        <line x1="0" y1="-3.5" x2="0" y2="5.5" stroke="rgba(255,255,255,0.75)" strokeWidth="0.8" />
      </g>
    );
  }

  return (
    <g transform={`scale(${scale})`}>
      <ellipse cx="0" cy="9" rx="24" ry="11" fill="rgba(0,0,0,0.45)" />
      <ellipse cx="0" cy="1" rx="22" ry="12.5" fill="#334155" stroke="#e2e8f0" strokeWidth="1.6" />
      {variant === 'oval-ribs' && (
        <g stroke="#cbd5e1" strokeWidth="1.1" opacity="0.7">
          <line x1="-18" y1="-5" x2="-12" y2="-2" />
          <line x1="-9" y1="-9" x2="-6" y2="-4" />
          <line x1="0" y1="-10" x2="0" y2="-5" />
          <line x1="9" y1="-9" x2="6" y2="-4" />
          <line x1="18" y1="-5" x2="12" y2="-2" />
        </g>
      )}
      <ellipse cx="0" cy="1" rx="16.5" ry="9" fill="#0f172a" stroke={accentColor} strokeWidth="1.4" />
      <rect x="-10" y="-3.5" width="20" height="9" rx="2" fill="#1f7a39" />
      <line x1="0" y1="-3.5" x2="0" y2="5.5" stroke="rgba(255,255,255,0.65)" strokeWidth="0.8" />
    </g>
  );
}

function getLabelOffset(labelPos) {
  switch (labelPos) {
    case 'left':
      return { x: -30, y: 2, anchor: 'end' };
    case 'top':
      return { x: 0, y: -22, anchor: 'middle' };
    case 'top-right':
      return { x: 26, y: -12, anchor: 'start' };
    case 'right':
    default:
      return { x: 28, y: 2, anchor: 'start' };
  }
}

export default function BrazilStadiumMap({ onSelectStadium }) {
  const [search, setSearch] = useState('');
  const [onlyLive, setOnlyLive] = useState(false);
  const [hoveredId, setHoveredId] = useState('morumbis');

  const filteredStadiums = useMemo(() => {
    const q = search.trim().toLowerCase();
    return STADIUMS.filter((stadium) => {
      if (onlyLive && !stadium.match.isLive) return false;
      if (!q) return true;
      const haystack = [
        stadium.name,
        stadium.shortName,
        stadium.city,
        stadium.state,
        stadium.match.home.name,
        stadium.match.home.shortName,
        stadium.match.away.name,
        stadium.match.away.shortName,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [search, onlyLive]);

  const visibleIds = useMemo(() => new Set(filteredStadiums.map((s) => s.id)), [filteredStadiums]);
  const highlightedStadium =
    STADIUMS.find((s) => s.id === hoveredId) || filteredStadiums[0] || STADIUMS[0];

  const liveCount = STADIUMS.filter((s) => s.match.isLive).length;

  return (
    <div className="map-screen">
      {/* Barra Superior */}
      <header className="map-header">
        <div className="map-brand">
          <span className="map-brand-badge">3D LIVE</span>
          <div>
            <h1>ArenaBrasil 3D</h1>
            <p>Clique no estádio do mapa onde o seu time está jogando para entrar na arquibancada</p>
          </div>
        </div>

        <div className="map-controls">
          <div className="map-search-box">
            <Search size={15} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar time, estádio ou cidade..."
              aria-label="Buscar time, estádio ou cidade"
            />
          </div>

          <div className="map-filter-pills">
            <button
              type="button"
              className={`map-filter-btn ${!onlyLive ? 'is-active' : ''}`}
              onClick={() => setOnlyLive(false)}
            >
              Todos ({STADIUMS.length})
            </button>
            <button
              type="button"
              className={`map-filter-btn live ${onlyLive ? 'is-active' : ''}`}
              onClick={() => setOnlyLive(true)}
            >
              <Radio size={13} />
              Ao Vivo ({liveCount})
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal: Mapa do Brasil + Lista de Partidas */}
      <div className="map-workspace">
        <div className="brazil-map-stage">
          <svg
            viewBox="0 0 760 660"
            className="brazil-svg"
            role="img"
            aria-label="Mapa interativo dos estádios do Brasil"
          >
            <defs>
              <radialGradient id="oceanGlow" cx="55%" cy="45%" r="65%">
                <stop offset="0%" stopColor="#0f2942" />
                <stop offset="100%" stopColor="#060d1a" />
              </radialGradient>
              <linearGradient id="brazilLand" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="55%" stopColor="#263449" />
                <stop offset="100%" stopColor="#1a2538" />
              </linearGradient>
              <filter id="landShadow" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#000000" floodOpacity="0.55" />
              </filter>
            </defs>

            {/* Oceano e grade tática */}
            <rect width="760" height="660" fill="url(#oceanGlow)" rx="18" />
            <g stroke="rgba(148, 163, 184, 0.08)" strokeWidth="1">
              <line x1="0" y1="165" x2="760" y2="165" />
              <line x1="0" y1="330" x2="760" y2="330" />
              <line x1="0" y1="495" x2="760" y2="495" />
              <line x1="190" y1="0" x2="190" y2="660" />
              <line x1="380" y1="0" x2="380" y2="660" />
              <line x1="570" y1="0" x2="570" y2="660" />
            </g>

            {/* América do Sul vizinha (contexto) */}
            <path
              d={SOUTH_AMERICA_BG_PATH}
              fill="#111927"
              stroke="rgba(148, 163, 184, 0.14)"
              strokeWidth="1.5"
            />

            {/* Mapa do Brasil */}
            <path
              d={BRAZIL_OUTLINE_PATH}
              fill="url(#brazilLand)"
              stroke="rgba(56, 189, 248, 0.45)"
              strokeWidth="2.2"
              filter="url(#landShadow)"
            />

            {/* Marca d'água sutil no oceano */}
            <text
              x="618"
              y="565"
              textAnchor="middle"
              fill="rgba(226, 232, 240, 0.16)"
              fontSize="24"
              fontWeight="800"
              letterSpacing="2"
            >
              BRASIL
            </text>
            <text
              x="618"
              y="587"
              textAnchor="middle"
              fill="rgba(56, 189, 248, 0.28)"
              fontSize="11"
              fontWeight="700"
              letterSpacing="1.6"
            >
              ESTÁDIOS 3D AO VIVO
            </text>

            {/* Marcadores com miniaturas dos estádios */}
            {STADIUMS.map((stadium) => {
              const isMatchVisible = visibleIds.has(stadium.id);
              const isHovered = hoveredId === stadium.id;
              const offset = getLabelOffset(stadium.labelPos);
              const scoreText = `${stadium.match.home.shortName} ${stadium.match.initialScore.home}×${stadium.match.initialScore.away} ${stadium.match.away.shortName}`;

              return (
                <g
                  key={stadium.id}
                  className={`map-stadium-node ${isHovered ? 'is-hovered' : ''} ${
                    isMatchVisible ? '' : 'is-dimmed'
                  }`}
                  transform={`translate(${stadium.mapX}, ${stadium.mapY})`}
                  onMouseEnter={() => setHoveredId(stadium.id)}
                  onFocus={() => setHoveredId(stadium.id)}
                  onClick={() => onSelectStadium(stadium)}
                  role="button"
                  tabIndex={0}
                  aria-label={`Entrar no ${stadium.name} em ${stadium.city}: ${stadium.match.home.name} contra ${stadium.match.away.name}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectStadium(stadium);
                    }
                  }}
                >
                  {/* Halo de destaque */}
                  {isHovered && (
                    <circle
                      r="30"
                      fill="none"
                      stroke={stadium.visual.accentColor}
                      strokeWidth="2"
                      strokeDasharray="4 3"
                      opacity="0.9"
                    />
                  )}

                  {/* Miniatura do estádio */}
                  <MiniatureStadiumSvg
                    variant={stadium.iconVariant}
                    accentColor={stadium.visual.accentColor}
                    isHovered={isHovered}
                  />

                  {/* Ponto AO VIVO */}
                  {stadium.match.isLive && (
                    <circle
                      cx="18"
                      cy="-10"
                      r="4.5"
                      fill="#ef4444"
                      stroke="#090d16"
                      strokeWidth="1.5"
                    />
                  )}

                  {/* Rótulo da cidade, estádio e placar */}
                  <g transform={`translate(${offset.x}, ${offset.y})`}>
                    <text
                      textAnchor={offset.anchor}
                      y="-5"
                      fill="#f8fafc"
                      fontSize="11.5"
                      fontWeight="800"
                      style={{ textShadow: '0 2px 4px rgba(0,0,0,0.95)' }}
                    >
                      {stadium.shortName}
                    </text>
                    <text
                      textAnchor={offset.anchor}
                      y="8"
                      fill="#94a3b8"
                      fontSize="9.5"
                      fontWeight="600"
                      style={{ textShadow: '0 2px 4px rgba(0,0,0,0.95)' }}
                    >
                      {stadium.city}
                    </text>
                    <text
                      textAnchor={offset.anchor}
                      y="20"
                      fill={stadium.match.isLive ? '#fca5a5' : '#cbd5e1'}
                      fontSize="9.2"
                      fontWeight="700"
                      style={{ textShadow: '0 2px 4px rgba(0,0,0,0.95)' }}
                    >
                      {scoreText}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Painel lateral: Preview do estádio em foco + Lista rápida de partidas */}
        <aside className="map-sidebar">
          {highlightedStadium && (
            <div
              className="featured-match-card"
              style={{ '--stadium-accent': highlightedStadium.visual.accentColor }}
            >
              <div className="featured-card-top">
                <span className={`match-status-pill ${highlightedStadium.match.isLive ? 'is-live' : ''}`}>
                  {highlightedStadium.match.status}
                </span>
                <span className="match-comp">{highlightedStadium.match.competition}</span>
              </div>

              <div className="featured-teams-row">
                <div className="featured-team">
                  <span
                    className="team-dot-lg"
                    style={{ backgroundColor: highlightedStadium.match.home.color }}
                  />
                  <strong>{highlightedStadium.match.home.name}</strong>
                  <small>{highlightedStadium.match.home.shortName}</small>
                </div>

                <div className="featured-score">
                  <span>{highlightedStadium.match.initialScore.home}</span>
                  <small>×</small>
                  <span>{highlightedStadium.match.initialScore.away}</span>
                </div>

                <div className="featured-team">
                  <span
                    className="team-dot-lg"
                    style={{ backgroundColor: highlightedStadium.match.away.color }}
                  />
                  <strong>{highlightedStadium.match.away.name}</strong>
                  <small>{highlightedStadium.match.away.shortName}</small>
                </div>
              </div>

              <div className="featured-stadium-meta">
                <span>
                  <MapPin size={13} />
                  {highlightedStadium.name} ({highlightedStadium.city}/{highlightedStadium.state})
                </span>
                <span>
                  <Users size={13} />
                  Cap. {highlightedStadium.capacity}
                </span>
              </div>

              <button
                type="button"
                className="enter-stadium-btn"
                onClick={() => onSelectStadium(highlightedStadium)}
              >
                <span>Entrar no Estádio 3D</span>
                <ArrowRight size={16} />
              </button>
            </div>
          )}

          <div className="stadium-list-wrap">
            <div className="stadium-list-title">
              <span>Partidas Disponíveis</span>
              <small>{filteredStadiums.length} estádios</small>
            </div>

            <div className="stadium-cards-scroll">
              {filteredStadiums.map((stadium) => (
                <button
                  key={stadium.id}
                  type="button"
                  className={`stadium-list-item ${highlightedStadium?.id === stadium.id ? 'is-focused' : ''}`}
                  onMouseEnter={() => setHoveredId(stadium.id)}
                  onClick={() => onSelectStadium(stadium)}
                >
                  <div className="sli-top">
                    <strong>{stadium.shortName}</strong>
                    <span className={`sli-badge ${stadium.match.isLive ? 'is-live' : ''}`}>
                      {stadium.match.isLive ? 'AO VIVO' : 'PRÉ-JOGO'}
                    </span>
                  </div>
                  <div className="sli-match">
                    <span>
                      {stadium.match.home.name} {stadium.match.initialScore.home} ×{' '}
                      {stadium.match.initialScore.away} {stadium.match.away.name}
                    </span>
                  </div>
                  <small className="sli-city">
                    {stadium.city}/{stadium.state}
                  </small>
                </button>
              ))}

              {filteredStadiums.length === 0 && (
                <div className="stadium-empty-state">
                  Nenhum estádio encontrado para &ldquo;{search}&rdquo;.
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

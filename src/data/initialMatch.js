/**
 * Estado inicial da partida e gerador de eventos simulados, adaptados ao estádio escolhido no mapa.
 */

import { STADIUMS } from './stadiums';

const CORNER_LOCATIONS = [
  { label: 'Escanteio Sul-Leste', position: [34, 0.15, 52.5], sector: 'Sul' },
  { label: 'Escanteio Sul-Oeste', position: [-34, 0.15, 52.5], sector: 'Sul' },
  { label: 'Escanteio Norte-Leste', position: [34, 0.15, -52.5], sector: 'Norte' },
  { label: 'Escanteio Norte-Oeste', position: [-34, 0.15, -52.5], sector: 'Norte' },
];

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function createInitialMatchState(stadium = STADIUMS[0]) {
  const home = stadium.match.home;
  const away = stadium.match.away;

  return {
    stadiumId: stadium.id,
    stadiumName: stadium.shortName,
    teams: {
      home: {
        name: home.name,
        shortName: home.shortName,
        color: home.color,
        players: home.players,
        sector: 'Sul',
      },
      away: {
        name: away.name,
        shortName: away.shortName,
        color: away.color,
        players: away.players,
        sector: 'Norte',
      },
    },
    score: {
      home: stadium.match.initialScore?.home ?? 0,
      away: stadium.match.initialScore?.away ?? 0,
    },
    elapsedSeconds: stadium.match.initialClockSeconds ?? 0,
    isRunning: Boolean(stadium.match.isLive),
    speed: 5,
    autoEvents: true,
    stats: {
      possessionHome: 54,
      shotsHome: 4,
      shotsAway: 3,
      cornersHome: 2,
      cornersAway: 1,
      yellowCardsHome: 0,
      yellowCardsAway: 0,
    },
    events: [
      {
        id: `evt-init-${stadium.id}`,
        minute: Math.floor((stadium.match.initialClockSeconds ?? 0) / 60),
        type: 'kickoff',
        team: null,
        icon: '🏟️',
        title: `${stadium.shortName} • ${stadium.city}`,
        description: `${home.name} × ${away.name} (${stadium.match.competition}).`,
        sector: 'Sul',
        scenePosition: [0, 0.5, 0],
      },
    ],
    activeAlert: null,
  };
}

export function getMatchPeriod(elapsedSeconds) {
  const minute = Math.floor(elapsedSeconds / 60);
  if (elapsedSeconds === 0) return 'Pré-jogo';
  if (minute < 45) return '1º Tempo';
  if (minute === 45) return 'Intervalo';
  if (minute < 90) return '2º Tempo';
  if (minute < 94) return 'Acréscimos';
  return 'Encerrado';
}

export function formatMatchClock(elapsedSeconds) {
  const mins = Math.floor(elapsedSeconds / 60);
  const secs = Math.floor(elapsedSeconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function createMatchEvent(type, currentState, forcedTeam = null) {
  const minute = Math.max(1, Math.floor(currentState.elapsedSeconds / 60));
  const team = forcedTeam || (Math.random() < 0.55 ? 'home' : 'away');
  const { teams, stadiumName } = currentState;
  const teamInfo = teams[team];
  const player = pickRandom(teamInfo.players || ['Jogador']);
  const id = `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  switch (type) {
    case 'goal_home': {
      const scorer = pickRandom(teams.home.players || ['Atacante']);
      return {
        event: {
          id,
          minute,
          type: 'goal',
          team: 'home',
          icon: '⚽',
          title: `Gol — ${teams.home.name}!`,
          description: `${scorer} marca e explode a Arquibancada Sul no ${stadiumName}!`,
          sector: 'Sul',
          scenePosition: [0, 2.5, 52.5],
          alertColor: teams.home.color,
        },
        scoreDelta: { home: 1, away: 0 },
        statsDelta: { shotsHome: 1, possessionHomeShift: 2 },
      };
    }

    case 'goal_away': {
      const scorer = pickRandom(teams.away.players || ['Atacante']);
      return {
        event: {
          id,
          minute,
          type: 'goal',
          team: 'away',
          icon: '⚽',
          title: `Gol — ${teams.away.name}`,
          description: `${scorer} balança a rede no Gol Norte.`,
          sector: 'Norte',
          scenePosition: [0, 2.5, -52.5],
          alertColor: teams.away.color,
        },
        scoreDelta: { home: 0, away: 1 },
        statsDelta: { shotsAway: 1, possessionHomeShift: -2 },
      };
    }

    case 'yellow_card':
      return {
        event: {
          id,
          minute,
          type: 'yellow_card',
          team,
          icon: '🟨',
          title: `Cartão Amarelo — ${teamInfo.shortName}`,
          description: `${player} recebe advertência no meio-campo.`,
          sector: 'Leste',
          scenePosition: [(Math.random() - 0.5) * 28, 1.5, (Math.random() - 0.5) * 40],
          alertColor: '#eab308',
        },
        scoreDelta: { home: 0, away: 0 },
        statsDelta:
          team === 'home'
            ? { yellowCardsHome: 1, possessionHomeShift: -1 }
            : { yellowCardsAway: 1, possessionHomeShift: 1 },
      };

    case 'corner': {
      const cornerPool =
        team === 'home' ? CORNER_LOCATIONS.slice(0, 2) : CORNER_LOCATIONS.slice(2, 4);
      const cornerSpot = pickRandom(cornerPool);
      return {
        event: {
          id,
          minute,
          type: 'corner',
          team,
          icon: '🚩',
          title: `Escanteio — ${teamInfo.shortName}`,
          description: `${teamInfo.name} cobra pela ${cornerSpot.label}.`,
          sector: cornerSpot.sector,
          scenePosition: cornerSpot.position,
          alertColor: teamInfo.color,
        },
        scoreDelta: { home: 0, away: 0 },
        statsDelta:
          team === 'home'
            ? { cornersHome: 1, shotsHome: Math.random() < 0.5 ? 1 : 0, possessionHomeShift: 1 }
            : { cornersAway: 1, shotsAway: Math.random() < 0.5 ? 1 : 0, possessionHomeShift: -1 },
      };
    }

    case 'substitution': {
      const pool = teamInfo.players || ['Jogador 1', 'Jogador 2'];
      const outPlayer = pickRandom(pool);
      let inPlayer = pickRandom(pool);
      if (inPlayer === outPlayer) {
        inPlayer = `${outPlayer.split(' ')[0]} Jr.`;
      }
      return {
        event: {
          id,
          minute,
          type: 'substitution',
          team,
          icon: '🔄',
          title: `Substituição — ${teamInfo.shortName}`,
          description: `Área técnica Oeste: entra ${inPlayer}, sai ${outPlayer}.`,
          sector: 'Oeste',
          scenePosition: [-36, 1.5, team === 'home' ? -10 : 10],
          alertColor: '#f8fafc',
        },
        scoreDelta: { home: 0, away: 0 },
        statsDelta: {},
      };
    }

    default:
      return null;
  }
}

export function pickRandomAutoEventType(elapsedSeconds) {
  const minute = Math.floor(elapsedSeconds / 60);
  const roll = Math.random();

  if (minute >= 55 && roll < 0.18) {
    return 'substitution';
  }
  if (roll < 0.14) {
    return Math.random() < 0.55 ? 'goal_home' : 'goal_away';
  }
  if (roll < 0.52) {
    return 'corner';
  }
  if (roll < 0.82) {
    return 'yellow_card';
  }
  return 'substitution';
}

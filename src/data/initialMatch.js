/**
 * Estado inicial da partida no Morumbis (São Paulo FC) e gerador de eventos simulados.
 */

export const TEAMS = {
  home: {
    name: 'São Paulo',
    shortName: 'SPFC',
    color: '#dc2626',
    secondaryColor: '#0f172a',
    sector: 'Sul',
  },
  away: {
    name: 'Palmeiras',
    shortName: 'PAL',
    color: '#16a34a',
    secondaryColor: '#065f46',
    sector: 'Norte',
  },
};

const HOME_PLAYERS = [
  'Lucas Moura',
  'Jonathan Calleri',
  'Luciano',
  'Oscar',
  'Pablo Maia',
  'Ferreirinha',
  'Arboleda',
];

const AWAY_PLAYERS = [
  'Estêvão',
  'Raphael Veiga',
  'Flaco López',
  'Maurício',
  'Richard Ríos',
  'Gustavo Gómez',
];

const CORNER_LOCATIONS = [
  { label: 'Escanteio Sul-Leste', position: [34, 0.15, 52.5], sector: 'Sul' },
  { label: 'Escanteio Sul-Oeste', position: [-34, 0.15, 52.5], sector: 'Sul' },
  { label: 'Escanteio Norte-Leste', position: [34, 0.15, -52.5], sector: 'Norte' },
  { label: 'Escanteio Norte-Oeste', position: [-34, 0.15, -52.5], sector: 'Norte' },
];

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function createInitialMatchState() {
  return {
    teams: TEAMS,
    score: {
      home: 0,
      away: 0,
    },
    elapsedSeconds: 0,
    isRunning: false,
    speed: 5,
    autoEvents: true,
    stats: {
      possessionHome: 55,
      shotsHome: 4,
      shotsAway: 2,
      cornersHome: 2,
      cornersAway: 1,
      yellowCardsHome: 0,
      yellowCardsAway: 0,
    },
    events: [
      {
        id: 'evt-init',
        minute: 0,
        type: 'kickoff',
        team: null,
        icon: '🏟️',
        title: 'Morumbis Lotado',
        description: 'Tudo pronto no Cícero Pompeu de Toledo para o Choque-Rei!',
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
  const team = forcedTeam || (Math.random() < 0.56 ? 'home' : 'away');
  const teamInfo = TEAMS[team];
  const player = team === 'home' ? pickRandom(HOME_PLAYERS) : pickRandom(AWAY_PLAYERS);
  const id = `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  switch (type) {
    case 'goal_home': {
      const scorer = pickRandom(HOME_PLAYERS);
      return {
        event: {
          id,
          minute,
          type: 'goal',
          team: 'home',
          icon: '⚽',
          title: `Gol do São Paulo!`,
          description: `${scorer} marca e incendeia a Arquibancada Sul do Morumbis!`,
          sector: 'Sul',
          scenePosition: [0, 2.5, 52.5],
          alertColor: '#dc2626',
        },
        scoreDelta: { home: 1, away: 0 },
        statsDelta: { shotsHome: 1, possessionHomeShift: 2 },
      };
    }

    case 'goal_away': {
      const scorer = pickRandom(AWAY_PLAYERS);
      return {
        event: {
          id,
          minute,
          type: 'goal',
          team: 'away',
          icon: '⚽',
          title: `Gol — ${TEAMS.away.name}`,
          description: `${scorer} balança a rede no Gol Norte.`,
          sector: 'Norte',
          scenePosition: [0, 2.5, -52.5],
          alertColor: '#16a34a',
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
          alertColor: team === 'home' ? '#ef4444' : '#22c55e',
        },
        scoreDelta: { home: 0, away: 0 },
        statsDelta:
          team === 'home'
            ? { cornersHome: 1, shotsHome: Math.random() < 0.5 ? 1 : 0, possessionHomeShift: 1 }
            : { cornersAway: 1, shotsAway: Math.random() < 0.5 ? 1 : 0, possessionHomeShift: -1 },
      };
    }

    case 'substitution': {
      const outPlayer = team === 'home' ? pickRandom(HOME_PLAYERS) : pickRandom(AWAY_PLAYERS);
      let inPlayer = team === 'home' ? pickRandom(HOME_PLAYERS) : pickRandom(AWAY_PLAYERS);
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

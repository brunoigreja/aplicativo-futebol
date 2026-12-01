/**
 * Configuração dos setores e assentos 3D, adaptável dinamicamente ao estádio selecionado no mapa.
 */

export const SECTORS = [
  {
    id: 'Sul',
    label: 'Arquibancada Sul',
    shortLabel: 'Sul',
    description: 'Torcida Mandante',
    color: '#dc2626',
  },
  {
    id: 'Leste',
    label: 'Setor Leste',
    shortLabel: 'Leste',
    description: 'Cadeiras Centrais',
    color: '#e11d48',
  },
  {
    id: 'Oeste',
    label: 'Setor Oeste',
    shortLabel: 'Oeste',
    description: 'Camarotes & Tribuna',
    color: '#f8fafc',
  },
  {
    id: 'Norte',
    label: 'Arquibancada Norte',
    shortLabel: 'Norte',
    description: 'Gol Norte / Visitante',
    color: '#64748b',
  },
];

export const SEATS = [
  {
    id: 'leste-intermediaria',
    nome: 'Leste - Cadeira Intermediária',
    setor: 'Leste',
    nivel: 'Intermediária',
    descricao: 'Visão clássica na linha do meio-campo no anel intermediário.',
    posicao: [60, 11.2, 0],
    alvo: [0, 0.5, 0],
    fov: 50,
  },
  {
    id: 'leste-superior',
    nome: 'Leste - Arquibancada Superior',
    setor: 'Leste',
    nivel: 'Superior',
    descricao: 'Visão tática panorâmica de todo o gramado e das arquibancadas.',
    posicao: [74, 21.2, 12],
    alvo: [0, 0, 0],
    fov: 50,
  },
  {
    id: 'sul-arquibancada',
    nome: 'Sul - Arquibancada Mandante',
    setor: 'Sul',
    nivel: 'Superior',
    descricao: 'Setor atrás do gol sul com a festa da torcida mandante.',
    posicao: [0, 20.5, 89],
    alvo: [0, 0.5, 4],
    fov: 52,
  },
  {
    id: 'sul-terrea',
    nome: 'Sul - Cadeira Térrea',
    setor: 'Sul',
    nivel: 'Térrea',
    descricao: 'Pertinho da meta sul e da borda do gramado.',
    posicao: [0, 5.2, 66],
    alvo: [0, 1.2, -10],
    fov: 56,
  },
  {
    id: 'sudeste-curva',
    nome: 'Curva Sudeste - Anel Médio',
    setor: 'Sul',
    nivel: 'Intermediária',
    descricao: 'Perspectiva diagonal privilegiada na curva sudeste.',
    posicao: [51.8, 11.4, 67.8],
    alvo: [0, 0.5, 4],
    fov: 52,
  },
  {
    id: 'oeste-camarote',
    nome: 'Oeste - Camarote VIP',
    setor: 'Oeste',
    nivel: 'Camarote',
    descricao: 'Tribuna elevada oeste acima dos bancos de reservas.',
    posicao: [-59, 11.5, 0],
    alvo: [0, 0.5, 0],
    fov: 48,
  },
  {
    id: 'oeste-terrea',
    nome: 'Oeste - Beira do Gramado',
    setor: 'Oeste',
    nivel: 'Térrea',
    descricao: 'À altura da área técnica e dos bancos de reservas.',
    posicao: [-46.5, 3.8, -10],
    alvo: [2, 1.2, 0],
    fov: 58,
  },
  {
    id: 'norte-visitante',
    nome: 'Norte - Setor Visitante',
    setor: 'Norte',
    nivel: 'Superior',
    descricao: 'Anel superior atrás do gol norte, setor visitante.',
    posicao: [0, 20.0, -88],
    alvo: [0, 0.5, -4],
    fov: 52,
  },
];

export const DEFAULT_SEAT_ID = 'leste-intermediaria';

export function getSectorsForStadium(stadium) {
  const homeColor = stadium?.visual?.accentColor || '#dc2626';
  const awayColor = stadium?.match?.away?.color || '#64748b';
  const homeShort = stadium?.match?.home?.shortName || 'Casa';
  const awayShort = stadium?.match?.away?.shortName || 'Visitante';

  return [
    {
      id: 'Sul',
      label: 'Arquibancada Sul',
      shortLabel: 'Sul',
      description: `Torcida ${homeShort}`,
      color: homeColor,
    },
    {
      id: 'Leste',
      label: 'Setor Leste',
      shortLabel: 'Leste',
      description: 'Cadeiras Centrais',
      color: homeColor,
    },
    {
      id: 'Oeste',
      label: 'Setor Oeste',
      shortLabel: 'Oeste',
      description: 'Camarotes & Tribuna',
      color: '#f8fafc',
    },
    {
      id: 'Norte',
      label: 'Arquibancada Norte',
      shortLabel: 'Norte',
      description: `Visitante (${awayShort})`,
      color: awayColor,
    },
  ];
}

export function getSeatsForStadium(stadium) {
  const homeName = stadium?.match?.home?.name || 'Mandante';
  const awayName = stadium?.match?.away?.name || 'Visitante';

  return SEATS.map((seat) => {
    const pos = seat.posicao;

    if (seat.id === 'sul-arquibancada') {
      return {
        ...seat,
        nome: `Sul - Arquibancada ${stadium?.match?.home?.shortName || 'Casa'}`,
        descricao: `Coração da torcida do ${homeName} atrás do gol sul no ${stadium?.shortName || 'estádio'}.`,
        posicao: pos,
      };
    }

    if (seat.id === 'norte-visitante') {
      return {
        ...seat,
        nome: `Norte - Setor ${stadium?.match?.away?.shortName || 'Visitante'}`,
        descricao: `Anel superior atrás do gol norte reservado para o ${awayName}.`,
        posicao: pos,
      };
    }

    if (seat.id === 'oeste-camarote') {
      return {
        ...seat,
        nome: `Oeste - Camarote ${stadium?.shortName || 'VIP'}`,
        posicao: pos,
      };
    }

    return {
      ...seat,
      posicao: pos,
    };
  });
}

/**
 * Configuração dos setores e assentos 3D calibrados para o anel oval concêntrico profissional.
 *
 * Geometria base:
 * - Gramado: X ∈ [-34, 34] (68m), Z ∈ [-52.5, 52.5] (105m), Y = 0
 * - Anel interno da pista: retas em |X| = 45.5 (Z ∈ [-27, 27]) e semicírculos (0, ±27) com R = 45.5
 * - 3 anéis de arquibancada concêntricos com cadeiras 3D instanciadas, escadarias e acessos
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
    id: 'sul-arquibancada',
    nome: 'Sul - Arquibancada Mandante',
    setor: 'Sul',
    nivel: 'Superior',
    descricao: 'Vista panorâmica clássica por trás do gol com o anel completo e torres.',
    posicao: [0, 22.0, 103.5],
    alvo: [0, 2.0, -4],
    fov: 62,
  },
  {
    id: 'sul-terrea',
    nome: 'Sul - Cadeira Térrea',
    setor: 'Sul',
    nivel: 'Térrea',
    descricao: 'Pertinho da pista e da meta sul com visão imersiva do gramado.',
    posicao: [0, 5.4, 78.5],
    alvo: [0, 1.4, -10],
    fov: 58,
  },
  {
    id: 'sudeste-curva',
    nome: 'Curva Sudeste - Anel Médio',
    setor: 'Sul',
    nivel: 'Intermediária',
    descricao: 'Perspectiva diagonal privilegiada na curva do anel intermediário.',
    posicao: [43.5, 11.4, 70.5],
    alvo: [0, 1.0, 2],
    fov: 58,
  },
  {
    id: 'leste-intermediaria',
    nome: 'Leste - Cadeira Intermediária',
    setor: 'Leste',
    nivel: 'Intermediária',
    descricao: 'Visão clássica de transmissão na linha do meio-campo.',
    posicao: [61.5, 11.4, 0],
    alvo: [0, 0.8, 0],
    fov: 55,
  },
  {
    id: 'leste-superior',
    nome: 'Leste - Arquibancada Superior',
    setor: 'Leste',
    nivel: 'Superior',
    descricao: 'Visão tática ampla de todo o gramado e das arquibancadas opostas.',
    posicao: [76.5, 21.8, 10],
    alvo: [0, 0.5, 0],
    fov: 58,
  },
  {
    id: 'oeste-camarote',
    nome: 'Oeste - Camarote VIP',
    setor: 'Oeste',
    nivel: 'Camarote',
    descricao: 'Tribuna VIP oeste elevada acima dos bancos de reservas.',
    posicao: [-61.0, 11.6, 0],
    alvo: [0, 0.8, 0],
    fov: 54,
  },
  {
    id: 'oeste-terrea',
    nome: 'Oeste - Beira do Gramado',
    setor: 'Oeste',
    nivel: 'Térrea',
    descricao: 'À altura da área técnica e dos bancos de reservas.',
    posicao: [-48.5, 4.2, -10],
    alvo: [2, 1.4, 0],
    fov: 60,
  },
  {
    id: 'norte-visitante',
    nome: 'Norte - Setor Visitante',
    setor: 'Norte',
    nivel: 'Superior',
    descricao: 'Anel superior atrás do gol norte, mirando todo o estádio.',
    posicao: [0, 21.8, -103.5],
    alvo: [0, 2.0, 4],
    fov: 62,
  },
];

export const DEFAULT_SEAT_ID = 'sul-arquibancada';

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
    if (seat.id === 'sul-arquibancada') {
      return {
        ...seat,
        nome: `Sul - Arquibancada ${stadium?.match?.home?.shortName || 'Casa'}`,
        descricao: `Vista ampla da arquibancada do ${homeName} atrás do gol sul no ${stadium?.shortName || 'estádio'}.`,
      };
    }

    if (seat.id === 'norte-visitante') {
      return {
        ...seat,
        nome: `Norte - Setor ${stadium?.match?.away?.shortName || 'Visitante'}`,
        descricao: `Anel superior atrás do gol norte reservado para o ${awayName}.`,
      };
    }

    if (seat.id === 'oeste-camarote') {
      return {
        ...seat,
        nome: `Oeste - Camarote ${stadium?.shortName || 'VIP'}`,
      };
    }

    return seat;
  });
}

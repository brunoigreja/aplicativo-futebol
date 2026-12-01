/**
 * Configuração dos setores e assentos do Estádio Morumbis (São Paulo FC).
 *
 * Sistema de coordenadas (1 unidade ≈ 1 metro):
 * - Gramado: X ∈ [-34, 34] (68m), Z ∈ [-52.5, 52.5] (105m), Y = 0
 * - Pista perimetral terracota característica do Morumbis ao redor do gramado
 * - Anel contínuo em 3 níveis (Térrea, Intermediária/Camarote, Arquibancada Superior)
 * - Setor Sul (+Z): Arquibancada Sul — Torcida Tricolor
 * - Setor Norte (-Z): Arquibancada Norte — Gol Norte / Visitante
 * - Setor Leste (+X): Cadeira e Arquibancada Leste (Central)
 * - Setor Oeste (-X): Camarote Morumbis, Tribuna e Bancos de Reservas
 */

export const SECTORS = [
  {
    id: 'Sul',
    label: 'Arquibancada Sul',
    shortLabel: 'Sul',
    description: 'Torcida Tricolor',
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
    descricao: 'Visão clássica na linha do meio-campo no anel intermediário do Morumbis.',
    posicao: [60, 11.2, 0],
    alvo: [0, 0.5, 0],
    fov: 50,
  },
  {
    id: 'leste-superior',
    nome: 'Leste - Arquibancada Superior',
    setor: 'Leste',
    nivel: 'Superior',
    descricao: 'Visão panorâmica de todo o gramado e da pista terracota.',
    posicao: [74, 21.2, 12],
    alvo: [0, 0, 0],
    fov: 50,
  },
  {
    id: 'sul-arquibancada',
    nome: 'Sul - Arquibancada Tricolor',
    setor: 'Sul',
    nivel: 'Superior',
    descricao: 'O coração da festa tricolor atrás do gol sul do Morumbis.',
    posicao: [0, 20.5, 89],
    alvo: [0, 0.5, 4],
    fov: 52,
  },
  {
    id: 'sul-terrea',
    nome: 'Sul - Cadeira Térrea',
    setor: 'Sul',
    nivel: 'Térrea',
    descricao: 'Pertinho da meta sul e da pista olímpica do estádio.',
    posicao: [0, 5.2, 66],
    alvo: [0, 1.2, -10],
    fov: 56,
  },
  {
    id: 'sudeste-curva',
    nome: 'Curva Sudeste - Anel Médio',
    setor: 'Sul',
    nivel: 'Intermediária',
    descricao: 'Perspectiva em curva característica do anel oval do Morumbis.',
    posicao: [51.8, 11.4, 67.8],
    alvo: [0, 0.5, 4],
    fov: 52,
  },
  {
    id: 'oeste-camarote',
    nome: 'Oeste - Camarote Morumbis',
    setor: 'Oeste',
    nivel: 'Camarote',
    descricao: 'Tribuna VIP oeste acima dos bancos de reservas.',
    posicao: [-59, 11.5, 0],
    alvo: [0, 0.5, 0],
    fov: 48,
  },
  {
    id: 'oeste-terrea',
    nome: 'Oeste - Beira do Gramado',
    setor: 'Oeste',
    nivel: 'Térrea',
    descricao: 'À altura da área técnica do São Paulo e dos túneis de acesso.',
    posicao: [-46.5, 3.8, -10],
    alvo: [2, 1.2, 0],
    fov: 58,
  },
  {
    id: 'norte-visitante',
    nome: 'Norte - Arquibancada Norte',
    setor: 'Norte',
    nivel: 'Superior',
    descricao: 'Anel superior atrás do gol norte, próximo ao setor visitante.',
    posicao: [0, 20.0, -88],
    alvo: [0, 0.5, -4],
    fov: 52,
  },
];

export const DEFAULT_SEAT_ID = 'leste-intermediaria';

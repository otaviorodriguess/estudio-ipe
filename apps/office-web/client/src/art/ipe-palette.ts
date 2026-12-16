/** Materiais que aparecem tanto na fachada em corte quanto na planta. */
export const IPE = {
  sky: '#122140',
  structure: '#19273a',
  steel: '#63839a',
  glass: '#234667',
  technicalWall: '#263347',
  timberWall: '#755741',
  timberFloor: '#af8565',
  receptionTrim: '#49756b',
  stoneFloor: '#788091',
  amber: '#ffe0a0',
  monitor: '#72ced3',
} as const;

export interface IpeFloorSign {
  number: string;
  name: string;
  color: string;
}

// Shared shapes of the field level game: the round phases and the parts the scene
// hands the game (context, plot view, HUD, labels, diorama and planting input).
import type { LevelContext } from '../shared/level-types';
import type { FieldDiorama } from './field-diorama-builder';
import type { FieldHud } from './field-hud';
import type { PlantingInput } from './field-planting-input';
import type { ProjectedLabels } from './field-projected-labels';
import type { GridView } from './planting-grid-view';

export type FieldPhase = 'planting' | 'answer' | 'solved' | 'reasoning' | 'done';

export interface FieldGameParts {
  ctx: LevelContext;
  view: GridView;
  hud: FieldHud;
  labels: ProjectedLabels;
  diorama: FieldDiorama;
  planting: PlantingInput;
}

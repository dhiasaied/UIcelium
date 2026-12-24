import { InkCap, PressCap } from './buttons.jsx';
import { ShelfCard, VeilCard } from './cards.jsx';
import { GillRating, PuffballTip } from './hints.jsx';
import { SlideStem, TroughInput } from './inputs.jsx';
import { FairyRing, RisingStems } from './loaders.jsx';
import { CapSwitch, CupRadio } from './switches.jsx';

/** Which model plays which element. */
export const FUNGI = {
  'press-cap': PressCap,
  'ink-cap': InkCap,
  'fairy-ring': FairyRing,
  'rising-stems': RisingStems,
  'cap-switch': CapSwitch,
  'cup-radio': CupRadio,
  'trough-input': TroughInput,
  'slide-stem': SlideStem,
  'shelf-card': ShelfCard,
  'veil-card': VeilCard,
  'puffball-tip': PuffballTip,
  'gill-rating': GillRating,
};

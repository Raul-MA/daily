import { detailSection, withUnit, formatRatio, formatSteepTime } from './format.js';
import { tr } from './copy.js';
import { isFrenchPress } from '../../backend/features/equipment-defaults.js';
import { compositionDetailItems } from './composition.js';

export function detailBrew(entry) {
  const press = isFrenchPress(entry.brew.drinkType);
  return detailSection(tr("sectionBrew"), tr("captionOutput"), [
        press ? [tr("labelSteepTime"), formatSteepTime(entry.brew.steepSeconds) || "-"] : [tr("labelShotTime"), withUnit(entry.brew.shotTimeSeconds, "sec")],
        [tr(press ? "labelCoffeeOut" : "labelYield"), entry.brew.yieldValue],
        [tr("labelYieldUnit"), entry.brew.yieldUnit],
        [tr("labelCalculatedRatio"), formatRatio(entry.brew.ratio)],
        ...compositionDetailItems(entry)
      ]);
}

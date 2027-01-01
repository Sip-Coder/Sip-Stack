import {checkPicker} from './picker-check.mjs';
import {checkCampus,checkGrip} from './grips.mjs';
import {checkHost,checkVat} from './liquid-check.mjs';

export const checks = {
  host:checkHost,vat:checkVat,picker:checkPicker,campus:checkCampus,
  porter:rows=>checkGrip('porter',rows)
};

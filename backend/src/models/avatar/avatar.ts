import { AccessoryType } from './accessories';
import { BackgroundType } from './background';
import { BustPoseType, SittingPoseType, StandingPoseType } from './body';
import { FaceType } from './face';
import { FacialHairType } from './facialHair';
import { HairType } from './hair';

export interface Avatar {
  accessory: AccessoryType;
  body: BustPoseType | SittingPoseType | StandingPoseType;
  face: FaceType;
  facialHair: FacialHairType;
  hair: HairType;
  background: BackgroundType;
}

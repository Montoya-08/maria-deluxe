import type {
  ClientDefinition,
  FacialStep,
  HairStep,
  Look,
  SalonProgress,
  Session,
} from '../../types';

export interface PanelBaseProps {
  session: Session;
  client: ClientDefinition;
  progress: SalonProgress;
  level: number;
  onLook: (patch: Partial<Look>) => void;
  onUnlock: (itemId: string, cost: number) => void;
  onHairStep: (step: HairStep) => void;
  onFaceStep: (step: FacialStep) => void;
  onAssist: (dt: number) => void;
  onMask: (maskId: string) => void;
  onAdvance: () => void;
  onNotify: (message: string) => void;
}

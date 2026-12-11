import { LostObjectStatusDTO } from './lost-object.dto';

export type UpdateLostObjectDTO = {
  name: string;
  description: string;
  location: string;
  status: LostObjectStatusDTO;
};

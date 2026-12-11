import { LostObject } from './lost-object.entity';

// The fields an edit can change. The API (PUT) needs all of them.
export type CreateLostObject = Omit<LostObject, 'id'>;

import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environment';
import { LostObjectDTO } from '../domain/dtos/lost-object.dto';
import { UpdateLostObjectDTO } from '../domain/dtos/update-lost-object.dto';
import { LostObjectRepository } from '../domain/lost-object.contract.repository';

@Injectable({
  providedIn: 'root',
})
export class LostObjectHttpRepository extends LostObjectRepository {
  private readonly httpClient = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  override findAll(): Promise<LostObjectDTO[]> {
    return firstValueFrom(this.httpClient.get<LostObjectDTO[]>(`${this.apiUrl}/lost-objects`));
  }

  override findById(id: string): Promise<LostObjectDTO | null> {
    return firstValueFrom(
      this.httpClient.get<LostObjectDTO | null>(`${this.apiUrl}/lost-objects/${id}`),
    );
  }

  override create(lostObject: UpdateLostObjectDTO): Promise<LostObjectDTO> {
    return firstValueFrom(
      this.httpClient.post<LostObjectDTO>(`${this.apiUrl}/lost-objects`, lostObject),
    );
  }

  override update(id: string, lostObject: UpdateLostObjectDTO): Promise<LostObjectDTO> {
    return firstValueFrom(
      this.httpClient.put<LostObjectDTO>(`${this.apiUrl}/lost-objects/${id}`, lostObject),
    );
  }
}

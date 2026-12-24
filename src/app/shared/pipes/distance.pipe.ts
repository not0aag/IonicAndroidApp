import { Pipe, PipeTransform } from '@angular/core';
import { DistanceUnit } from '../../core/models/station';
import { formatDistance } from '../../core/utils/distance';

@Pipe({
  name: 'distance',
  standalone: true,
})
export class DistancePipe implements PipeTransform {
  transform(km: number | null | undefined, unit: DistanceUnit = 'km'): string {
    return formatDistance(km ?? null, unit);
  }
}

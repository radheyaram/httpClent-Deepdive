import { Injectable, signal } from '@angular/core';

import { Place } from './place.model';
import { HttpClient } from '@angular/common/http';
import { catchError, map, tap, throwError } from 'rxjs';
import { ErrorService } from '../../shared/error.service';

@Injectable({
  providedIn: 'root',
})
export class PlacesService {
  constructor(
    private httpClient: HttpClient,
    private errorService: ErrorService,
  ) {}

  private userPlaces = signal<Place[]>([]);

  loadedUserPlaces = this.userPlaces.asReadonly();

  loadAvailablePlaces() {
    return this.fetechPlace(
      'http://localhost:3000/places',
      'something went wrong fetching the places',
    );
  }

  loadUserPlaces() {
    return this.fetechPlace(
      'http://localhost:3000/user-places',
      'something went wrong fetching the favirotes places',
    ).pipe(tap((places) => this.userPlaces.set(places)));
  }

  addPlaceToUserPlaces(place: Place) {
    const previousUserPlace = this.userPlaces();
    if (!previousUserPlace.some((p) => p.id === place.id)) {
      this.userPlaces.update((old) => [...old, place]);
    }

    return this.httpClient
      .put('http://localhost:3000/user-places', {
        placeId: place.id,
      })
      .pipe(
        catchError((err) => {
          console.log(err);
          this.userPlaces.set(previousUserPlace);
          this.errorService.showError('Failed to store selected place');
          return throwError(() => new Error('something went wrong'));
        }),
      );
  }

  removeUserPlace(place: Place) {
    const preUserPlace = this.userPlaces();
    if (preUserPlace.some((p) => p.id === place.id)) {
      this.userPlaces.set(preUserPlace.filter((p) => p.id !== place.id));
    }
    return this.httpClient
      .delete(`http://localhost:3000/user-places/${place.id}`)
      .pipe(
        catchError((error) => {
          this.userPlaces.set(preUserPlace);
          this.errorService.showError('Failed to deleted the userPlace');
          return throwError(() => new Error('Failed to deleted the userPlace'));
        }),
      );
  }

  private fetechPlace(url: string, message: string) {
    return this.httpClient.get<{ places: Place[] }>(url).pipe(
      map((resData) => resData?.places),
      catchError((error) => {
        console.log(error);
        return throwError(() => new Error(message));
      }),
    );
  }
}

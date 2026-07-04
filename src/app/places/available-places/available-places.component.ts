import { Component, OnInit, signal, DestroyRef, inject } from '@angular/core';

import { Place } from '../place.model';
import { PlacesComponent } from '../places.component';
import { PlacesContainerComponent } from '../places-container/places-container.component';
import { HttpClient } from '@angular/common/http';
import { catchError, map, throwError } from 'rxjs';
import { PlacesService } from '../places.service';

@Component({
  selector: 'app-available-places',
  standalone: true,
  templateUrl: './available-places.component.html',
  styleUrl: './available-places.component.css',
  imports: [PlacesComponent, PlacesContainerComponent],
})
export class AvailablePlacesComponent implements OnInit {
  places = signal<Place[]>([]);
  isFetching = signal<boolean>(false);
  destroyRef = inject(DestroyRef);
  error = signal('');
  constructor(private placesServices: PlacesService) {}
  ngOnInit() {
    this.isFetching.set(true);
    const subscription = this.placesServices.loadAvailablePlaces().subscribe({
      next: (places) => this.places.set(places),
      error: (err: Error) => {
        console.log(err);
        this.error.set(err.message);
      },
      complete: () => this.isFetching.set(false),
    });
    this.destroyRef.onDestroy(() => {
      subscription.unsubscribe();
    });
  }
  onSelectplace(selectPlace: Place) {
    const subscription = this.placesServices
      .addPlaceToUserPlaces(selectPlace)
      .subscribe({
        next: (resData) => console.log(resData),
        error: (err) => console.log(err),
      });
    this.destroyRef.onDestroy(() => {
      subscription.unsubscribe();
    });
  }
}

import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';

import { PlacesContainerComponent } from '../places-container/places-container.component';
import { PlacesComponent } from '../places.component';

import { PlacesService } from '../places.service';
import { Place } from '../place.model';

@Component({
  selector: 'app-user-places',
  standalone: true,
  templateUrl: './user-places.component.html',
  styleUrl: './user-places.component.css',
  imports: [PlacesContainerComponent, PlacesComponent],
})
export class UserPlacesComponent implements OnInit {
  places = this.placesService.loadedUserPlaces;
  isFetching = signal<boolean>(false);
  destroyRef = inject(DestroyRef);
  error = signal('');
  constructor(private placesService: PlacesService) {}
  ngOnInit() {
    this.isFetching.set(true);
    const subscription = this.placesService.loadUserPlaces().subscribe({
      error: (error: Error) => this.error.set(error.message),
      complete: () => this.isFetching.set(false),
    });
    this.destroyRef.onDestroy(() => {
      subscription.unsubscribe();
    });
  }
  onSelectedPlace(place: Place) {
    const subscription = this.placesService
      .removeUserPlace(place)
      .subscribe((val) => console.log(val));
    this.destroyRef.onDestroy(() => {
      subscription.unsubscribe();
    });
  }
}

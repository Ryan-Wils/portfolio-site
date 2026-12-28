import { Component, input } from '@angular/core';
import { Hobby } from 'src/app/models/component.model';

@Component({
  selector: 'app-hobby-card',
  templateUrl: './hobby-card.component.html',
  styleUrls: ['./hobby-card.component.scss'],
})
export class HobbyCardComponent {
  public readonly hobby = input<Hobby>();
}

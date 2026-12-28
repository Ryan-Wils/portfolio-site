import { Component, input, output } from '@angular/core';
import { Project } from '../../../models/project.model';

@Component({
  selector: 'app-project-row',
  templateUrl: './project-row.component.html',
  styleUrls: ['./project-row.component.scss'],
})
export class ProjectRowComponent {
  public readonly project = input.required<Project>();
  public readonly priority = input(false);
  public readonly enlarge = output<Event>();
}

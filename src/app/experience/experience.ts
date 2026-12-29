import { Component } from '@angular/core';
import { CV_URL } from '../shared/cv';
import { ExternalLink } from '../shared/external-link';
import { JOBS } from './jobs';

@Component({
  selector: 'app-experience',
  imports: [ExternalLink],
  templateUrl: './experience.html',
  styleUrl: './experience.scss',
})
export class Experience {
  protected readonly cvUrl = CV_URL;
  protected readonly jobs = JOBS;
}

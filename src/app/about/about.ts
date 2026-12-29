import { NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';
import { CV_URL } from '../shared/cv';
import { ExternalLink } from '../shared/external-link';

@Component({
  selector: 'app-about',
  imports: [ExternalLink, NgOptimizedImage],
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {
  protected readonly cvUrl = CV_URL;
}

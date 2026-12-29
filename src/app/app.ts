import { Component } from '@angular/core';
import { About } from './about/about';
import { Contact } from './contact/contact';
import { Experience } from './experience/experience';
import { activeSection } from './shared/active-section';
import { CV_URL } from './shared/cv';
import { Work } from './work/work';

const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
] as const;

@Component({
  selector: 'app-root',
  imports: [About, Work, Experience, Contact],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly cvUrl = CV_URL;
  protected readonly sections = SECTIONS;
  protected readonly activeSection = activeSection(SECTIONS.map(({ id }) => id));
}

import { Component } from '@angular/core';
import { Experience } from 'src/app/models/component.model';

@Component({
  selector: 'app-experience',
  templateUrl: './experience.component.html',
  styleUrls: ['./experience.component.scss'],
})
export class ExperienceComponent {
  public readonly experience: Experience[] = [
    {
      id: 0,
      role: 'Senior Frontend Engineer',
      company: 'GridEdge AI',
      duration: 'May 2025 – Present',
      description: [
        'Migrated multiple projects from Angular 13 to Angular 21 as part of a complete frontend modernisation.',
        'Build customer-facing applications that visualise building and energy data through a 3D digital twin, using TypeScript and RxJS to keep large datasets responsive.',
        'Helped lead the adoption of AI in development processes and establish best practices for its use.',
        'Work with stakeholders and UX designers on components and API requirements, and review code in Bitbucket.',
      ],
      link: 'https://gridedge.ai',
    },
    {
      id: 1,
      role: 'Senior Frontend Engineer',
      company: 'SideQuestVR',
      duration: 'Feb 2023 – May 2025',
      description: [
        'Led the Angular 16 VR-store rebuild with a modular design system that let non-technical users configure page layouts.',
        'Designed and built a reusable component library with the design team.',
        'Helped architect a VR meetup scheduling system with backend developers, integrating REST APIs.',
      ],
      link: 'https://sidequestvr.com/',
    },
    {
      id: 2,
      role: 'Frontend Engineer',
      company: 'Talos360',
      duration: 'Mar 2022 – Jan 2023',
      description: [
        'Migrated an employee-engagement survey game and reporting application from AngularJS to Angular 13.',
        'Used RxJS for state management, reporting and filtering across hundreds of users.',
        'Implemented Figma designs to improve the interface and accessibility.',
      ],
      link: 'https://talos360.co.uk/',
    },
    {
      id: 3,
      role: 'Frontend Engineer',
      company: 'EducationCity (Edmentum Inc)',
      duration: 'Oct 2020 – Mar 2022',
      description: [
        'Rebuilt children’s literacy and maths games from jQuery in Angular, with responsive, touch-friendly interfaces.',
        'Worked with the US team and designers to update learner experiences using existing APIs and meet WCAG 2.1 AA.',
      ],
      link: 'https://www.educationcity.com/',
    },
    {
      id: 4,
      role: 'Frontend Developer',
      company: 'Ctalk Ltd',
      duration: 'Jul 2018 – Oct 2020',
      description: [
        'Built contact-centre interfaces from design mockups, including the customer dashboard and live chat.',
        'Architected an Angular 8 monitoring application as one of two frontend developers.',
        'Built middleware for SignalR polling and a REST API service to save user settings.',
      ],
      link: 'https://www.ctalk.co.uk/',
    },
    {
      id: 5,
      role: 'IT Assistant',
      company: 'WhichRate UK',
      duration: 'Oct 2014 – Jun 2018',
      description: [
        'Managed hardware, software, telephone systems and call recording, and supported staff with IT issues.',
        'Maintained three servers and the office network, and helped set up the systems at a new office.',
      ],
      link: 'https://whichrate.co.uk/',
    },
  ];
}

import { Component } from '@angular/core';
import { Nav } from './sections/nav';
import { Hero } from './sections/hero';
import { Story } from './sections/story';
import { Projects } from './sections/projects';
import { Memories } from './sections/memories';
import { Offscreen } from './sections/offscreen';
import { Contact } from './sections/contact';

@Component({
  selector: 'app-root',
  imports: [Nav, Hero, Story, Projects, Memories, Offscreen, Contact],
  template: `
    <app-nav />
    <main>
      <app-hero />
      <app-story />
      <app-projects />
      <app-memories />
      <app-offscreen />
      <app-contact />
    </main>
  `,
})
export class App {}

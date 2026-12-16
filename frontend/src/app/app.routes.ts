import { Routes } from '@angular/router';
import { BlogComponent } from './pages/blog/blog.component';
import { CvComponent } from './pages/cv/cv.component';
import { ContactComponent } from './pages/contact/contact.component';
import { HomeComponent } from './pages/home/home.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { ProjectsComponent } from './pages/projects/projects.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Arkaitz Galisteo · kaitzlab' },
  {
    path: 'sobre-mi',
    // Se carga aparte porque pinta Markdown.
    loadComponent: () => import('./pages/about/about.component').then((m) => m.AboutComponent),
    title: 'Sobre Arkaitz Galisteo · kaitzlab',
    data: { description: 'Quién es Arkaitz Galisteo: sus aficiones y en qué anda ahora mismo.' },
  },
  { path: 'cv', component: CvComponent, title: 'CV de Arkaitz Galisteo · kaitzlab', data: { description: 'Currículum de Arkaitz Galisteo, desarrollador de software: experiencia, tecnologías, formación e idiomas.' } },
  { path: 'proyectos', component: ProjectsComponent, title: 'Proyectos de Arkaitz Galisteo · kaitzlab', data: { description: 'Proyectos de Arkaitz Galisteo: aplicaciones web hechas con Angular, NestJS y otras tecnologías, con su código y demo.' } },
  {
    path: 'proyectos/:slug',
    loadComponent: () => import('./pages/projects/project.component').then((m) => m.ProjectComponent),
    title: 'Proyecto · kaitzlab',
    data: { dynamic: true },
  },
  { path: 'blog', component: BlogComponent, title: 'Blog · kaitzlab', data: { description: 'Blog de Arkaitz Galisteo sobre desarrollo web: Angular, TypeScript, NestJS y lo que aprende montando sus proyectos.' } },
  { path: 'blog/:slug', loadComponent: () => import('./pages/blog/post.component').then((m) => m.PostComponent), data: { dynamic: true } },
  {
    path: 'ocio',
    loadComponent: () => import('./pages/leisure/leisure.component').then((m) => m.LeisureComponent),
    title: 'Ocio · Arkaitz Galisteo',
    data: { description: 'Lo que hace Arkaitz Galisteo cuando no está programando: videojuegos, viajes, montes, series y películas.' },
  },
  {
    path: 'ocio/:slug',
    loadComponent: () => import('./pages/leisure/leisure-item.component').then((m) => m.LeisureItemComponent),
    title: 'Ocio · kaitzlab',
    data: { dynamic: true },
  },
  { path: 'contacto', component: ContactComponent, title: 'Contacto · Arkaitz Galisteo', data: { description: 'Escribe a Arkaitz Galisteo, desarrollador de software, para hacerle una propuesta, una pregunta o simplemente saludar.' } },
  {
    path: 'privacidad',
    loadComponent: () => import('./pages/privacy/privacy.component').then((m) => m.PrivacyComponent),
    title: 'Privacidad · kaitzlab',
    data: { description: 'Qué datos recoge kaitzlab.com, para qué se usan, cuánto se guardan y cómo pedir que se borren.' },
  },
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin/admin.component').then((m) => m.AdminComponent),
    canDeactivate: [(admin: { canLeave(): boolean }) => admin.canLeave()],
    title: 'Panel · kaitzlab',
  },
  { path: '**', component: NotFoundComponent, title: 'No encontrado · kaitzlab' },
];

import { Routes } from '@angular/router';
import { AboutComponent } from './pages/about/about.component';
import { BlogComponent } from './pages/blog/blog.component';
import { ContactComponent } from './pages/contact/contact.component';
import { HomeComponent } from './pages/home/home.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { ProjectsComponent } from './pages/projects/projects.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Arkaitz Galisteo · kaitzlab' },
  { path: 'sobre-mi', component: AboutComponent, title: 'Sobre mí · kaitzlab', data: { description: 'Trayectoria, tecnologías y formación de Arkaitz Galisteo.' } },
  { path: 'proyectos', component: ProjectsComponent, title: 'Proyectos · kaitzlab', data: { description: 'Proyectos de Arkaitz Galisteo.' } },
  {
    path: 'proyectos/:slug',
    loadComponent: () => import('./pages/projects/project.component').then((m) => m.ProjectComponent),
    title: 'Proyecto · kaitzlab',
    data: { dynamic: true },
  },
  { path: 'blog', component: BlogComponent, title: 'Blog · kaitzlab', data: { description: 'Blog de Arkaitz Galisteo sobre desarrollo web.' } },
  { path: 'blog/:slug', loadComponent: () => import('./pages/blog/post.component').then((m) => m.PostComponent), data: { dynamic: true } },
  { path: 'contacto', component: ContactComponent, title: 'Contacto · kaitzlab', data: { description: 'Escribe a Arkaitz Galisteo.' } },
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin/admin.component').then((m) => m.AdminComponent),
    canDeactivate: [(admin: { canLeave(): boolean }) => admin.canLeave()],
    title: 'Panel · kaitzlab',
  },
  { path: '**', component: NotFoundComponent, title: 'No encontrado · kaitzlab' },
];

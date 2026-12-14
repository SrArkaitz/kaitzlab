import { Routes } from '@angular/router';
import { AboutComponent } from './pages/about/about.component';
import { HomeComponent } from './pages/home/home.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { ProjectComponent } from './pages/projects/project.component';
import { ProjectsComponent } from './pages/projects/projects.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Arkaitz Galisteo · kaitzlab' },
  { path: 'sobre-mi', component: AboutComponent, title: 'Sobre mí · kaitzlab' },
  { path: 'proyectos', component: ProjectsComponent, title: 'Proyectos · kaitzlab' },
  { path: 'proyectos/:slug', component: ProjectComponent, title: 'Proyecto · kaitzlab' },
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin/admin.component').then((m) => m.AdminComponent),
    title: 'Panel · kaitzlab',
  },
  { path: '**', component: NotFoundComponent, title: 'No encontrado · kaitzlab' },
];

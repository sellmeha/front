import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

// Material
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule } from '@angular/material/dialog';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

// Routing
import { AppRoutingModule } from './app-routing-module';

// Components
import { App } from './app';
import { HomeComponent } from './features/donateur/pages/home/home.component';
import { FaireDonComponent } from './features/donateur/pages/faire-don/faire-don.component';
import { ImpactComponent } from './features/donateur/pages/impact/impact.component';
import { FooterComponent } from './features/donateur/components/footer/footer.component';
import { HistoriqueDon } from './features/donateur/pages/historique-don/historique-don';
import { OrganisationsComponent } from './features/donateur/components/organisations/organisations.component';
import { LastDonorsComponent } from './features/donateur/pages/last-donors/last-donors';
import { MesDons } from './features/donateur/pages/mes-dons/mes-dons';
import { FondsSolidarite } from './features/donateur/pages/fonds-solidarite/fonds-solidarite';

// Standalone Components
import { HeaderComponent } from './features/donateur/components/header/header.component';
import { DonModalComponent } from './features/donateur/pages/don-modal/don-modal.component';
import { ConnexionComponent } from './features/donateur/pages/connexion/connexion.component';
import { Profil } from './features/donateur/pages/profil/profil.component';
import { ChatBotComponent } from "./chat-bot/Chat-bot.Component";
import { Login } from './features/donateur/pages/login/login';
import { ManagementDashboardComponent } from './features/management/pages/dashboard/dashboard.component';
import { ProjectFormComponent } from './features/management/pages/project-form/project-form.component';
import { ActivityFormComponent } from './features/management/pages/activity-form/activity-form.component';
import { AuthInterceptor } from './core/services/auth-interceptor';

import { Navbar } from './features/donateur/pages/navbar/navbar.component';
import { InscriptionComponent } from './features/donateur/pages/inscription/inscription.component';

@NgModule({
  declarations: [
    App,
    HomeComponent,
    FaireDonComponent,
    ImpactComponent,
    FooterComponent,
    HistoriqueDon,
    OrganisationsComponent,
    MesDons,
    FondsSolidarite,
    LastDonorsComponent,
    Navbar,
  ],
  imports: [
    BrowserModule,
    CommonModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
    MatDialogModule,
    MatBadgeModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    // Standalone
    HeaderComponent,
    DonModalComponent,
    ConnexionComponent,
    Profil,
    ChatBotComponent,
    Login,
    ManagementDashboardComponent,
    ProjectFormComponent,
    ActivityFormComponent,
    InscriptionComponent
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }
  ],
  bootstrap: [App]
})
export class AppModule { }

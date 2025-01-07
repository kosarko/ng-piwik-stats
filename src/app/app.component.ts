import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { StatsComponentComponent } from './stats-component/stats-component.component';
import { UsageStatsComponent } from './usage-stats/usage-stats.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, StatsComponentComponent, UsageStatsComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'piwik-stats';
}

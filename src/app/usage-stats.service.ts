// usage-stats.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface ApiResponse {
  response: {
    views: {
            [year: string]: any;
            total: any;
    };
    downloads: {
            [year: string]: any;
            total: any;
    };
  }
}

export interface ChartData {
  period: string;
  views: number;
  downloads: number;
}

@Injectable({
  providedIn: 'root'
})
export class UsageStatsService {
  private baseUrl = 'https://lindat.mff.cuni.cz/statistics/handle';
  private handle = '11234/1-2837';

  constructor(private http: HttpClient) {}

  getStats(year?: string, month?: string): Observable<ChartData[]> {
    let url = `${this.baseUrl}?h=${this.handle}`;
    if (year) {
      url += `&date=${year}`;
      if (month) {
              url += `-${month}`;
      }
    }

    return this.http.get<ApiResponse>(url).pipe(
      map(response => this.transformData(response, year, month))
    );
  }

  private transformData(response: ApiResponse, year?: string, month?: string): ChartData[] {
    if (!year) {
      const keys = new Set([...Object.keys(response.response.views.total), ...Object.keys(response.response.downloads.total)]);
      const years = [...keys].filter((key) => key !== 'nb_hits' && key !== 'nb_visits' && key !== 'nb_uniq_visitors' && key !== 'nb_uniq_pageviews');
      // Yearly data
      return years.map((y)=>({
              period: y,
              views: response.response.views.total[y]?.nb_hits || 0,
              downloads: response.response.downloads.total[y]?.nb_hits || 0,
      })).sort((a, b) => a.period.localeCompare(b.period));
    }

    // Monthly view
    if (!month) {
      const months = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
      return months.map((m)=>({
              period: m,
              views: response.response.views.total[year][m]?.nb_hits || 0,
              downloads: response.response.downloads.total[year][m]?.nb_hits || 0,
      })).sort((a, b) => Number(a.period) - Number(b.period));
    }

    // Get the days in a month as a range, don't want zero base, convert to string
    const days = [...Array(new Date(Number(year), Number(month), 0).getDate()).keys()].map((x)=>((x+1) + ""));
    return days.map((d)=>({
          period: d,
          views: response.response.views.total[year][month][d]?.nb_hits || 0,
          downloads: response.response.downloads.total[year][month][d]?.nb_hits || 0,
    })).sort((a, b) => Number(a.period) - Number(b.period));
  }
}

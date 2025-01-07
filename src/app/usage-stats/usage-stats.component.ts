// usage-stats.component.ts
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import {CommonModule} from '@angular/common';
import * as d3 from 'd3';  // You'll likely want to use D3.js for Angular

interface ChartData {
  period: string;
  views: number;
  downloads: number;
}

@Component({
  imports: [CommonModule],
  selector: 'app-usage-stats',
  templateUrl: './usage-stats.component.html',
  styleUrls: ['./usage-stats.component.scss']
})
export class UsageStatsComponent implements OnInit {
  @ViewChild('chartContainer', {static: true}) chartContainer!: ElementRef;
  selectedYear: string | null = null;
  selectedMonth: string | null = null;
  
  yearlyData: ChartData[] = [
    { period: "2018", views: 2057, downloads: 1907 },
    { period: "2019", views: 1083, downloads: 792 },
    // ... rest of the data
  ];

  currentData: ChartData[] = this.yearlyData;

  constructor() {}

  ngOnInit() {
    this.drawChart();
  }

  private generateRandomDistribution(total: number, count: number): number[] {
    const numbers = Array.from({ length: count }, () => Math.random());
    const sum = numbers.reduce((a, b) => a + b, 0);
    return numbers.map(n => Math.round((n / sum) * total));
  }

  private generateMonthlyData(yearTotal: ChartData): ChartData[] {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    
    const views = this.generateRandomDistribution(yearTotal.views, 12);
    const downloads = this.generateRandomDistribution(yearTotal.downloads, 12);

    return months.map((month, index) => ({
      period: month,
      views: views[index],
      downloads: downloads[index]
    }));
  }

  private generateDailyData(monthTotal: ChartData): ChartData[] {
    const daysInMonth = 31;
    const views = this.generateRandomDistribution(monthTotal.views, daysInMonth);
    const downloads = this.generateRandomDistribution(monthTotal.downloads, daysInMonth);

    return Array.from({ length: daysInMonth }, (_, i) => ({
      period: (i + 1).toString(),
      views: views[i],
      downloads: downloads[i]
    }));
  }

  onDataPointClick(event: any): void {
    if (!this.selectedYear) {
      this.selectedYear = event.period;
      const yearData = this.yearlyData.find(d => d.period === this.selectedYear);
      if (yearData) {
        this.currentData = this.generateMonthlyData(yearData);
      }
    } else if (!this.selectedMonth) {
      this.selectedMonth = event.period;
      const monthData = this.currentData.find(d => d.period === this.selectedMonth);
      if (monthData) {
        this.currentData = this.generateDailyData(monthData);
      }
    }
    this.drawChart();
  }

  onBack(): void {
    if (this.selectedMonth) {
      this.selectedMonth = null;
      const yearData = this.yearlyData.find(d => d.period === this.selectedYear);
      if (yearData) {
        this.currentData = this.generateMonthlyData(yearData);
      }
    } else if (this.selectedYear) {
      this.selectedYear = null;
      this.currentData = this.yearlyData;
    }
    this.drawChart();
  }

  getTitle(): string {
    if (this.selectedMonth) {
      return `Daily Statistics for ${this.selectedMonth} ${this.selectedYear}`;
    } else if (this.selectedYear) {
      return `Monthly Statistics for ${this.selectedYear}`;
    }
    return 'Repository Usage Statistics';
  }

  private margin = { top: 20, right: 60, bottom: 50, left: 60 };
  private width = 800;
  private height = 400;
  private svg: any;
  private colors = {
    views: '#8884d8',
    downloads: '#82ca9d'
  };

  private drawChart(): void {
 // Clear previous chart
    d3.select(this.chartContainer.nativeElement).selectAll('*').remove();

    // Set up the SVG
    this.svg = d3.select(this.chartContainer.nativeElement)
      .append('svg')
      .attr('width', '100%')
      .attr('height', '100%')
      .attr('viewBox', `0 0 ${this.width + this.margin.left + this.margin.right} ${this.height + this.margin.top + this.margin.bottom}`)
      .append('g')
      .attr('transform', `translate(${this.margin.left},${this.margin.top})`);

    // Set up scales
    const xScale = d3.scaleBand()
      .domain(this.currentData.map(d => d.period))
      .range([0, this.width])
      .padding(0.1);

    const yScale = d3.scaleLinear()
      .domain([0, Math.max(
        d3.max(this.currentData, d => d.views) || 0,
        d3.max(this.currentData, d => d.downloads) || 0
      ) * 1.1]) // Add 10% padding at the top
      .range([this.height, 0]);

    // Create line generators
    const createLine = (key: 'views' | 'downloads') => {
      return d3.line<ChartData>()
        .x(d => (xScale(d.period) || 0) + xScale.bandwidth() / 2)
        .y(d => yScale(d[key]))
        .curve(d3.curveMonotoneX);
    };

    // Add X axis
    this.svg.append('g')
      .attr('transform', `translate(0,${this.height})`)
      .call(d3.axisBottom(xScale))
      .selectAll('text')
      .style('text-anchor', 'middle')
      .attr('dx', '0')
      .attr('dy', '20');

    // Add Y axis
    this.svg.append('g')
      .call(d3.axisLeft(yScale));

    // Add grid lines
    this.svg.append('g')
      .attr('class', 'grid')
      .call(d3.axisLeft(yScale)
        .tickSize(-this.width)
        .tickFormat(() => '')
      )
      .style('stroke-dasharray', '3,3')
      .style('stroke-opacity', 0.2);

    // Draw lines
    const drawLine = (key: 'views' | 'downloads') => {
      // Add the line
      this.svg.append('path')
        .datum(this.currentData)
        .attr('fill', 'none')
        .attr('stroke', this.colors[key])
        .attr('stroke-width', 2)
        .attr('d', createLine(key));

      // Add dots
      this.svg.selectAll(`dot-${key}`)
        .data(this.currentData)
        .enter()
        .append('circle')
        .attr('cx', (d: ChartData) => (xScale(d.period) || 0) + xScale.bandwidth() / 2) //XXX d:ChartData
        .attr('cy', (d: ChartData) => yScale(d[key])) //XXX
        .attr('r', 4)
        .attr('fill', this.colors[key])
        .style('cursor', this.selectedMonth ? 'default' : 'pointer')
        .on('click', (event: any, d: ChartData) => {
          if (!this.selectedMonth) {
            this.onDataPointClick(d);
          }
        });
    };

    drawLine('views');
    drawLine('downloads');

    // Add legend
    const legend = this.svg.append('g')
      .attr('class', 'legend')
      .attr('transform', `translate(${this.width - 100}, 0)`);

    const legendData = [
      { name: 'Views', color: this.colors.views },
      { name: 'Downloads', color: this.colors.downloads }
    ];

    legendData.forEach((d, i) => {
      const legendRow = legend.append('g')
        .attr('transform', `translate(0, ${i * 20})`);
        
      legendRow.append('rect')
        .attr('width', 10)
        .attr('height', 10)
        .attr('fill', d.color);

      legendRow.append('text')
        .attr('x', 20)
        .attr('y', 10)
        .attr('text-anchor', 'start')
        .style('text-transform', 'capitalize')
        .text(d.name);
    });

    // Add tooltip
    const tooltip = d3.select(this.chartContainer.nativeElement)
      .append('div')
      .attr('class', 'tooltip')
      .style('opacity', 0)
      .style('position', 'absolute')
      .style('background-color', 'white')
      .style('border', '1px solid #ddd')
      .style('padding', '10px')
      .style('border-radius', '4px');

    // Add hover effects
    const addTooltipInteraction = (key: 'views' | 'downloads') => {
      this.svg.selectAll(`circle`)
        .on('mouseover', (event: any, d: ChartData) => {
          tooltip.transition()
            .duration(200)
            .style('opacity', .9);
          tooltip.html(`
            <strong>${d.period}</strong><br/>
            Views: ${d.views}<br/>
            Downloads: ${d.downloads}
          `)
            .style('left', (event.pageX + 10) + 'px')
            .style('top', (event.pageY - 28) + 'px');
        })
        .on('mouseout', () => {
          tooltip.transition()
            .duration(500)
            .style('opacity', 0);
        });
    };

    addTooltipInteraction('views');
    addTooltipInteraction('downloads');
  }
}

import { TestBed } from '@angular/core/testing';

import { UsageStatsService } from './usage-stats.service';

describe('UsageStatsService', () => {
  let service: UsageStatsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UsageStatsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';

import { TotobolaService } from './totobola.service';

describe('TotobolaService', () => {
  let service: TotobolaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TotobolaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

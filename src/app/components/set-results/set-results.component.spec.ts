import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SetResultsComponent } from './set-results.component';

describe('SetResultsComponent', () => {
  let component: SetResultsComponent;
  let fixture: ComponentFixture<SetResultsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SetResultsComponent]
    });
    fixture = TestBed.createComponent(SetResultsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HistoriqueDon } from './historique-don';

describe('HistoriqueDon', () => {
  let component: HistoriqueDon;
  let fixture: ComponentFixture<HistoriqueDon>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HistoriqueDon]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HistoriqueDon);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

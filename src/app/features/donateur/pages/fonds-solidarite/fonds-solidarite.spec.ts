import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FondsSolidarite } from './fonds-solidarite';

describe('FondsSolidarite', () => {
  let component: FondsSolidarite;
  let fixture: ComponentFixture<FondsSolidarite>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FondsSolidarite]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FondsSolidarite);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

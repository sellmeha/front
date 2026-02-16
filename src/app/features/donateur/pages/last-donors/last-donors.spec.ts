import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LastDonors } from './last-donors';

describe('LastDonors', () => {
  let component: LastDonors;
  let fixture: ComponentFixture<LastDonors>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LastDonors]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LastDonors);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

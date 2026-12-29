import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { persisted } from './persisted';

const isNumber = (v: unknown): v is number => typeof v === 'number';
const make = (merge?: (stored: number, current: number) => number) =>
  TestBed.runInInjectionContext(() => persisted('test', 1, isNumber, merge));
const render = () => TestBed.inject(ApplicationRef).tick();

describe('persisted', () => {
  beforeEach(() => localStorage.clear());

  it('reads the stored value after the first render, not before', () => {
    localStorage.setItem('atelier-nord.test', '7');
    const value = make();
    expect(value()).toBe(1);
    render();
    expect(value()).toBe(7);
  });

  it('writes changes back', () => {
    const value = make();
    render();
    value.set(3);
    render();
    expect(localStorage.getItem('atelier-nord.test')).toBe('3');
  });

  it.each(['"text"', '{broken', 'null'])('ignores unusable data: %s', (raw) => {
    localStorage.setItem('atelier-nord.test', raw);
    const value = make();
    render();
    expect(value()).toBe(1);
  });

  it('can merge a change made before the stored value arrived', () => {
    localStorage.setItem('atelier-nord.test', '7');
    const value = make((stored, current) => stored + current);
    value.set(2);
    render();
    expect(value()).toBe(9);
  });
});

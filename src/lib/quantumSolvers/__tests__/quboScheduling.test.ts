import { describe, it, expect } from './_testHarness';
import {
  buildSchedulingQubo,
  is_valid_scheduling,
  decode_scheduling_counts,
  defaultSchedulingInstance,
  schedulingInputFromGraph,
} from '../quboScheduling';

const SMALL = {
  jobs: [
    { id: 'j1', weight: 1 }, { id: 'j2', weight: 2 },
    { id: 'j3', weight: 3 }, { id: 'j4', weight: 4 },
  ],
  slots: [
    { id: 's1', capacity: 1 }, { id: 's2', capacity: 1 },
    { id: 's3', capacity: 1 }, { id: 's4', capacity: 1 },
  ],
  precedences: [{ before: 'j1', after: 'j2' }],
};

describe('A4 QUBO Scheduling', () => {
  it('buildSchedulingQubo: dimensioni e penalità corrette', () => {
    const p = buildSchedulingQubo(SMALL);
    expect(p.J).toBe(4);
    expect(p.S).toBe(4);
    expect(p.N).toBe(16);
    expect(p.P1).toBeGreaterThan(0);
    expect(p.P2).toBeGreaterThan(0);
    expect(p.P3).toBeGreaterThan(0);
    expect(p.P4).toBe(1);
  });

  it('is_valid_scheduling: accetta soluzione valida, rifiuta precedenza violata', () => {
    const valid = [
      1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1,
    ];
    const v = is_valid_scheduling(valid, SMALL);
    expect(v.valid).toBe(true);
    expect(v.makespan).toBe(3);

    const invalid = [
      0,1,0,0, 1,0,0,0, 0,0,1,0, 0,0,0,1,
    ];
    const v2 = is_valid_scheduling(invalid, SMALL);
    expect(v2.valid).toBe(false);
    expect(v2.reason).toMatch(/PRECEDENZA_VIOLATA/);
  });

  it('decode_scheduling_counts: sceglie soluzione più frequente', () => {
    const validBits = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1].join('');
    const counts: Record<string, number> = { [validBits]: 800 };
    const r = decode_scheduling_counts(counts, SMALL);
    expect(r.valid).toBe(true);
    expect(r.makespan).toBe(3);
    expect(r.assignment.j1).toBe('s1');
    expect(r.assignment.j2).toBe('s2');
  });

  it('defaultSchedulingInstance: log-turni ha 6 job 6 slot', () => {
    const inp = defaultSchedulingInstance('log-turni');
    expect(inp.jobs.length).toBe(6);
    expect(inp.slots.length).toBe(6);
  });

  it('schedulingInputFromGraph: usa numNodes per J e S=J', () => {
    const inp = schedulingInputFromGraph('log-turni', {
      numNodes: 5,
      edges: [[0,1],[1,2],[2,3],[3,4],[0,4]],
      weights: [1,1,1,1,1],
    });
    expect(inp.jobs.length).toBe(5);
    expect(inp.slots.length).toBe(5);
    expect(inp.precedences?.length).toBe(5);
  });
});
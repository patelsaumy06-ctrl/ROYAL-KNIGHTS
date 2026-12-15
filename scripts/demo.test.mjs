import test from 'node:test';
import assert from 'node:assert/strict';
import { demo, demoAccount } from '../src/services/demo.js';

test('the sample workspace counts open urgent requests and discards edits on exit', () => {
  const events = [];
  const unsubscribe = demo.subscribe(() => events.push(demo.read()));
  try {
    const account = demoAccount();
    assert.equal(account.demo, true);
    const { needs, stats } = demo.read();
    assert.equal(stats.urgent, 1);
    assert.equal(stats.totalNeeds, 4);
    demo.update({ needs: needs.map(n => n.priority === 'urgent' ? { ...n, status: 'resolved' } : n) });
    assert.equal(demo.read().stats.urgent, 0);
    assert.equal(demo.read().stats.resolved, stats.resolved + 1);
    demo.update({ needs: [] });
    assert.equal(demo.read().stats.totalNeeds, 0);
    assert.equal(demo.read().stats.resolved, 0);
    demo.close();
    assert.equal(demo.read(), null);
    assert.equal(events.length, 4);
    demoAccount('Health NGO');
    assert.equal(demo.read().needs[0].category, 'Medical');
    assert.equal(demo.read().stats.urgent, 1);
  } finally {
    unsubscribe();
    demo.close();
  }
});

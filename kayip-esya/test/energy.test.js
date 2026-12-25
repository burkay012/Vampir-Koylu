import test from 'node:test';
import assert from 'node:assert/strict';
import { refill, spend, grant, msToNext } from '../src/energy.js';

test('dolum tam aralıkları sayar, artan süreyi korur', () =>
  assert.deepEqual(refill({ value: 10, at: 0 }, 250000), { value: 12, at: 240000 }));
test('dolum 60 üstüne çıkmaz', () => assert.equal(refill({ value: 59, at: 0 }, 9e9).value, 60));
test('ödülle aşılan enerji silinmez', () => assert.equal(refill({ value: 75, at: 0 }, 9e9).value, 75));
test('saat geri alınırsa enerji korunur, dolum yeniden başlar', () =>
  assert.deepEqual(refill({ value: 10, at: 500000 }, 1000), { value: 10, at: 1000 }));
test('enerji yetmezse harcanmaz', () => assert.equal(spend({ value: 0, at: 0 }, 1, 0), null));
test('doluyken harcayınca dolum o anda başlar', () =>
  assert.deepEqual(spend({ value: 60, at: 0 }, 1, 9e6), { value: 59, at: 9e6 }));
test('ödül sınırı aşabilir', () => assert.equal(grant({ value: 50, at: 0 }, 20, 0).value, 70));
test('sonraki enerjiye kalan süre', () => assert.equal(msToNext({ value: 10, at: 0 }, 30000), 90000));
test('doluyken kalan süre 0', () => assert.equal(msToNext({ value: 60, at: 0 }, 30000), 0));

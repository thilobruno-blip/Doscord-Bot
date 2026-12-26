import test from 'node:test';
import assert from 'node:assert/strict';
import { openStore, levelFor } from '../src/store.js';
test('Level und XP',()=>{
  const s=openStore(':memory:');
  assert.equal(levelFor(99),0); assert.equal(levelFor(100),1); assert.equal(levelFor(400),2);
  assert.deepEqual(s.xp('g','u',100000,15),{before:0,after:0});
  assert.equal(s.xp('g','u',100001,15),null); assert.equal(s.player('g','u').xp,15); s.close();
});
test('Belohnungen und Kauf',()=>{
  const s=openStore(':memory:');
  assert.equal(s.reward('g','u','daily',100000,100).amount,100);
  assert.ok(s.reward('g','u','daily',100001,100).wait>0);
  assert.equal(s.buy('g','u','crown'),false); assert.equal(s.buy('g','u','crystal'),true);
  assert.equal(s.player('g','u').coins,0); assert.equal(s.player('other','u').xp,0); s.close();
});
test('Willkommen',()=>{const s=openStore(':memory:'); s.setWelcome('g','123'); assert.equal(s.welcome('g'),'123'); s.close()});

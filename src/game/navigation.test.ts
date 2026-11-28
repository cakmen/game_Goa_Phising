import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decideBackHomeAction,
  getExternalReferrerUrl,
  parseSafeHttpUrl,
} from './navigation';

test('parseSafeHttpUrl accepts http/https and rejects javascript/data schemes', () => {
  assert.equal(parseSafeHttpUrl('https://lumi.education/home'), 'https://lumi.education/home');
  assert.equal(parseSafeHttpUrl('http://localhost:8080/beranda'), 'http://localhost:8080/beranda');
  assert.equal(parseSafeHttpUrl('javascript:alert(1)'), null);
  assert.equal(parseSafeHttpUrl('data:text/html,hello'), null);
  assert.equal(parseSafeHttpUrl('not-a-url'), null);
});

test('getExternalReferrerUrl ignores same-game referrer so it never loops back to game start', () => {
  assert.equal(
    getExternalReferrerUrl(
      'https://user.github.io/gua-phishing/?autostart=1',
      'https://user.github.io/gua-phishing/',
    ),
    null,
  );
  assert.equal(
    getExternalReferrerUrl(
      'https://lumi.sekolah.id/game-map#stage-3',
      'https://user.github.io/gua-phishing/',
    ),
    'https://lumi.sekolah.id/game-map#stage-3',
  );
});

test('decideBackHomeAction prioritizes explicit ?home= or stored URL', () => {
  const action = decideBackHomeAction({
    search: '?home=https%3A%2F%2Flumi.sekolah.id%2Fmap',
    storedHomeUrl: null,
    referrer: '',
    currentHref: 'https://user.github.io/gua-phishing/',
    hasOpener: true,
    historyLength: 3,
  });
  assert.deepEqual(action, { type: 'redirect', url: 'https://lumi.sekolah.id/map' });
});

test('decideBackHomeAction closes tab when opened from Lumi in a new tab (hasOpener)', () => {
  const action = decideBackHomeAction({
    search: '',
    storedHomeUrl: null,
    referrer: 'https://lumi.sekolah.id/map',
    currentHref: 'https://user.github.io/gua-phishing/',
    hasOpener: true,
    historyLength: 2,
  });
  assert.deepEqual(action, { type: 'close-tab' });
});

test('decideBackHomeAction uses history-back only when referrer is external', () => {
  const withExternalRef = decideBackHomeAction({
    search: '',
    storedHomeUrl: null,
    referrer: 'https://lumi.sekolah.id/stage-3',
    currentHref: 'https://user.github.io/gua-phishing/',
    hasOpener: false,
    historyLength: 2,
  });
  assert.deepEqual(withExternalRef, { type: 'history-back' });

  const withoutExternalRef = decideBackHomeAction({
    search: '',
    storedHomeUrl: null,
    referrer: 'https://user.github.io/gua-phishing/',
    currentHref: 'https://user.github.io/gua-phishing/?autostart=1',
    hasOpener: false,
    historyLength: 4,
  });
  assert.deepEqual(withoutExternalRef, { type: 'fallback-hint' });
});

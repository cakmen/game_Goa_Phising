import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSafeHttpUrl, resolveHomeReturnUrl } from './navigation';

test('parseSafeHttpUrl accepts http/https and rejects javascript/data schemes', () => {
  assert.equal(parseSafeHttpUrl('https://lumi.education/home'), 'https://lumi.education/home');
  assert.equal(parseSafeHttpUrl('http://localhost:8080/beranda'), 'http://localhost:8080/beranda');
  assert.equal(parseSafeHttpUrl('javascript:alert(1)'), null);
  assert.equal(parseSafeHttpUrl('data:text/html,hello'), null);
  assert.equal(parseSafeHttpUrl('not-a-url'), null);
});

test('resolveHomeReturnUrl prioritizes valid query parameters over referrer', () => {
  const url = resolveHomeReturnUrl(
    '?home=https%3A%2F%2Fsekolah.sch.id%2Flumi',
    'https://other.example.com/',
    'https://user.github.io/gua-phishing/',
  );
  assert.equal(url, 'https://sekolah.sch.id/lumi');
});

test('resolveHomeReturnUrl falls back to referrer when different from current URL', () => {
  const url = resolveHomeReturnUrl(
    '',
    'https://lumi.sekolah.id/modul-1',
    'https://user.github.io/gua-phishing/',
  );
  assert.equal(url, 'https://lumi.sekolah.id/modul-1');
});

test('resolveHomeReturnUrl ignores unsafe query param and falls back safely', () => {
  const url = resolveHomeReturnUrl(
    '?home=javascript:alert(1)',
    'https://lumi.sekolah.id/beranda',
    'https://user.github.io/gua-phishing/',
  );
  assert.equal(url, 'https://lumi.sekolah.id/beranda');
});

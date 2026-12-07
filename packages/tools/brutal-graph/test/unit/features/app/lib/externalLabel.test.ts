import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { externalKindLabel, externalLabel } from '#src/features/app/lib/externalLabel.ts';
import {
  GITHUB,
  NODE_FS,
  OWN_API,
  REACT,
  UNKNOWN_TARGET,
} from '#test/support/lib/ExternalsConfig.ts';

describe('externalLabel', () => {
  it('shows the name of a package, a built-in, an origin and a path of the site', () => {
    assert.equal(externalLabel(REACT), 'react');
    assert.equal(externalLabel(NODE_FS), 'node:fs');
    assert.equal(externalLabel(GITHUB), 'api.github.com');
    assert.equal(externalLabel(OWN_API), '/api');
  });

  it('says plainly that a target is unknown', () => {
    assert.equal(externalLabel(UNKNOWN_TARGET), 'cible inconnue');
  });
});

describe('externalKindLabel', () => {
  it('names each kind and scope in French', () => {
    assert.equal(externalKindLabel(REACT), 'paquet');
    assert.equal(externalKindLabel(NODE_FS), 'module Node');
    assert.equal(externalKindLabel(GITHUB), 'origine HTTP');
    assert.equal(externalKindLabel(OWN_API), 'même origine');
    assert.equal(externalKindLabel(UNKNOWN_TARGET), 'appel réseau sans cible');
  });
});

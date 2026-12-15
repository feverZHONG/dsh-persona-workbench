import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { renderClient } from '../scripts/build-client.mjs'

const current = readFileSync(new URL('../client.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n')
assert.equal(current, renderClient(), 'client.js must be rebuilt from client-src with scripts/build-client.mjs')

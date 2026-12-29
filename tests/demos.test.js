import assert from 'node:assert/strict'
import test from 'node:test'
import { areaHectares, isSimple } from '../src/demos/geo.js'
import { BM25, retrieve, tokenize } from '../src/demos/rag.js'
import { decode, densityGrid, letterbox, toSource } from '../src/demos/yolo.js'

test('retrieval keeps identifiers and refuses off-topic questions', () => {
  assert.deepEqual(tokenize('The WS-C3750G at 192.168.1.1'), ['ws-c3750g', 'ws', 'c3750g', '3750', '192.168.1.1'])
  const ix = new BM25([
    { text: 'Reset: hold the reset button to restore factory settings' },
    { text: 'VLAN: assign the port to the vlan with switchport access' },
    { text: 'Wireless: use WPA3 security on the access point' },
  ])
  assert.equal(retrieve(ix, 'How do I factory reset?')[0].index, 0)
  assert.deepEqual(retrieve(ix, 'chocolate cake recipe'), [])
  const ip = new BM25([{ text: 'Client has a 169.254.x.x address' }, { text: 'Port LEDs' }])
  assert.equal(retrieve(ip, 'why a 169.254 address?').length, 1)
})

test('YOLO output is decoded, de-duplicated and mapped to the source image', () => {
  // 3 anchors, 2 classes: two overlapping hits of class 1 and one weak hit
  const data = Float32Array.from([320, 322, 100, 320, 320, 100, 100, 100, 10, 50, 50, 10, 0, 0, 0.1, 0.9, 0.8, 0])
  const boxes = decode(data, [1, 6, 3], { conf: 0.25 })
  assert.equal(boxes.length, 1)
  assert.equal(boxes[0].cls, 1)
  assert.equal(decode(data, [1, 6, 3], { conf: 0.25, only: 0 }).length, 0)
  assert.deepEqual(letterbox(1280, 720), { scale: 0.5, dx: 0, dy: 140 })
  const b = toSource(boxes[0], 1280, 720)
  assert.deepEqual([b.x1, b.y1, b.x2, b.y2], [540, 310, 740, 410])
  assert.deepEqual(densityGrid([b], 1280, 720), [0, 0, 0, 0, 1, 0, 0, 0, 0])
})

test('polygon area and validity', () => {
  // Plot A of the project's seed data: 0.0088° × 0.0062° at 30.07° N
  const plot = [[30.0668, 78.0322], [30.0668, 78.041], [30.073, 78.041], [30.073, 78.0322]]
  assert.ok(Math.abs(areaHectares(plot) - 58.38) < 0.1, String(areaHectares(plot)))
  assert.equal(isSimple(plot), true)
  assert.equal(isSimple([plot[0], plot[2], plot[1], plot[3]]), false)
})

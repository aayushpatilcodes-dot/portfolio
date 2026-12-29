import assert from 'node:assert/strict'
import test from 'node:test'
import { areaHectares, isSimple } from '../src/demos/geo.js'
import { extractItems, findDeadline, normaliseItems, sweep } from '../src/demos/meet.js'
import { BM25, retrieve, tokenize } from '../src/demos/rag.js'
import { decode, densityGrid, letterbox, toSource } from '../src/demos/yolo.js'

const WED = new Date(2026, 6, 15, 10) // Wednesday 15 July 2026

test('deadlines resolve against the current date', () => {
  const at = (s) => findDeadline(s, WED)?.date
  assert.equal(at('by tomorrow'), '2026-07-16')
  assert.equal(at('by Friday'), '2026-07-17')
  assert.equal(at('on Wednesday'), '2026-07-22')
  assert.equal(at('next week'), '2026-07-20')
  assert.equal(at('end of the month'), '2026-07-31')
  assert.equal(at('end of day'), '2026-07-15')
  assert.equal(at('by end of week'), '2026-07-17')
  assert.equal(at('by March 3rd'), '2027-03-03')
  assert.equal(at('before 20 August'), '2026-08-20')
  assert.equal(at('by 2026-09-01'), '2026-09-01')
  assert.equal(at('whenever'), undefined)
})

test('action items get an owner, a deadline and a decision', () => {
  const items = extractItems(`Priya: We agreed to launch the beta.
Rahul: We decided to delay the launch. I'll fix the login bug by tomorrow.
Priya: Sara, can you prepare the email by Friday?
Sara: Sure. The page looks good. I won't change it.
Priya: We need to book a room.
Action: Rahul to update the docs`, WED)
  assert.deepEqual(items.map((i) => [i.owner, i.task, i.deadline]), [
    ['Rahul', 'Fix the login bug', '2026-07-16'],
    ['Sara', 'Prepare the email', '2026-07-17'],
    ['Unassigned', 'Book a room', null],
    ['Rahul', 'Update the docs', null],
  ])
  assert.equal(items[0].decision, 'We decided to delay the launch.')
  assert.equal(items[1].decision, '')
  assert.deepEqual(extractItems('Sara: Nice weather today.', WED), [])
  assert.deepEqual(normaliseItems('nonsense'), [])
})

test('reminders fire when due, respect the cooldown and stop when done', () => {
  const t = WED.getTime(), H = 3600e3
  const item = { id: 'a', owner: 'R', task: 'T', deadline: '2026-07-16', status: 'pending', createdAt: t }
  assert.equal(sweep([item], [], t).length, 0)
  const sent = sweep([item], [], t + 24 * H)
  assert.match(sent[0].text, /due soon/)
  assert.equal(sweep([item], sent, t + 30 * H).length, 0)
  assert.match(sweep([item], sent, t + 48 * H)[0].text, /overdue/)
  assert.equal(sweep([{ ...item, status: 'completed' }], [], t + 48 * H).length, 0)
  assert.equal(sweep([{ ...item, deadline: null }], [], t + 48 * H).length, 0)
})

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

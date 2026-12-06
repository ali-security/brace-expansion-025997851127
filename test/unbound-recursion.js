var test = require('tape');
var performance = require('perf_hooks').performance;
var expand = require('..');


// https://github.com/juliangruber/brace-expansion/security/advisories/GHSA-3jxr-9vmj-r5cp
test('unbound recursion', function (t) {
  // A run of non-expanding `{}` groups used to expand `post` once per group,
  // doubling the work on every group. This 30-group, 90 byte input blocked
  // for minutes.
  const str =
    'a{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{},{}'
  const startTime = performance.now()
  const expanded = expand(str)
  const endTime = performance.now()
  const timeTaken = endTime - startTime
  t.deepEqual(expanded, [str], 'does not expand')
  t.ok(
    timeTaken < 1000,
    `Expected time (${timeTaken}ms) to be less than 1000ms`
  )
  t.end()
})

test('unbound recursion: long run of {a},b} rewrites', function (t) {
  // Every non-expanding `{}` followed by `,...}` restarts expansion on a
  // rewritten string. That restart used to recurse once per group, so a long
  // run of groups grew the call stack without bound.
  const n = 5000
  const parts = []
  for (let i = 0; i < n; i++) parts.push('{}')
  const str = parts.join(',')
  const startTime = performance.now()
  const expanded = expand(str)
  const endTime = performance.now()
  const duration = endTime - startTime
  t.deepEqual(expanded, [str], 'does not expand')
  t.ok(duration < 5000, `expected expansion to be less than 5000ms: ${duration}ms`)
  t.end()
})

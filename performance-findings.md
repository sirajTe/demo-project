Performance Finding
Root Cause
1.Repeated filtering calculations.
2.Unnecessary component re-render

Before 
before — Chrome 158.0.8127.37, 4x CPU slowdown
┌─────────┬─────────────┬──────────┬───────────┬──────────┐
│ (index) │ key         │ query    │ latencyMs │ commitMs │
├─────────┼─────────────┼──────────┼───────────┼──────────┤
│ 0       │ 'j'         │ 'j'      │ 224       │ 203.1    │
│ 1       │ 'o'         │ 'jo'     │ 200       │ 192.7    │
│ 2       │ 'h'         │ 'joh'    │ 200       │ 193.5    │
│ 3       │ 'n'         │ 'john'   │ 184       │ 174.8    │
│ 4       │ 'Backspace' │ 'joh'    │ 200       │ 190.9    │
│ 5       │ 'Backspace' │ 'jo'     │ 200       │ 190.4    │
│ 6       │ 'Backspace' │ 'j'      │ 208       │ 200.3    │
│ 7       │ 'Backspace' │ ''       │ 96        │ 74       │
│ 8       │ 'a'         │ 'a'      │ 184       │ 175.8    │
│ 9       │ 'c'         │ 'ac'     │ 256       │ 242.1    │
│ 10      │ 't'         │ 'act'    │ 256       │ 247.7    │
│ 11      │ 'i'         │ 'acti'   │ 248       │ 244.5    │
│ 12      │ 'v'         │ 'activ'  │ 272       │ 262.8    │
│ 13      │ 'e'         │ 'active' │ 256       │ 253      │
│ 14      │ 'Backspace' │ 'activ'  │ 280       │ 271.1    │
│ 15      │ 'Backspace' │ 'acti'   │ 256       │ 248      │
│ 16      │ 'Backspace' │ 'act'    │ 256       │ 249.9    │
│ 17      │ 'Backspace' │ 'ac'     │ 248       │ 240.3    │
│ 18      │ 'Backspace' │ 'a'      │ 184       │ 171.2    │
│ 19      │ 'Backspace' │ ''       │ 80        │ 74       │
└─────────┴─────────────┴──────────┴───────────┴──────────┘
Interaction latency (ms): { count: 20, mean: 214.4, p50: 208, p95: 272, max: 280 }
Computation per interaction (ms):
┌──────────────┬───────┬───────┬───────┬───────┬───────┐
│ (index)      │ count │ mean  │ p50   │ p95   │ max   │
├──────────────┼───────┼───────┼───────┼───────┼───────┤
│ summary      │ 20    │ 2.9   │ 2.9   │ 3.2   │ 3.4   │
│ statusCounts │ 20    │ 146.9 │ 157.8 │ 185.6 │ 192.9 │
│ filter       │ 20    │ 28.5  │ 31    │ 36.2  │ 38.3  │
│ sort         │ 20    │ 22.9  │ 30.3  │ 37.8  │ 39.1  │
└──────────────┴───────┴───────┴───────┴───────┴───────┘
React commit duration per interaction (ms): { count: 20, mean: 205, p50: 200.3, p95: 262.8, max: 271.1 }
Component renders across 20 interactions: {
  SummaryCard: 80,
  SummaryCards: 20,
  UserToolbar: 20,
  UserTable: 20,
  Dashboard: 20
}
p95 target 200 ms: NOT met

After
combined — Chrome 158.0.8127.37, 4x CPU slowdown
┌─────────┬─────────────┬──────────┬───────────┬──────────┐
│ (index) │ key         │ query    │ latencyMs │ commitMs │
├─────────┼─────────────┼──────────┼───────────┼──────────┤
│ 0       │ 'j'         │ 'j'      │ 104       │ 84.4     │
│ 1       │ 'o'         │ 'jo'     │ 72        │ 66.5     │
│ 2       │ 'h'         │ 'joh'    │ 88        │ 80.6     │
│ 3       │ 'n'         │ 'john'   │ 80        │ 72.3     │
│ 4       │ 'Backspace' │ 'joh'    │ 80        │ 69.3     │
│ 5       │ 'Backspace' │ 'jo'     │ 80        │ 73.6     │
│ 6       │ 'Backspace' │ 'j'      │ 96        │ 84.6     │
│ 7       │ 'Backspace' │ ''       │ 56        │ 34       │
│ 8       │ 'a'         │ 'a'      │ 88        │ 82.3     │
│ 9       │ 'c'         │ 'ac'     │ 112       │ 93.8     │
│ 10      │ 't'         │ 'act'    │ 104       │ 93.3     │
│ 11      │ 'i'         │ 'acti'   │ 120       │ 113.5    │
│ 12      │ 'v'         │ 'activ'  │ 128       │ 121.4    │
│ 13      │ 'e'         │ 'active' │ 128       │ 119.2    │
│ 14      │ 'Backspace' │ 'activ'  │ 120       │ 113.9    │
│ 15      │ 'Backspace' │ 'acti'   │ 96        │ 89.9     │
│ 16      │ 'Backspace' │ 'act'    │ 96        │ 91.8     │
│ 17      │ 'Backspace' │ 'ac'     │ 96        │ 89.1     │
│ 18      │ 'Backspace' │ 'a'      │ 104       │ 89.3     │
│ 19      │ 'Backspace' │ ''       │ 40        │ 32.4     │
└─────────┴─────────────┴──────────┴───────────┴──────────┘
Interaction latency (ms): { count: 20, mean: 94.4, p50: 96, p95: 128, max: 128 }
Computation per interaction (ms):
┌──────────────┬───────┬──────┬──────┬──────┬──────┐
│ (index)      │ count │ mean │ p50  │ p95  │ max  │
├──────────────┼───────┼──────┼──────┼──────┼──────┤
│ statusCounts │ 20    │ 65.4 │ 66.9 │ 91   │ 91.1 │
│ filter       │ 20    │ 15.5 │ 14.8 │ 25.6 │ 25.9 │
└──────────────┴───────┴──────┴──────┴──────┴──────┘
React commit duration per interaction (ms): { count: 20, mean: 84.8, p50: 84.6, p95: 119.2, max: 121.4 }
Component renders across 20 interactions: { UserToolbar: 20, UserTable: 20, Dashboard: 20 }
p95 target 200 ms: met

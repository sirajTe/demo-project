Performance Findings
Root Causes
1.Reapeated filtering calculation.
2.Unnecessary component re-renders.

Before
before — Chrome 158.0.8127.37, 4x CPU slowdown
┌─────────┬─────────────┬──────────┬───────────┬──────────┐
│ (index) │ key         │ query    │ latencyMs │ commitMs │
├─────────┼─────────────┼──────────┼───────────┼──────────┤
│ 0       │ 'j'         │ 'j'      │ 216       │ 197.6    │
│ 1       │ 'o'         │ 'jo'     │ 168       │ 162.6    │
│ 2       │ 'h'         │ 'joh'    │ 192       │ 187.2    │
│ 3       │ 'n'         │ 'john'   │ 192       │ 186.1    │
│ 4       │ 'Backspace' │ 'joh'    │ 192       │ 187.5    │
│ 5       │ 'Backspace' │ 'jo'     │ 192       │ 185.1    │
│ 6       │ 'Backspace' │ 'j'      │ 208       │ 201.5    │
│ 7       │ 'Backspace' │ ''       │ 112       │ 89.6     │
│ 8       │ 'a'         │ 'a'      │ 192       │ 183.9    │
│ 9       │ 'c'         │ 'ac'     │ 264       │ 247.5    │
│ 10      │ 't'         │ 'act'    │ 280       │ 269.8    │
│ 11      │ 'i'         │ 'acti'   │ 272       │ 261.6    │
│ 12      │ 'v'         │ 'activ'  │ 256       │ 251.8    │
│ 13      │ 'e'         │ 'active' │ 248       │ 240.4    │
│ 14      │ 'Backspace' │ 'activ'  │ 256       │ 247.1    │
│ 15      │ 'Backspace' │ 'acti'   │ 248       │ 240.5    │
│ 16      │ 'Backspace' │ 'act'    │ 240       │ 236.8    │
│ 17      │ 'Backspace' │ 'ac'     │ 240       │ 233.5    │
│ 18      │ 'Backspace' │ 'a'      │ 184       │ 166.9    │
│ 19      │ 'Backspace' │ ''       │ 80        │ 74.3     │
└─────────┴─────────────┴──────────┴───────────┴──────────┘
Interaction latency (ms): { count: 20, mean: 211.6, p50: 208, p95: 272, max: 280 }
Computation per interaction (ms):
┌──────────────┬───────┬──────┬───────┬───────┬───────┐
│ (index)      │ count │ mean │ p50   │ p95   │ max   │
├──────────────┼───────┼──────┼───────┼───────┼───────┤
│ summary      │ 20    │ 2.9  │ 2.8   │ 3.1   │ 3.3   │
│ statusCounts │ 20    │ 143  │ 155.5 │ 180.9 │ 185.1 │
│ filter       │ 20    │ 28.6 │ 30.5  │ 36.5  │ 37.5  │
│ sort         │ 20    │ 24.2 │ 29.4  │ 45.2  │ 49    │
└──────────────┴───────┴──────┴───────┴───────┴───────┘
React commit duration per interaction (ms): { count: 20, mean: 202.6, p50: 197.6, p95: 261.6, max: 269.8 }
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
│ 0       │ 'j'         │ 'j'      │ 128       │ 107.6    │
│ 1       │ 'o'         │ 'jo'     │ 96        │ 88.7     │
│ 2       │ 'h'         │ 'joh'    │ 88        │ 81.4     │
│ 3       │ 'n'         │ 'john'   │ 80        │ 70.5     │
│ 4       │ 'Backspace' │ 'joh'    │ 80        │ 70.3     │
│ 5       │ 'Backspace' │ 'jo'     │ 80        │ 71.3     │
│ 6       │ 'Backspace' │ 'j'      │ 96        │ 90.8     │
│ 7       │ 'Backspace' │ ''       │ 56        │ 36.9     │
│ 8       │ 'a'         │ 'a'      │ 112       │ 100.2    │
│ 9       │ 'c'         │ 'ac'     │ 136       │ 120.5    │
│ 10      │ 't'         │ 'act'    │ 120       │ 107.4    │
│ 11      │ 'i'         │ 'acti'   │ 112       │ 104      │
│ 12      │ 'v'         │ 'activ'  │ 96        │ 91.2     │
│ 13      │ 'e'         │ 'active' │ 104       │ 96.6     │
│ 14      │ 'Backspace' │ 'activ'  │ 104       │ 99.6     │
│ 15      │ 'Backspace' │ 'acti'   │ 104       │ 98.9     │
│ 16      │ 'Backspace' │ 'act'    │ 96        │ 88.3     │
│ 17      │ 'Backspace' │ 'ac'     │ 120       │ 114.5    │
│ 18      │ 'Backspace' │ 'a'      │ 120       │ 101.8    │
│ 19      │ 'Backspace' │ ''       │ 40        │ 34.9     │
└─────────┴─────────────┴──────────┴───────────┴──────────┘
Interaction latency (ms): { count: 20, mean: 98.4, p50: 96, p95: 128, max: 136 }
Computation per interaction (ms):
┌──────────────┬───────┬──────┬──────┬──────┬──────┐
│ (index)      │ count │ mean │ p50  │ p95  │ max  │
├──────────────┼───────┼──────┼──────┼──────┼──────┤
│ statusCounts │ 20    │ 67.8 │ 71.6 │ 87.6 │ 87.8 │
│ filter       │ 20    │ 17.2 │ 17.8 │ 23.5 │ 29   │
└──────────────┴───────┴──────┴──────┴──────┴──────┘
React commit duration per interaction (ms): { count: 20, mean: 88.8, p50: 91.2, p95: 114.5, max: 120.5 }
Component renders across 20 interactions: { UserToolbar: 20, UserTable: 20, Dashboard: 20 }
p95 target 200 ms: met
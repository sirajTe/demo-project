Proformace Finding
1.Repeated filtering calculations
2.Unnecessary componet re-render

before — Chrome 158.0.8127.37, 4x CPU slowdown
┌─────────┬─────────────┬──────────┬───────────┬──────────┐
│ (index) │ key         │ query    │ latencyMs │ commitMs │
├─────────┼─────────────┼──────────┼───────────┼──────────┤
│ 0       │ 'j'         │ 'j'      │ 224       │ 204.7    │
│ 1       │ 'o'         │ 'jo'     │ 192       │ 185.1    │
│ 2       │ 'h'         │ 'joh'    │ 192       │ 186.6    │
│ 3       │ 'n'         │ 'john'   │ 192       │ 188.8    │
│ 4       │ 'Backspace' │ 'joh'    │ 192       │ 187      │
│ 5       │ 'Backspace' │ 'jo'     │ 192       │ 186.5    │
│ 6       │ 'Backspace' │ 'j'      │ 200       │ 196      │
│ 7       │ 'Backspace' │ ''       │ 96        │ 76.8     │
│ 8       │ 'a'         │ 'a'      │ 176       │ 170.7    │
│ 9       │ 'c'         │ 'ac'     │ 248       │ 236.4    │
│ 10      │ 't'         │ 'act'    │ 256       │ 247.7    │
│ 11      │ 'i'         │ 'acti'   │ 248       │ 243      │
│ 12      │ 'v'         │ 'activ'  │ 256       │ 245.6    │
│ 13      │ 'e'         │ 'active' │ 248       │ 241.5    │
│ 14      │ 'Backspace' │ 'activ'  │ 248       │ 241.1    │
│ 15      │ 'Backspace' │ 'acti'   │ 256       │ 247.4    │
│ 16      │ 'Backspace' │ 'act'    │ 248       │ 244      │
│ 17      │ 'Backspace' │ 'ac'     │ 240       │ 233.8    │
│ 18      │ 'Backspace' │ 'a'      │ 184       │ 168.8    │
│ 19      │ 'Backspace' │ ''       │ 80        │ 74.1     │
└─────────┴─────────────┴──────────┴───────────┴──────────┘
Interaction latency (ms): { count: 20, mean: 208.4, p50: 200, p95: 256, max: 256 }
Computation per interaction (ms):
┌──────────────┬───────┬───────┬──────┬───────┬───────┐
│ (index)      │ count │ mean  │ p50  │ p95   │ max   │
├──────────────┼───────┼───────┼──────┼───────┼───────┤
│ summary      │ 20    │ 2.9   │ 3    │ 3.3   │ 3.3   │
│ statusCounts │ 20    │ 142.4 │ 154  │ 172.8 │ 176.5 │
│ filter       │ 20    │ 28.5  │ 30.7 │ 34.7  │ 36.7  │
│ sort         │ 20    │ 22.7  │ 29.8 │ 39.4  │ 40.6  │
└──────────────┴───────┴───────┴──────┴───────┴───────┘
React commit duration per interaction (ms): { count: 20, mean: 200.3, p50: 196, p95: 247.4, max: 247.7 }
Component renders across 20 interactions: {
  SummaryCard: 80,
  SummaryCards: 20,
  UserToolbar: 20,
  UserTable: 20,
  Dashboard: 20
}
p95 target 200 ms: NOT met


After Fixed 
comined — Chrome 158.0.8127.37, 4x CPU slowdown
┌─────────┬─────────────┬──────────┬───────────┬──────────┐
│ (index) │ key         │ query    │ latencyMs │ commitMs │
├─────────┼─────────────┼──────────┼───────────┼──────────┤
│ 0       │ 'j'         │ 'j'      │ 96        │ 81.7     │
│ 1       │ 'o'         │ 'jo'     │ 88        │ 77.9     │
│ 2       │ 'h'         │ 'joh'    │ 80        │ 71.9     │
│ 3       │ 'n'         │ 'john'   │ 80        │ 73.1     │
│ 4       │ 'Backspace' │ 'joh'    │ 80        │ 70.9     │
│ 5       │ 'Backspace' │ 'jo'     │ 80        │ 70.9     │
│ 6       │ 'Backspace' │ 'j'      │ 96        │ 86.2     │
│ 7       │ 'Backspace' │ ''       │ 56        │ 35       │
│ 8       │ 'a'         │ 'a'      │ 96        │ 86.9     │
│ 9       │ 'c'         │ 'ac'     │ 112       │ 96.8     │
│ 10      │ 't'         │ 'act'    │ 120       │ 109.9    │
│ 11      │ 'i'         │ 'acti'   │ 120       │ 110.1    │
│ 12      │ 'v'         │ 'activ'  │ 144       │ 132.7    │
│ 13      │ 'e'         │ 'active' │ 136       │ 130.4    │
│ 14      │ 'Backspace' │ 'activ'  │ 120       │ 112.5    │
│ 15      │ 'Backspace' │ 'acti'   │ 104       │ 93.2     │
│ 16      │ 'Backspace' │ 'act'    │ 96        │ 93       │
│ 17      │ 'Backspace' │ 'ac'     │ 104       │ 95.2     │
│ 18      │ 'Backspace' │ 'a'      │ 120       │ 100.8    │
│ 19      │ 'Backspace' │ ''       │ 40        │ 33       │
└─────────┴─────────────┴──────────┴───────────┴──────────┘
Interaction latency (ms): { count: 20, mean: 98.4, p50: 96, p95: 136, max: 144 }
Computation per interaction (ms):
┌──────────────┬───────┬──────┬──────┬──────┬───────┐
│ (index)      │ count │ mean │ p50  │ p95  │ max   │
├──────────────┼───────┼──────┼──────┼──────┼───────┤
│ statusCounts │ 20    │ 67.8 │ 68.1 │ 99.4 │ 101.6 │
│ filter       │ 20    │ 16.8 │ 16   │ 27   │ 29    │
└──────────────┴───────┴──────┴──────┴──────┴───────┘
React commit duration per interaction (ms): { count: 20, mean: 88.1, p50: 86.9, p95: 130.4, max: 132.7 }
Component renders across 20 interactions: { UserToolbar: 20, UserTable: 20, Dashboard: 20 }
p95 target 200 ms: met

Conclusion
Mean latency 67.8 and p95 99.4 for statusCounts
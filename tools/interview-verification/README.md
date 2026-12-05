# Monte Carlo verification of the ten new interview problems

Each problem was drafted by one agent and checked by a different agent that saw only the problem statement and the claimed numbers (not the hints or derivations). The verifier wrote its own seeded simulation (`sims/<id>.js`, plain Node, mulberry32, seed 20261202) and each claim passes if |estimate − closed form| / |closed form| ≤ 0.5%. Trial counts were chosen so the relative standard error is about 0.125% or better, so the 0.5% test is about four standard errors wide. Every claim used at least 1,000,000 trials (accepted trials, for conditional claims). All 111 claims passed on the first round; nothing was discarded or fixed.

| Problem | Topic | Headline closed form | Claims | Fewest trials | Worst relative error | Worst z-score |
|---|---|---|---|---|---|---|
| ringswap | Markov chains | E(X_n) = 1 + 2·3^(−n/2)·cos(nπ/6); long run hypergeometric | 12 | 2,000,000 | 0.080% | 1.18 |
| cardswap | Expected value | E(F_n) = 1 + 4·2^(−n) | 12 | 3,000,000 | 0.052% | 1.65 |
| cubewalk | Markov chains | E[T] = 10 on the 3-cube, 64/3 on the 4-cube | 9 | 1,000,000 | 0.182% | 1.52 |
| afterswap | Conditional probability | P(R=2) = 9/16; P(incoming red given both red) = 43/106 | 11 | 5,815,645 | 0.080% | 2.30 |
| stopsum | Expected value | E[N] = (7/6)^6 | 11 | 4,000,000 | 0.035% | 2.15 |
| seatings | Combinatorics | p_5 = 293/945 | 11 | 4,000,000 | 0.152% | 2.20 |
| brokenstick | Geometric probability | P(obtuse given triangle) = 9 − 12 ln 2 | 11 | 3,000,000 | 0.071% | 1.23 |
| montefive | Conditional probability | random host, two goats: stay = switch = 1/3 | 12 | 1,999,650 | 0.164% | 1.64 |
| cycles | Combinatorics | P(all cycles ≤ 5), n=10 = 893/2520 | 12 | 4,000,000 | 0.090% | 1.18 |
| centrecover | Geometric probability | E[N given N≥1] = 80/13 for 6 points | 10 | 1,000,000 | 0.089% | 0.79 |

Rerun any of them with `node tools/interview-verification/sims/<id>.js` (a few seconds each, 25 s for cardswap and ringswap). The script prints one JSON object per run; `results/<id>.json` holds the output from the run recorded here.

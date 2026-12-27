# Changelog

## Unreleased

- 2026-12-27. The home page and the book page show the current front cover of Beyond the Incenter (A Modern Collection on Olympiad Geometry, 2026 edition) in place of the older front and back cover picture.
- 2026-12-24. The sample chapter of Beyond the Incenter (Cross Ratios) is now taken from the December 2026 black and white edition.
- 2026-12-24. The TMUA Notes, Olympiad Mocks I and II, Hu Collection Parts 1 and 2, Binomial Coefficients and the marked scripts use the same plain LaTeX layout. Olympiad Mock I solutions: two missing conjugate bars added in Problem 6, Claim 6, and the figure for Problem 2, Claim 4 corrected.
- 2026-12-24. The PDFs of all 58 Pathways units, ESAT Sets A to F, TMUA Sets B to D and the original geometry problems use a plain LaTeX layout in Latin Modern, like the KMO solutions. They no longer carry a watermark, so do not run tools/watermark-pdfs.py on them. Figures are black and white unless the colours tell objects apart.
- 2026-12-24. Olympiad library: a second group of original geometry problems (Elementary, Intermediate and Advanced, 15 problems) with solutions, difficulty ratings and 7-point marking schemes. The figures in the first group are larger.
- 2026-12-24. Pathways: BMO2 2020/21 Problem 2 is a new example in L4-X7 and BMO2 2022/23 Problem 2 is a new example in L4-CO1.
- 2026-12-23. Olympiad library: a new section of original geometry problems in three sets (Elementary, Intermediate and Advanced, 29 problems), each with a separate solutions booklet with figures, difficulty ratings and 7-point marking schemes, as watermarked PDFs under CC BY-NC-ND 4.0. Olympiad Mock I drops the New label.
- 2026-12-02. Mock interviews: ten new probability problems (ball-passing round a ring of bags, card swaps, a walk on a cube, Bayes after a hidden swap, a die that must keep climbing, couples at a round table, an obtuse broken stick, Monty Hall with a clueless host, cycles of a random permutation, and covering the centre of a circle), each with five parts, hints, mark scheme, two sample transcripts and deeper questions. Every numerical answer was checked by an independent Monte Carlo simulation (at least 1,000,000 trials, within 0.5%); scripts and results are in tools/interview-verification/.
- 2026-12-01. Home page: the Phantom Point picture now shows IMO 2024 Problem 4 proved in 20 steps, and "Try a problem" opens that problem.
- 2026-12-01. Offline page fix: the service worker retries a failed request once before showing the offline page, PDFs opened in a new tab use the file cache, and if the device is online the page says the request did not get through and retries by itself.
- 2026-11-29. Olympiad Mock II: six more original IMO-style problems over two days of 4.5 hours, with a full solutions booklet (tkz-euclide diagrams, difficulty ratings and marking schemes), as watermarked PDFs under CC BY-NC-ND 4.0. BMO1 2026 drops the New label.
- 2026-11-29. Olympiad Mock I: a new Problem 6 (knights on a torus, solved by discrete Fourier analysis), replacing the power-sums problem; solutions booklet updated.
- 2026-11-28. Olympiad Mock I: six original IMO-style problems over two days of 4.5 hours, with a full solutions booklet (tkz-euclide diagrams, comments and marking schemes), as watermarked PDFs under CC BY-NC-ND 4.0. RMO 2026 drops the New label.
- 2026-11-20. Olympiad library: full solutions to all six problems of BMO Round 1 2026, with diagrams, as a watermarked PDF under CC BY-NC-ND 4.0.
- 2026-11-18. TMUA Sets E to H are free for everyone: on the TMUA page, in Drill, Smart Practice, the question bank (now 280 questions from Sets B to H) and the technique index (Sets A to H). Sets I to L stay locked.
- 2026-11-14. Olympiad library: full solutions to the 2026 AMC 12B, with diagrams, as a watermarked PDF under CC BY-NC-ND 4.0.
- 2026-11-14. Classes: a teacher makes a class, students join with a six-character code, and the teacher sets Pathways units or level checks and sees each student's units, level-check scores, weakest strand and last active date (classes.html, classes.sql). Level-check scores now sync to accounts with a strand breakdown.
- 2026-11-14. Olympiad library: full solutions to six PUMaC Individual Finals geometry problems (Division A, 2013 to 2025), with construction diagrams, as a watermarked PDF under CC BY-NC-ND 4.0.
- 2026-10-28. ESAT mock Set C (Mathematics 1 and 2, both rated 8.1): between Sets A and B in difficulty, with many unfamiliar-format problems; free in ESAT Drill and as watermarked PDFs.
- 2026-10-28. ESAT mock Set D (Mathematics 1 rated 8.0, Mathematics 2 rated 8.1): between Sets A and B in difficulty, with several unfamiliar-format problems; free in ESAT Drill and as watermarked PDFs.
- 2026-10-27. ESAT mock Set B (Mathematics 1 rated 8.4, Mathematics 2 rated 8.3): much harder, wordier papers strictly within the ESAT specification, free in ESAT Drill and as watermarked PDFs.
- 2026-10-25. Every PDF on the site carries a faint trefoil-knot watermark and a small Kevinvariant label (tools/watermark-pdfs.py). Locked Sets E to L are rebuilt with the watermark in encrypted bundles, ready to re-upload.
- 2026-10-24. New ESAT section: an ESAT hub and ESAT Drill, with ESAT mock Set A (Mathematics 1 and Mathematics 2, 27 questions in 40 minutes each, free, with worked solutions and PDFs). The site now describes itself as Oxbridge admissions test (TMUA and ESAT) and olympiad preparation. New site icon: the trefoil knot.
- 2026-10-23. TMUA mock Set L (Papers 1 and 2), locked from the start: unlock each paper with a challenge code or 4,000 coins. Both papers rate 8.3, the hardest in the collection.
- 2026-10-23. The TMUA hub no longer lists the topics inside each mock paper, so a paper can be sat without knowing what is coming.
- 2026-10-22. Sets E, F, G, H and K are now locked: unlock each paper with a challenge code or with coins in the Shop. Sets A to D stay free.
- 2026-10-22. TMUA mock Set K (Papers 1 and 2), free: in the question bank, timed drill, technique index and as PDFs with worked solutions.
- 2026-10-22. Problem editor (marker-admin.html, admin only): write Proof marker problems with a live LaTeX preview and publish them straight to the site, hide built-in problems, and draft mark schemes and examples with the free model.
- 2026-10-22. Proof marker: a problem library with problem-specific mark schemes and examiner-marked examples, two-pass marking (an independent check, then a re-mark if it finds something serious), a checkpoint-by-checkpoint report, a free marker with no key needed, history with an improvement reward, and a tool for measuring agreement with the examiner.
- 2026-10-22. Trap Map: when a wrong option in Drill, the question bank or Review comes from a common mistake, the site names that mistake, and Progress shows a Trap Profile with a short drill for each trap.
- 2026-10-22. Corrected the answer key for Set G Paper 2, question 8.
- 2026-10-22. Long formulas no longer make question pages scroll sideways on phones.
- 2026-10-22. Confidence calibration: say Guess, Unsure or Sure before an answer is checked in Drill or the question bank; Progress compares your confidence with your results, and a well-calibrated week earns a small bonus.

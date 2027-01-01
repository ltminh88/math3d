# Sáu test cũ: nội dung sửa từng dòng

Đi cùng [plan.md](plan.md). Chưa áp dụng; chờ duyệt. Dòng bắt đầu bằng `-` là dòng cũ, `+` là dòng mới.

```diff
diff --git a/src/levels/market/market-round-controller.test.ts b/src/levels/market/market-round-controller.test.ts
index 6621d53d..fa31b264 100644
--- a/src/levels/market/market-round-controller.test.ts
+++ b/src/levels/market/market-round-controller.test.ts
@@ -106,8 +106,8 @@ describe('market round controller — wrong-answer explanations (R42)', () => {
     expect(panel.feedback[1]).not.toBe(cs('wrong'));
   });
 
-  it('keeps the generic sentence for money-recognize', () => {
-    const { controller, panel, plan } = runMarket('money-recognize');
+  it('keeps the generic sentence for time-set-clock', () => {
+    const { controller, panel, plan } = runMarket('time-set-clock');
     answerWrong(controller, plan);
     expect(panel.feedback).toEqual([cs('wrong')]);
   });
diff --git a/src/levels/shared/wrong-answer-feedback.test.ts b/src/levels/shared/wrong-answer-feedback.test.ts
index a713368c..d20bf17b 100644
--- a/src/levels/shared/wrong-answer-feedback.test.ts
+++ b/src/levels/shared/wrong-answer-feedback.test.ts
@@ -265,8 +265,8 @@ describe('wrongAnswerFeedback — levels', () => {
     expect(hasNoSpecificFeedback('meas-area-rect', round.item, 1)).toBe(true);
   });
 
-  it('market money-recognize keeps the generic sentence', () => {
+  it('market money-recognize says how the note was misread', () => {
     const item = itemForSkill('money-recognize', mulberry32(7), 1);
-    expect(hasNoSpecificFeedback('money-recognize', item, 1)).toBe(true);
+    expect(hasNoSpecificFeedback('money-recognize', item, 1)).toBe(false);
   });
 });
diff --git a/src/levels/valley/valley-round-controller.test.ts b/src/levels/valley/valley-round-controller.test.ts
index 2ad3053a..027b84d1 100644
--- a/src/levels/valley/valley-round-controller.test.ts
+++ b/src/levels/valley/valley-round-controller.test.ts
@@ -146,8 +146,8 @@ describe('valley round controller — wrong-answer explanations (R42)', () => {
     expect(panel.feedback).toEqual([vs('notThere')]);
   });
 
-  it('keeps the generic sentence for geo-shape-classify', () => {
-    const { controller, panel, round, flow } = runValley('geo-shape-classify');
+  it('keeps the generic sentence for geo-midpoint', () => {
+    const { controller, panel, round, flow } = runValley('geo-midpoint');
     reachSteps(controller, flow, round);
     answerWrong(controller, round);
     const last = panel.feedback[panel.feedback.length - 1];
diff --git a/src/measurement/area-cm2-forms.test.ts b/src/measurement/area-cm2-forms.test.ts
index 058c56ff..b721b438 100644
--- a/src/measurement/area-cm2-forms.test.ts
+++ b/src/measurement/area-cm2-forms.test.ts
@@ -68,7 +68,13 @@ describe('Math Phase 11 cm² forms of meas-area-count (M5)', () => {
     expect([...seen].sort()).toEqual(Object.keys(CM2_ORACLES).sort());
   });
 
-  it('a wrong unit is explained; any other wrong pick keeps the generic sentence', () => {
+  it('a wrong unit or a slip in the number is explained; a near miss keeps the generic sentence', () => {
+    const KEY_OF: Readonly<Record<string, string>> = {
+      'wrong-unit': 'areaWrongUnit',
+      'swapped-digits': 'slipDigitsSwapped',
+      'wrong-step': 'slipAreasTakenAway',
+      'add-instead-of-times': 'slipCardsPlusArea',
+    };
     const tagged = new Set<string>();
     for (let seed = 0; seed < 400; seed++) {
       const item = draw(seed, 2);
@@ -85,8 +91,8 @@ describe('Math Phase 11 cm² forms of meas-area-count (M5)', () => {
           missNumber: 1,
         });
         tagged.add(String(o.misconception));
-        expect(out, `${item.story.key} ${o.misconception}`).toEqual(
-          o.misconception === 'wrong-unit' ? { key: 'areaWrongUnit' } : null,
+        expect(out?.key ?? null, `${item.story.key} ${o.misconception}`).toBe(
+          KEY_OF[String(o.misconception)] ?? null,
         );
       }
     }
diff --git a/src/practice/wrong-answer-table-facts.test.ts b/src/practice/wrong-answer-table-facts.test.ts
index da682cdf..d204f37f 100644
--- a/src/practice/wrong-answer-table-facts.test.ts
+++ b/src/practice/wrong-answer-table-facts.test.ts
@@ -78,7 +78,7 @@ describe('table-fact explainers', () => {
         if (o.misconception === 'compare-factors') {
           expect(got?.key).toBe('tableCompareFactors');
           hits++;
-        } else expect(got).toBeNull();
+        } else expect(['bugCompareEstimate', 'slipEachTeam']).toContain(got?.key);
       }
     }
     expect(hits).toBeGreaterThan(30);
diff --git a/src/practice/wrong-answer-times-signs.test.ts b/src/practice/wrong-answer-times-signs.test.ts
index e9269ae8..7e6cec64 100644
--- a/src/practice/wrong-answer-times-signs.test.ts
+++ b/src/practice/wrong-answer-times-signs.test.ts
@@ -52,7 +52,8 @@ describe('Phase 9 explainers', () => {
         for (const o of step.options.filter((x) => !x.correct)) {
           const got = explain(item, i, o.id);
           const want = KEY_OF[o.misconception as string];
-          expect(got?.key ?? null, `${item.story.params?.a} ${o.misconception}`).toBe(want ?? null);
+          const said = want ? [want] : [null, 'slipShouldShrink', 'slipShouldGrow'];
+          expect(said, `${item.story.params?.a} ${o.misconception}`).toContain(got?.key ?? null);
           if (want) {
             seen.add(want);
             expect(got?.params?.n).toBe(item.story.params?.n);
```

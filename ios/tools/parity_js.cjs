global.window={}; require(process.env.HOME+'/development/jamkkan/v1/engine.js'); const E=window.JKEngine;
for (const s of E.SAMPLES){const a=E.analyze(s.text); console.log(s.id,a.level,a.score,a.reasons.length)}
console.log(E.defang(E.SAMPLES[0].text))

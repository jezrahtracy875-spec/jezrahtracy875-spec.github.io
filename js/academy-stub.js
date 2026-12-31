/* Academy curriculum data moved 2026-12-23: the main Academy menu is the\n   Tree of Knowledge, Level 1 (10 disciplines x 3 courses x 10 modules),\n   with Reiki and spiritual science woven through every discipline and no\n   petal of their own. The data lives in ./academy-data.ts and the menu in\n   ./academy-engine.ts, both installed by the host page; the old 5-level x\n   14-course WW_DATA table is retired. Kept as an empty array so nothing\n   that still reads it breaks. */
window.WW_DATA=[];
/* Academy mandala moved 2026-12-23: the Tree of Knowledge menu (Level 1:
   10 disciplines x 3 courses x 10 modules; Reiki and spiritual science at
   the heart of every discipline, no petal of their own; the 100 written
   Foundations lessons kept as the orientation course) is installed by the
   host page from ./academy-engine.ts, with its data in ./academy-data.ts.
   This stub only keeps a safe WWMandala in place until that install runs
   (same tick, right after these segments), so the app's back/top-bar glue
   never reads an undefined menu. Saved progress is untouched: it stays in
   the "m" state section, and the engine migrates an old place/progress. */
window.WWMandala={state:function(){return{v:3,subj:null,yr:null,co:null,mod:null,sel:null,bloomed:true,done:{},lv:0,c:null,m:null,preview:0}},setState:function(){},isBusy:function(){return false},path:function(){return[null,null,null,null]},restorePath:function(){},crumb:function(){return''}};
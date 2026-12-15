const { pres } = require('./lib');
require('./p1'); require('./p2'); require('./p3'); require('./p4'); require('./p5'); require('./p6');
pres.writeFile({ fileName: './演算法圖解_v2.0.pptx' }).then(f => console.log('wrote', f));

'use strict';
// The baking skills. "needs" lists the skills to learn first, by id.
// A recipe joins the tree by listing skill ids in its "skills" in recipes.js.
const LEVELS = ['Start here', 'Building blocks', 'Techniques', 'Showpieces'];
const SKILLS = [
  { id: 'measure', level: 0, name: 'Measuring', needs: [], how: 'Weigh ingredients in grams and level off spoons. Mix flour in only until it disappears, so bakes stay tender.', check: 'Two batches of the same recipe come out alike.' },
  { id: 'cream', level: 0, name: 'Creaming butter', needs: [], how: 'Beat soft butter with sugar for 3 to 5 minutes. This traps the air that helps cakes and cookies rise.', check: 'The mixture is pale, fluffy and holds a trail.' },
  { id: 'whisk', level: 0, name: 'Whisking eggs', needs: [], how: 'Use a clean, dry bowl with no trace of yolk in the whites. Start slowly, then speed up.', check: 'You can tell soft peaks, which flop over, from firm peaks, which stand up.' },
  { id: 'rub', level: 1, name: 'Rubbing in', needs: ['measure'], how: 'Rub cold butter into flour with your fingertips. Lift it as you go to keep it cool.', check: 'It looks like breadcrumbs, with no greasy lumps.' },
  { id: 'roll', level: 1, name: 'Rolling and cutting', needs: ['measure', 'cream'], how: 'Chill the dough first. Roll from the middle outwards, turning it often, and dip cutters in flour.', check: 'The dough is even all over and shapes keep clean edges in the oven.' },
  { id: 'buttercream', level: 1, name: 'Buttercream icing', needs: ['cream'], how: 'Beat very soft butter alone first, then add icing sugar in batches. Loosen it with a little milk.', check: 'It is smooth, light and spreads without tearing a cake.' },
  { id: 'fold', level: 1, name: 'Folding', needs: ['whisk'], how: 'Cut down through the middle with a spatula, sweep under and turn the bowl. Stop once there are no streaks.', check: 'The batter is even and still full of air.' },
  { id: 'shortcrust', level: 2, name: 'Shortcrust pastry', needs: ['rub', 'roll'], how: 'Add only enough liquid to bring the dough together. Rest it in the fridge before and after rolling.', check: 'The baked case is crisp and has not shrunk.' },
  { id: 'royal', level: 2, name: 'Royal icing', needs: ['buttercream'], how: 'Whisk icing sugar into pasteurised egg white. Keep it thick for outlines and thin it with drops of water for filling.', check: 'Filling icing settles flat in about 10 to 15 seconds.' },
  { id: 'piping', level: 2, name: 'Piping', needs: ['buttercream'], how: 'Half fill the bag and twist the top. Squeeze from the top with one hand and guide with the other.', check: 'You can pipe a row of swirls or dots of the same size.' },
  { id: 'layer', level: 2, name: 'Layer cakes', needs: ['buttercream', 'fold'], how: 'Cool the cakes completely and level the tops. Spread the filling almost to the edge before stacking.', check: 'The cake stands straight and slices cleanly.' },
  { id: 'meringue', level: 2, name: 'Meringue', needs: ['fold'], how: 'Add sugar to whisked whites a spoonful at a time, so it dissolves.', check: 'It is glossy, stands in stiff peaks and does not feel gritty.' },
  { id: 'custard', level: 3, name: 'Custard tarts', needs: ['shortcrust'], how: 'Strain the custard for a smooth finish. Bake until it just wobbles, because it sets more as it cools.', check: 'The custard is silky, with a crisp base.' },
  { id: 'decorate', level: 3, name: 'Decorated cookies', needs: ['roll', 'royal', 'piping'], how: 'Outline each cookie, fill it with thinner icing, and let each layer dry before adding detail.', check: 'The icing is smooth and colours stay inside the lines.' },
  { id: 'macaron', level: 3, name: 'Macarons', needs: ['piping', 'meringue'], how: 'Fold until the batter falls in a slow ribbon. Rest the piped shells until they no longer feel sticky.', check: 'The shells have smooth tops and small ruffled feet.' },
];
const skillById = (id) => SKILLS.find((s) => s.id === id);

// Ticked skills are kept in this browser only.
const KEY = 'cookbook-skills';
let learned = new Set();
try { learned = new Set(JSON.parse(localStorage.getItem(KEY) || '[]').filter(skillById)); } catch { /* start fresh */ }
const saveSkills = () => { try { localStorage.setItem(KEY, JSON.stringify([...learned])); } catch { /* private browsing */ } };
const ready = (s) => s.needs.every((n) => learned.has(n));
const stateOf = (s) => learned.has(s.id) ? 'learned' : ready(s) ? 'next' : 'locked';
const STATE_TEXT = { learned: 'Learned', next: 'Ready to learn', locked: 'Locked' };

function forget(id) {
  learned.delete(id);
  SKILLS.filter((s) => s.needs.includes(id) && learned.has(s.id)).forEach((s) => forget(s.id));
}

let picked = 'cream', dessertType = 'All', treeWatcher;

function baking(skillId) {
  document.title = 'Baking | My cookbook';
  if (skillId) picked = skillId;
  const sweets = RECIPES.filter((r) => r.dessert);
  const types = [...new Set(sweets.map((r) => r.dessert))].sort((a, b) => (a === 'No-bake desserts') - (b === 'No-bake desserts'));
  const tree = h('div', { class: 'tree' }), panel = h('div', { class: 'panel', id: 'skill-panel' });
  const progress = h('p', { class: 'progress', role: 'status' }), shelves = h('div', {});
  const lines = svg('svg', { class: 'lines', 'aria-hidden': 'true' });

  const drawLines = () => {
    const box = tree.getBoundingClientRect();
    lines.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    const at = (id) => tree.querySelector(`[data-skill="${id}"]`).getBoundingClientRect();
    const paths = SKILLS.flatMap((s) => s.needs.map((n) => {
      const a = at(n), b = at(s.id), x1 = a.right - box.left, y1 = a.top + a.height / 2 - box.top, x2 = b.left - box.left, y2 = b.top + b.height / 2 - box.top, m = Math.min(50, (x2 - x1) / 2);
      const hot = s.id === picked || n === picked;
      return { hot, el: svg('path', { d: `M${x1} ${y1} C${x1 + m} ${y1} ${x2 - m} ${y2} ${x2} ${y2}`, class: hot ? 'hot' : '' }) };
    }));
    lines.replaceChildren(...paths.sort((a, b) => a.hot - b.hot).map((p) => p.el));
  };

  const draw = (focus) => {
    progress.textContent = `${learned.size} of ${SKILLS.length} skills learned`;
    tree.replaceChildren(lines, ...LEVELS.map((name, i) => h('section', { class: 'level' }, h('h3', {}, name), h('div', { class: 'nodes' }, SKILLS.filter((s) => s.level === i).map((s) =>
      h('button', { type: 'button', class: 'node ' + stateOf(s), 'data-skill': s.id, 'aria-pressed': String(s.id === picked), onclick: () => { picked = s.id; draw(s.id); if (matchMedia('(max-width: 900px)').matches) panel.scrollIntoView({ block: 'nearest' }); } },
        h('strong', {}, s.name), h('span', {}, STATE_TEXT[stateOf(s)]), s.needs.length ? h('span', { class: 'needs' }, 'After ' + s.needs.map((n) => skillById(n).name.toLowerCase()).join(', ')) : null))))));
    const s = skillById(picked), missing = s.needs.filter((n) => !learned.has(n)).map((n) => skillById(n).name.toLowerCase());
    const uses = RECIPES.filter((r) => (r.skills || []).includes(s.id));
    panel.replaceChildren(
      h('div', {}, h('h3', {}, s.name), h('p', {}, s.how), h('p', {}, h('strong', {}, 'You have it when: '), s.check),
        missing.length && !learned.has(s.id) ? h('p', { class: 'wait' }, 'Learn first: ' + missing.join(', '))
          : h('button', { type: 'button', id: 'learn', onclick: () => { if (learned.has(s.id)) forget(s.id); else learned.add(s.id); saveSkills(); draw('learn'); } }, learned.has(s.id) ? 'Mark as not learned' : 'I can do this')),
      h('div', {}, h('h4', {}, 'Practise with'), h('ul', { class: 'uses' }, uses.map((r) => h('li', {}, h('a', { href: '#' + r.id }, r.name))))));
    shelves.replaceChildren(
      h('div', { class: 'row', role: 'group', 'aria-label': 'Dessert type' }, h('span', {}, 'Type'), h('div', { class: 'chips' }, ['All', ...types].map((t) => h('button', { type: 'button', 'data-type': t, 'aria-pressed': String(t === dessertType), onclick: () => { dessertType = t; draw(); shelves.querySelector(`[data-type="${t}"]`).focus(); } }, t)))),
      ...types.filter((t) => dessertType === 'All' || t === dessertType).map((t) => h('section', { class: 'group' }, h('h3', { class: 'big' }, t), h('ul', { class: 'grid' }, sweets.filter((r) => r.dessert === t).map((r) => {
        const li = card(r);
        if (r.skills) {
          const left = r.skills.filter((x) => !learned.has(x)).length;
          li.querySelector('.info').append(h('p', {}, left ? `${left} ${left === 1 ? 'skill' : 'skills'} to learn` : 'You have all the skills'));
        }
        return li;
      })))));
    drawLines();
    if (focus) (focus === 'learn' ? panel.querySelector('#learn') : tree.querySelector(`[data-skill="${focus}"]`))?.focus({ preventScroll: true });
  };

  app.replaceChildren(
    h('section', { class: 'bakehero' }, h('div', { class: 'wrap' }, h('h1', { tabindex: '-1' }, 'Baking'), h('p', {}, 'Tick off skills as you learn them, then bake something that uses them.'))),
    h('div', { class: 'wrap' },
      h('section', { class: 'skills' }, h('div', { class: 'status' }, h('h2', {}, 'Skill tree'), progress), tree, panel, h('p', { class: 'small' }, 'Your ticks are saved in this browser only. Other visitors have their own.')),
      h('section', { class: 'shelves' }, h('h2', {}, 'Bakes and desserts'), shelves)));
  draw();
  treeWatcher?.disconnect();
  treeWatcher = new ResizeObserver(drawLines);
  treeWatcher.observe(tree);
  document.fonts?.ready.then(drawLines);
}

// The course. Every word in ../words.js belongs to exactly one topic (checked by test/plan.mjs).
// Words are taught in this order, a few at a time, as soon as a recording has been approved.
export const TOPICS = [
  { id: 'meet', name: 'Meeting people', art: ['mirror', '#b5152f', '#1d0f1c', '#ffb81f'], words: ['hello', 'reply-hello', 'how-are-you', 'im-fine', 'goodbye', 'whats-your-name', 'my-name-is', 'how-are-you-elder', 'welcome'] },
  { id: 'manners', name: 'Good manners', art: ['cashew', '#f58220', '#1d0f1c', '#ffffff'], words: ['yes', 'no', 'please', 'thank-you', 'sorry', 'come-here', 'sit-down', 'well-done'] },
  { id: 'family', name: 'Family', art: ['star', '#1f3a93', '#ffb81f', '#ffffff'], words: ['mother', 'father', 'brother', 'sister', 'who', 'son', 'daughter', 'child', 'husband', 'wife', 'grandmother-m', 'grandfather-m', 'grandmother-f', 'grandfather-f', 'friend'] },
  { id: 'home', name: 'At home', art: ['steps', '#c2185b', '#ffffff', '#1d0f1c'], words: ['house', 'door', 'window', 'where', 'chair', 'bed', 'clothes', 'shoes', 'hat'] },
  { id: 'kitchen', name: 'In the kitchen', art: ['cashew', '#ffb81f', '#b5152f', '#1d0f1c'], words: ['water', 'i-want-water', 'tea', 'milk', 'sugar', 'im-hungry', 'have-you-eaten', 'bread', 'rice', 'meat', 'vegetables', 'food-is-ready', 'pan', 'plate', 'spoon', 'cup', 'knife', 'salt', 'banana', 'orange-fruit'] },
  { id: 'help', name: 'Getting by', art: ['wave', '#5b2a86', '#ffffff', '#ffb81f'], words: ['i-dont-understand', 'say-again', 'speak-slowly', 'i-dont-know', 'what', 'whats-this', 'why'] },
  { id: 'numbers', name: 'Numbers and money', art: ['dots', '#1d0f1c', '#ffb81f', '#b5152f'], words: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9', 'n10', 'how-much', 'money', 'n20', 'n100'] },
  { id: 'time', name: 'Time of day', art: ['star', '#0f6f8c', '#ffffff', '#1d0f1c'], words: ['today', 'tomorrow', 'yesterday', 'when', 'now', 'later', 'morning', 'night', 'im-tired', 'good-night'] },
  { id: 'out', name: 'Out and about', art: ['wave', '#e0402a', '#1d0f1c', '#ffffff'], words: ['lets-go', 'where-are-you-going', 'wait', 'hurry-up', 'be-careful', 'car'] },
  { id: 'like', name: 'Describing things', art: ['mirror', '#2446b8', '#1d0f1c', '#ffffff'], words: ['big', 'small', 'hot', 'cold', 'its-good', 'clean', 'dirty', 'new', 'old', 'beautiful'] },
]
// Said to you, and what you say back.
export const CHATS = [['hello', 'reply-hello'], ['how-are-you', 'im-fine'], ['whats-your-name', 'my-name-is']]
// From Nabeel's first LearnCutchi app. Each is replaced as soon as a family recording is approved.
export const STARTERS = { door: 'darvaajo', window: 'bari', milk: 'dood', spoon: 'chumcho', hat: 'topi', pan: 'sufforio', clean: 'saaf', old: 'buddo' }

/* Kanga patterns, one repeating tile each. */
export function cloth([kind, bg, a, b]) {
  const petal = (x, y, r, c, s = 1) => `<path d="M0-${13 * s}C${8 * s}-${6 * s} ${8 * s} ${5 * s} 0 ${11 * s}C-${8 * s} ${5 * s}-${8 * s}-${6 * s} 0-${13 * s}z" transform="translate(${x} ${y}) rotate(${r})" fill="${c}"/>`
  const T = {
    mirror: `<path d="M0 0h15L0 15zM60 0v15L45 0zM0 60V45l15 15zM60 60H45l15-15z" fill="${a}"/>${[0, 90, 180, 270].map(r => `<ellipse cx="30" cy="11" rx="4.5" ry="7" fill="${b}" transform="rotate(${r} 30 30)"/>`).join('')}<circle cx="30" cy="30" r="11" fill="${a}"/><circle cx="30" cy="30" r="7.5" fill="${b === '#ffffff' ? b : '#fff'}"/>`,
    cashew: `<path d="M17 8c14-4 25 9 21 23-3 12-16 18-23 11-5-6 0-12 6-11 6 0 9-5 7-10-2-6-9-5-13-6-4-2-3-6 2-7z" fill="${a}"/><circle cx="31" cy="24" r="3" fill="${b}"/><circle cx="50" cy="50" r="5" fill="${b}"/><circle cx="50" cy="50" r="2" fill="${a}"/><circle cx="50" cy="10" r="3" fill="${a}"/><circle cx="8" cy="54" r="3" fill="${a}"/>`,
    star: `${[0, 45, 90, 135, 180, 225, 270, 315].map(r => { const t = r * Math.PI / 180; return petal(30 + 12 * Math.sin(t), 30 - 12 * Math.cos(t), r, r % 90 ? b : a, .72) }).join('')}<circle cx="30" cy="30" r="4" fill="${b}"/><path d="M0-7L7 0 0 7-7 0z" fill="${a}"/><path d="M60-7L67 0 60 7 53 0z" fill="${a}"/><path d="M0 53l7 7-7 7-7-7zM60 53l7 7-7 7-7-7z" fill="${a}"/>`,
    steps: `<path d="M30 2l28 28-28 28L2 30z" fill="${a}"/><path d="M30 14l16 16-16 16-16-16z" fill="${b}"/><path d="M30 23l7 7-7 7-7-7z" fill="${bg}"/><path d="M0-6L6 0 0 6zM60-6v12l-6-6zM0 54l6 6-6 6zM60 54v12l-6-6z" fill="${b}"/>`,
    wave: `<path d="M0 14q15-16 30 0t30 0M0 44q15-16 30 0t30 0" fill="none" stroke="${a}" stroke-width="7"/><circle cx="15" cy="27" r="4.5" fill="${b}"/><circle cx="45" cy="33" r="4.5" fill="${b}"/><circle cx="15" cy="57" r="4.5" fill="${b}"/><circle cx="45" cy="3" r="4.5" fill="${b}"/>`,
    dots: `<circle cx="30" cy="30" r="15" fill="${b}"/><circle cx="30" cy="30" r="8" fill="${a}"/>${[[0, 0], [60, 0], [0, 60], [60, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${a}"/>`).join('')}${[[30, 4], [30, 56], [4, 30], [56, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${a}"/>`).join('')}`,
  }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><rect width="60" height="60" fill="${bg}"/>${T[kind]}</svg>`)}")`
}

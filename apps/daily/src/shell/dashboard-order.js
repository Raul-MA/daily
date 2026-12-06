function populated(card) {
    const selector = card.dataset.widget === 'activities' ? '.activity-link' : '.task-table a';
    return Boolean(card.querySelector(selector));
}

export function prioritizeDashboard(grid, cards) {
    const priority = ['activities', 'plants'].map(id => cards.find(card => card.dataset.widget === id)).filter(card => card && populated(card));
    if (!priority.length) {
        const quick = cards.find(card => card.dataset.widget === 'quick');
        if (quick) priority.push(quick);
    }
    grid.dataset.dashboardState = priority.some(card => card.dataset.widget !== 'quick') ? 'busy' : 'quiet';
    for (const card of cards) {
        card.dataset.priority = priority.includes(card) ? 'primary' : 'secondary';
        if (card.dataset.widget === 'activities' && !populated(card)) card.dataset.empty = 'true';
    }
    grid.append(...priority, ...cards.filter(card => !priority.includes(card)));
}

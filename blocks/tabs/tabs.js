// eslint-disable-next-line import/no-unresolved
import { toClassName } from '../../scripts/aem.js';
// eslint-disable-next-line import/no-unresolved
import { fetchPlaceholders } from '../../scripts/aem.js';

/**
 * Tabs block. Each authored row is one tab:
 *   cell 1 = tab label, cell 2 = tab panel content.
 * Builds an accessible tab switcher (role=tab/tablist/tabpanel, aria-selected/
 * aria-hidden) — clicking a tab reveals its panel and hides the others.
 * @param {Element} block The tabs block element
 */
export default async function decorate(block) {
  const placeholders = await fetchPlaceholders();
  const tablistTitle = placeholders.tabsListTitle || '';
  const tabTitle = placeholders.tabsTabTitle || '';

  // build tablist
  const tablist = document.createElement('div');
  tablist.className = 'tabs-list';
  if (tablistTitle) tablist.title = tablistTitle;
  tablist.setAttribute('role', 'tablist');

  const rows = [...block.children];
  rows.forEach((row, i) => {
    const cells = [...row.children];
    const labelCell = cells[0];
    const panelCell = cells[1] || cells[0];
    const id = toClassName(labelCell.textContent) || `tab-${i}`;

    // decorate tabpanel (the row's content cell)
    const tabpanel = panelCell;
    tabpanel.className = 'tabs-panel';
    tabpanel.id = `tabpanel-${id}`;
    tabpanel.setAttribute('aria-hidden', i !== 0);
    tabpanel.setAttribute('aria-labelledby', `tab-${id}`);
    tabpanel.setAttribute('role', 'tabpanel');
    // reparent the panel to the block root so panels are siblings of the tablist
    block.append(tabpanel);

    // build tab button from the label cell
    const button = document.createElement('button');
    button.className = 'tabs-tab';
    if (tabTitle) button.title = tabTitle;
    button.id = `tab-${id}`;
    button.innerHTML = labelCell.innerHTML;
    button.setAttribute('aria-controls', `tabpanel-${id}`);
    button.setAttribute('aria-selected', i === 0);
    button.setAttribute('role', 'tab');
    button.setAttribute('type', 'button');
    button.addEventListener('click', () => {
      block.querySelectorAll('[role=tabpanel]').forEach((panel) => {
        panel.setAttribute('aria-hidden', true);
      });
      tablist.querySelectorAll('button').forEach((btn) => {
        btn.setAttribute('aria-selected', false);
      });
      tabpanel.setAttribute('aria-hidden', false);
      button.setAttribute('aria-selected', true);
    });
    tablist.append(button);

    // remove the original row wrapper (panel already reparented above)
    if (labelCell !== panelCell) labelCell.remove();
    if (row.isConnected && !row.contains(tabpanel)) row.remove();
  });

  // drop any now-empty original row wrappers
  block.querySelectorAll(':scope > div:not(.tabs-panel)').forEach((el) => {
    if (!el.classList.contains('tabs-list')) el.remove();
  });

  block.prepend(tablist);
}

// Component styles aggregator. Single responsibility: compose style modules.
// Theme via CSS variables set by the host page on the element
// (--rm-accent, --rm-bg, --rm-surface, --rm-text, --rm-muted, --rm-border,
// --rm-radius).

import { BASE_CSS } from './styles/base.js';
import { CARDS_CSS } from './styles/cards.js';
import { FORMS_CSS } from './styles/forms.js';

export const CSS = BASE_CSS + CARDS_CSS + FORMS_CSS;

/*
 * relay-market Web Component plugin — entry point (registration only).
 * Modules (single responsibility each):
 *   src/relay-market-element.js  element shell, tabs, event binding
 *   src/views.js                 listing / orders / account views
 *   src/sell-form.js             seller listing form (form/paste/file import)
 *   src/normalize.js             node config format check + re-format
 *   src/mock-adapter.js          in-browser demo data layer
 *   src/api-adapter.js           relay-market-api HTTPS data layer
 *   src/styles.js                component CSS (host theme variables)
 * Usage:
 *   <script type="module" src="relay-market.js"></script>
 *   <relay-market mode="mock"></relay-market>
 *   <relay-market mode="api" api-base="https://api.example.com"></relay-market>
 * Host integration (set as JS properties):
 *   el.tokenProvider = async () => 'host-member-token';
 *   el.wallet = { charge: async (amount, orderId) => true,
 *                 refund: async (amount, orderId) => true };
 *   el.addEventListener('relay-market:order', e => console.log(e.detail));
 *   el.addEventListener('relay-market:listing', e => console.log(e.detail));
 * Theme via CSS variables on the element:
 *   --rm-accent, --rm-bg, --rm-surface, --rm-text, --rm-muted, --rm-border, --rm-radius
 */
import { RelayMarket } from './src/relay-market-element.js';

if (!customElements.get('relay-market')) {
  customElements.define('relay-market', RelayMarket);
}

export { RelayMarket };

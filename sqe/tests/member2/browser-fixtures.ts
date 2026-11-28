import { test as shared } from '../../shared/fixtures';

const optionsBudget = Number(process.env.M2_FORM_OPTIONS_TIMEOUT_MS ?? 0);
if (optionsBudget !== 0 && optionsBudget !== 90000) {
  throw new Error('Use the default metadata deadline or the recorded M2 90000 ms setting');
}

export const formReadyTimeout = optionsBudget ? 120000 : 15000;

export const test = shared.extend({
  page: async ({ page }, use, info) => {
    if (optionsBudget) {
      // Preserve the real request, authentication, response, and application handling.
      // Only allow the pinned app's real, slow form metadata reads extra time in M2.
      await page.addInitScript((budget: number) => {
        const prototype = XMLHttpRequest.prototype;
        const open = prototype.open;
        const timeout = Object.getOwnPropertyDescriptor(prototype, 'timeout')!;
        const metadata = new WeakSet<XMLHttpRequest>();
        prototype.open = function (this: XMLHttpRequest, ...args: Parameters<XMLHttpRequest['open']>) {
          const [method, url] = args;
          const endpoint = new URL(String(url), location.href);
          if (method.toUpperCase() === 'OPTIONS'
              && endpoint.origin === 'http://localhost:8000'
              && /^\/api\/order\/so(?:-allocation|\/shipment)\//.test(endpoint.pathname)) {
            metadata.add(this);
          } else {
            metadata.delete(this);
          }
          Reflect.apply(open, this, args);
        };
        Object.defineProperty(prototype, 'timeout', {
          ...timeout,
          set(this: XMLHttpRequest, milliseconds: number) {
            timeout.set!.call(this, metadata.has(this) && milliseconds === 5000 ? budget : milliseconds);
          },
        });
      }, optionsBudget);
      await info.attach('metadata-client-deadline', {
        body: JSON.stringify({ optionsTimeoutMs: optionsBudget, editWritesUseApplicationDefault: true }),
        contentType: 'application/json',
      });
    }
    await use(page);
  },
});

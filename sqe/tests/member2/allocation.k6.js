import exec from 'k6/execution';
import { sleep } from 'k6';
import encoding from 'k6/encoding';
import http from 'k6/http';
import { Counter, Rate } from 'k6/metrics';

const fixtures = JSON.parse(open(__ENV.M2_FIXTURES));
const failures = new Rate('unexpected_failures');
const attempts = new Counter('allocation_attempts');

export const options = {
  scenarios: {
    allocation: {
      executor: 'constant-vus',
      vus: Number(__ENV.M2_VUS),
      duration: __ENV.M2_WARMUP === '1' ? '5s' : '75s',
      gracefulStop: '35s',
    },
  },
  thresholds: __ENV.M2_WARMUP === '1' ? {} : {
    http_req_duration: ['p(95)<500'],
    unexpected_failures: ['rate<0.01'],
  },
  systemTags: ['scenario', 'status', 'method', 'error_code', 'expected_response'],
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)'],
};

http.setResponseCallback(http.expectedStatuses(201));

export default function () {
  const index = exec.scenario.iterationInTest;
  const fixture = fixtures[index];
  if (!fixture) {
    exec.test.abort('Fixture supply exhausted. Workload invalid.');
  }
  const { order, line, stock, shipment } = fixture;
  const body = { shipment, items: [{ line_item: line, stock_item: stock, quantity: '4' }] };
  const response = http.post(
    `http://127.0.0.1:8000/api/order/so/${order}/allocate/`,
    JSON.stringify(body),
    {
      headers: {
        Authorization: 'Basic ' + encoding.b64encode(__ENV.M2_OPERATOR),
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      redirects: 0,
      timeout: '30s',
    },
  );
  let outcome = 'unexpected_status';
  if (!response.status) {
    outcome = 'transport_error';
  } else if (response.status === 201) {
    try {
      const result = response.json();
      const item = result.items[0];
      outcome = result.shipment === shipment && result.items.length === 1 &&
        item.line_item === line && item.stock_item === stock && Number(item.quantity) === 4
        ? 'accepted' : 'invalid_echo';
    } catch (_) {
      outcome = 'invalid_echo';
    }
  }
  attempts.add(1, { fixture: String(index), outcome, status: String(response.status) });
  failures.add(outcome !== 'accepted');
  sleep(2);
}

export function handleSummary(data) {
  return { [__ENV.M2_SUMMARY]: JSON.stringify(data, null, 2) + '\n' };
}

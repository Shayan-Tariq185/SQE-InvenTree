# Warm-up attempt 1

The five requests connected and sent their bodies. Each timed out at
roughly four seconds waiting for a response. The raw k6 output classified all
five as transport errors. The local server later logged HTTP 201 for order 283
at 14:46:17 UTC and order 280 at 14:46:19 UTC, after k6 exited at 14:46:13 UTC.
The first warm-up snapshot could therefore race with a write that outlived its
client. The fixture cleanup reported 40 cleanups and zero remaining. This was
a failed warm-up. No 60-second run started under this label.

The retry uses a 30-second client timeout and a 35-second graceful stop for the
warm-up and all four measured scenarios. The preset latency and failure
thresholds and the 60-second active measurement duration are unchanged.

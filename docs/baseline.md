# Baseline Information

> **Important**: Fill in every VERIFY item by running the commands below
> against the pinned commit in your local clone.

## Environment

| Component | Version |
|-----------|---------|
| OS | _(run `uname -a` or `winver`)_ |
| Python | _(run `python --version`)_ |
| Node.js | _(run `node --version`)_ |
| Docker | _(run `docker --version`)_ |
| InvenTree commit SHA | _(run `git rev-parse HEAD`)_ |
| InvenTree licence | MIT (confirm in `LICENSE` file) |
| Django | _(run `python -c "import django; print(django.__version__)"`)_ |
| coverage.py | _(run `coverage --version`)_ |
| pytest | _(run `pytest --version`)_ |
| Cosmic Ray | _(run `cosmic-ray --version`)_ |
| Playwright | _(run `npx playwright --version`)_ |
| SonarQube (local) | Community Build _(record exact version from UI)_ |
| sonar-scanner-cli | _(record image tag used in docker run)_ |
| GitHub Actions runner image | `ubuntu-latest` → _(record exact runner version from job logs)_ |

## Commit Pinning

```bash
git clone https://github.com/Shayan-Tariq185/SQE-InvenTree.git
cd SQE-InvenTree
# Record the agreed commit SHA:
git rev-parse HEAD > docs/BASELINE_COMMIT.txt
cat docs/BASELINE_COMMIT.txt
```

Agreed commit SHA: **`<fill in after cloning>`**

All three members (M1, M2, M3) must use this exact SHA.

## Verification Commands

Run these after setup to confirm the baseline works:

```bash
# 1. Activate environment
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate

# 2. Install
pip install invoke
invoke dev.setup-dev         # VERIFY task name in tasks.py

# 3. Run one upstream test to confirm toolchain
cd src/backend/InvenTree
python manage.py test order.tests.test_sales_order --noinput   # VERIFY path

# 4. Run M1 unit tests
python manage.py test tests.team.m1.unit --noinput

# 5. Coverage
coverage erase
coverage run manage.py test tests.team.m1.unit --noinput
coverage report -m
```

## BASELINE_COMMIT.txt

Create this file by running:

```bash
git rev-parse HEAD > docs/BASELINE_COMMIT.txt
```

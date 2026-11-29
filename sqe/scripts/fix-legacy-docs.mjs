import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
function update(file,change){const target=path.join(root,file);const before=fs.readFileSync(target,'utf8').replaceAll('\r\n','\n');const after=change(before);if(after===before)throw Error(`No expected edit: ${file}`);fs.writeFileSync(target,after);console.log(file);}
update('tools/mutation/analyse_survivors.py',text=>text
 .replace('capture_output=True, text=True\n','capture_output=True, text=True, check=False\n')
 .replace('def load_custom(custom_path: str) -> list[dict]:\n','def load_custom(custom_path: str) -> list[dict]:\n    """Read available legacy custom result rows."""\n')
 .replace('def compute_score(results: list[dict]) -> tuple[int, int, float]:\n','def compute_score(results: list[dict]) -> tuple[int, int, float]:\n    """Calculate a legacy score from explicitly supplied classifications."""\n')
 .replace(/def classify\(mutant: dict\) -> str:\n[\s\S]*?(?=\n\ndef main\()/,
  'def classify(mutant: dict) -> str:\n    """Require inspection rather than inferring equivalence from log text."""\n    return "manual_review_required"\n')
 .replace('def main():\n','def main():\n    """Process legacy report arguments; current gates use the SQE scripts."""\n')
 .replace(/if __name__ == '__main__':[\s\S]*$/,
  'if __name__ == "__main__":\n    raise SystemExit("Legacy draft CLI is not an accepted gate. Use sqe/scripts/review-member1-mutation.mjs and separate Cosmic Ray reports.")\n'));
update('tools/mutation/custom_ops.py',text=>text.replaceAll('\u2013','-')
 .replace(/(    def __init__\([^\n]*\):\n)(?!        """)/g,'$1        """Choose the legacy candidate site and mode."""\n')
 .replace(/(    def visit_(?:Compare|BoolOp|Assign)\([^\n]*:\n)(?!        """)/g,'$1        """Mutate the selected legacy candidate."""\n')
 .replace(/(    def site_count\(self\) -> int:\n)(?!        """)/g,'$1        """Return the number of visited candidate sites."""\n')
 .replace('"""Apply mutation at site `index`.\n','"""Apply mutation at site `index`.\n\n')
 .replace('"""Run all custom operators over all sites.\n','"""Run all custom operators over all sites.\n\n')
 .replace('timeout=90,\n','timeout=90,\n                        check=False,\n')
 .replace(/if __name__ == '__main__':[\s\S]*$/,
  'if __name__ == "__main__":\n    raise SystemExit("Legacy source-overwriting draft CLI is disabled. Use sqe/scripts/run-member1-mutation.mjs or sqe/scripts/run-cosmic-member1.mjs.")\n'));
update('sqe/scripts/scenario.py',text=>text.replace(/        result = dict\(\n[\s\S]*?\n        \)/,
 `        result = {
            'name': name, 'customer': customer.pk, 'part': part.pk,
            'location': location.pk, 'stock': stock.pk, 'order': order.pk,
            'line': line.pk, 'shipment': shipment.pk, 'required': args.required,
            'initial_stock': args.stock,
        }`));

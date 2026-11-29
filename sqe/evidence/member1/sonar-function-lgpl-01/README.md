# Actual SonarPython / hand-CFG comparison

The original SonarPython plugin binary (GNU LGPL 3), version 4.20.0.16410, was
executed on the exact `SalesOrderShipment.check_can_complete()` source slice.
`PythonParser` and `PythonTreeMaker` build the official analyzer's tree, then the
official `ComplexityVisitor.complexity(FunctionDef)` computes the result. This is
not a student reimplementation or a manual AST counter presented as Sonar output.

Result: **6**, agreeing with the reviewed hand graph: 19 - 15 + 2(1) = **6**.
Calibration results: straight-line function 1; one if with AND 3; catch-only function
1. This release does not add an extra decision for the catch after the explicit
raise paths; this is consistent with the chosen graph convention.

`measurement.stdout.txt`, `.stderr.txt` and `.metadata.json` preserve actual command,
exit status and output. `extraction.json` binds the original source slice and
dedented parser input by SHA-256. `MeasureFunction.java` is the small calling
harness; `analyzer-manifest.txt` is the original vendor manifest. Binary hashes are
recorded in `tool-hashes.json`. No application function was edited for measurement.

This is a local execution of the official SonarQube Python analyzer component,
version-pinned separately from the Cloud scan. It is not claimed to be a function
metric displayed by the Cloud dashboard, or proof of the Cloud engine's exact
version. Whole-project and PR Cloud metrics remain separately recorded.

## Reproduce from repository root (PowerShell)

```powershell
$sonarToolPath = Join-Path (Get-Location) 'sqe/.runtime/sonar-function-tool'
New-Item -ItemType Directory -Path $sonarToolPath -Force | Out-Null
Invoke-WebRequest 'https://repo.maven.apache.org/maven2/org/sonarsource/python/sonar-python-plugin/4.20.0.16410/sonar-python-plugin-4.20.0.16410.jar' -OutFile (Join-Path $sonarToolPath 'sonar-python-plugin-4.20.0.16410.jar')
Invoke-WebRequest 'https://repo.maven.apache.org/maven2/org/eclipse/jdt/ecj/3.38.0/ecj-3.38.0.jar' -OutFile (Join-Path $sonarToolPath 'ecj-3.38.0.jar')
Get-FileHash (Join-Path $sonarToolPath 'sonar-python-plugin-4.20.0.16410.jar'),(Join-Path $sonarToolPath 'ecj-3.38.0.jar') -Algorithm SHA256
Copy-Item sqe/evidence/member1/sonar-function-lgpl-01/MeasureFunction.java $sonarToolPath
node sqe/scripts/extract-readiness-function.mjs
docker run --rm --entrypoint java -v "${sonarToolPath}:/work" -w /work ghcr.io/zaproxy/zaproxy@sha256:30b1344efc23bcb7568c56e61a12b907c6e8072b43a49f86318c3f9b9e56f2a2 -jar /work/ecj-3.38.0.jar -17 -cp /work/sonar-python-plugin-4.20.0.16410.jar /work/MeasureFunction.java
docker run --rm --entrypoint java -v "${sonarToolPath}:/work:ro" -w /work ghcr.io/zaproxy/zaproxy@sha256:30b1344efc23bcb7568c56e61a12b907c6e8072b43a49f86318c3f9b9e56f2a2 -cp /work/sonar-python-plugin-4.20.0.16410.jar:/work MeasureFunction /work/exact-function.py
```

Verify the JAR hashes against `tool-hashes.json` before executing. The compiler is
ECJ 3.38.0; the recorded runtime is Temurin OpenJDK 17.0.20.1+1. Dependencies stay
in ignored runtime storage. The first exploratory 4.26.2 measurement is retained
separately; it declared SSALv1 and was not selected as the open-source comparison.

# VAIDH ? Agentic legal workspace

A local legal-assistant prototype for fictional matters and supplied historical judgments. It combines document retrieval, traceable citations, scoped memory, dependency-aware tool use, approval-gated simulated actions and persistent recovery. The browser frontend provides matter, assistant, evidence, research, memory, workflow and experiment views.

## Run from a GitHub clone

Windows PowerShell, Python 3.11:

```powershell
python -m venv drdoom
./drdoom/Scripts/python.exe -m pip install -r requirements.txt
./drdoom/Scripts/python.exe -m pip install -r requirements-optional.txt
Copy-Item .env.example .env
# Set GOOGLE_API_KEY in your local .env.
./drdoom/Scripts/python.exe tools/build_candidate_workspace.py --name candidate-google-grounded-v33 --variant grounded-quotes-v33 --provider google --google-model gemini-3.5-flash-lite --with-vector
./run_current.ps1
```

Open http://127.0.0.1:8769. Do not overwrite an existing configured `.env`. Local environments, credentials, runtime databases and raw experiment results are excluded from Git. The build command creates a fresh runtime without importing recorded results; compatible embedding weights may download on first use.

See [reproduction instructions](docs/REPRODUCE_CURRENT_BUILD.md) for archive setup, reset, optional Groq and offline validation. The default primary profile is Google `gemini-3.5-flash-lite`; the optional Groq profile uses `openai/gpt-oss-120b`.

## Recorded validation

| Validation | Observed result |
|---|---|
| Google v33 common benchmark | Proposed 18/18; baseline 12/18 |
| Google adaptive workflow | 16/16 events |
| Google offline / desktop-mobile checks | 217 tests / 21 UI checks |
| R02/R03 final source quotations | 14/14 exact source matches |
| Groq v37 memory repair | One focused live restart/recall case passed; 231 offline tests |

These are known-case development results, not unseen generalisation estimates. Groq v37 has not completed a full 18-trial benchmark. Its earlier v35 benchmark remains 3 passes and 1 failure from 4 completed trials, with further work quota-blocked. Original failures are retained separately; scores from different revisions/providers are not combined. Exact text matching does not prove semantic or legal correctness. The completed 34-claim user review was AI-assisted, not independent expert review.

[Final release](docs/FINAL_RELEASE.md) ? [Assignment coverage](docs/ASSIGNMENT_COVERAGE.md) ? [Experiment protocol](docs/EXPERIMENT_PROTOCOL.md) ? [Architecture](docs/ARCHITECTURE_DIAGRAMS.md) ? [Hardcoding audit](docs/evidence/case-hardcoding-audit.json)

Raw execution traces, saved results and runtime snapshots are supplied separately in the source/evidence submission archive. That archive is excluded from Git due to its size. Selected measured summaries remain in `docs/evidence/`. The original root `run_all.py` belongs to the preserved v1 experiment; the selected runtime is built from its named source overlay.

## Scope and AI assistance

This project was developed with substantial AI assistance for implementation, debugging, experiments, documentation and review suggestions. Candidate understanding, verification and contribution must be described honestly in the submission. AI-suggested user review is not an independent legal opinion.

All actions affect a local simulation. Demo actors are trusted identities rather than production authentication. Saved validation replays are visibly labelled and separate from fresh live inference. API access and quotas affect availability; actual API expenditure is unknown. This prototype is not production legal advice.

The handwritten report/diagrams, personal demo video and submission links are separate assignment deliverables. The typed report notes are AI-assisted reference material, not a handwritten submission.

# TestPilot AI

**Live demo** · [https://testpilot-ai-sage.vercel.app/](https://testpilot-ai-sage.vercel.app/)  
[Run monitor](https://testpilot-ai-sage.vercel.app/monitor/) · [Desktop setup](#quick-start) · [Workspace guide](docs/WORKSPACE.md) · [Planner benchmarks](docs/EVALUATION.md) · [Release notes](RELEASE_NOTES.md)

TestPilot AI checks browser workflows and shows what went wrong. When a check fails, you can compare the expected result with the page snapshot, inspect the retry and rerun the same test after a fix. A text classifier prioritizes checks based on your test focus. The desktop app can also use a local Qwen model.

## Try it in your browser

Open the **[live workspace](https://testpilot-ai-sage.vercel.app/)**. No installation, account or API key is required.

1. Choose **Fieldwork · Original** and click **Run tests**. Three of six checks should fail. The product image lacks alternative text, the bag count stays at zero and the page overflows on mobile.
2. Select a failed check to inspect the evidence. Switch to **Fieldwork · Fixed** and run again. All six checks should pass. Scroll to **Visual comparison** to see what changed.
3. Choose **Fieldwork · Redesigned**, leave **Self-healing** on and select **Generate tests → Run selected**. Open **Selector recovery** to see how the runner handled the renamed button. Try **Ambiguous** to see why it stops when two buttons match.
4. Open the **[run monitor](https://testpilot-ai-sage.vercel.app/monitor/)** in the same browser to review outcomes, filter by build and evaluate the offline planner.

For a form example, choose **Hill & Hollow · Tickets** and click **Run tests**. The included journey selects three day passes with lunch and checks that the total is **LKR 6,000**.

## Web demo and desktop app

| Feature | Live web demo | Desktop app in this repository |
| --- | --- | --- |
| Test targets | Five included sample builds | Included builds and trusted localhost apps you control |
| Execution | JavaScript in your browser | Playwright with Chromium, coordinated by FastAPI |
| Planning | Offline AI or default order | Offline, Hybrid or Local LLM with optional Qwen2.5 |
| Evidence | Browser-rendered snapshots and visual comparisons | Chromium screenshots, visual comparisons and replayable checks |
| Run history | Last 20 runs in this browser | Local files in the `runs/` directory |
| Exports | Interactive HTML, JSON and print to PDF | Interactive HTML, JSON and Python replay scripts |

The Vercel demo runs separately from the desktop app. It only opens the bundled samples. To test a project running on your computer, use the desktop setup below.

## Quick start

### Windows

Install Python 3.11 or later. Clone the repository or extract its ZIP archive.

```powershell
git clone https://github.com/madhusanka77/TestPilot-AI.git
cd TestPilot-AI
.\Start-TestPilot.bat
```

If you downloaded the ZIP, double-click **Start-TestPilot.bat** in the extracted folder. The first launch installs dependencies and Chromium. Keep the terminal open. If the browser does not open automatically, use the workspace URL printed in the terminal. The launcher checks ports 8765 through 8775.

**Optional local AI** — Stop TestPilot with Ctrl+C, run **Enable-Local-AI.bat** once and launch **Start-Qwen-CPU.bat**. Select **Check AI** to verify the model. If you already have the weights, follow the [upgrade notes](RELEASE_NOTES.md) to keep your model and run history.

### Linux and Docker

For Linux, follow [Development](#development). For Docker Desktop, see the [operations guide](docs/OPERATIONS.md). The container has its own localhost. Use the desktop launcher to test apps running on the host machine.

<details>
<summary>Desktop example · Four passing checks on the ticket calculator</summary>

![Hill and Hollow ticket calculator showing LKR 6,000 and four passing checks](docs/workspace.jpg)

</details>

## What the runner checks

| Build or task | What to inspect |
| --- | --- |
| Local page | Page title, heading, image alternatives, form labels, fragment links and mobile width when applicable |
| Custom journey | Exact visible text after up to six actions, including at most three clicks |
| Generated plan | Review the proposed cases and select which browser checks should run |
| Changed UI | Compare screenshots and inspect selector recovery. Ambiguous matches stop the affected action |
| Repeated runs | Filter results in Monitor, inspect failed attempts and download a snapshot |

## Test a local website

1. Start a trusted local web app. To try the included Hill & Hollow ticket calculator, keep TestPilot running and double-click **Start-Example.bat**. On Linux, run `python -m http.server 9140 --bind 127.0.0.1 --directory examples/tickets` in a second terminal.
2. In **My local website**, use **load the example journey** or enter your own localhost URL with a port. Click **Preview page** to check the title, screenshot and suggested control labels. The preview loads the page without filling fields or clicking.
3. For the calculator, tick **Allow interactions** and press **Run tests**. The example chooses three day passes with lunch. The expected total is **LKR 6,000**. The four checks cover the calculation, labels, page structure and mobile width. Export the Python script to rerun against the same site.
4. For your own page, leave interactions disabled for an initial layout and structure check. Use only disposable inputs. Journeys and screenshots are saved in the run history and exported reports.

### Example from a portfolio

On a local build of a developer portfolio, the runner expanded the project list, applied the QA filter and found the expected project. Five supporting checks covered a 390 px viewport, image alternatives, title and heading, fragment targets and form labels. All six passed. The test used the visible controls of the local page. It did not submit the contact form or call a remote chat service.

```text
Click "View All Projects" then Click "QA" then Expect "TestPilot AI"
```

The first visual review flagged two intentionally hidden labels on both desktop and mobile. The scanner now skips fully clipped, one-pixel labels and checks the skip link again when it receives keyboard focus. A browser regression test also verifies that ordinary clipped text remains detectable.

## Pick a planner

The desktop benchmark measures which check each planner ranks first across 24 hand-labelled prompts. It does not measure defect detection.

- **Offline** is the default. It selected the expected first check on 22 of 24 example prompts across both suites.
- **Hybrid** asks Qwen about close priorities, test variations or failures, with a budget of two calls per planning or execution job. It selected 21 of 24 expected checks and used Qwen on 6 of those 24 prompts. A clear focus may use zero model calls. Expand **Agent decisions** to inspect why.
- **Local LLM** requests model decisions more often. It selected 18 of 24 expected checks. Press **Check AI** to verify your setup.

See the [benchmark notes](docs/EVALUATION.md) for results by suite and reproduction steps. To run the comparison locally, open **Monitor**, select **Original 12** or **Additional 12**, enable **Compare all planners** and click **Run evaluation**.

<details>
<summary>View the run monitor and planner comparison</summary>

![Monitor showing a history of sample runs and the three planners](docs/monitor.png)

</details>

## Architecture

The desktop app uses one browser worker. The planner chooses the check order, and Playwright evaluates the assertions.

```mermaid
flowchart LR
    UI[Workspace and Monitor] --> API[FastAPI]
    API --> Plan[Offline, Hybrid or Local LLM]
    Plan --> Browser[Playwright worker]
    Browser --> Evidence[Local run files]
    API --> Bench[Planner evaluation]
    Bench --> Evidence
    Evidence --> UI
```

| Component | Responsibility |
| --- | --- |
| app.py | Single-worker coordination, local API and report exports |
| agent.py, planner.py, generation.py | Rank checks and generate bounded cases from the visible page |
| runner.py | Execute browser assertions, recover supported selectors and replay saved tests |
| vision.py, visual.py | Flag possible text rendering issues and compare desktop and mobile frames |
| evaluation.py, monitoring.py | Versioned evaluations, aggregate run statistics and Prometheus gauges |

## Development

Use Python 3.12 on Linux to match the container dependencies. Stop other TestPilot instances before testing. The integration suite needs port 8765.

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-linux.lock
python -m playwright install --with-deps chromium --only-shell
python -m unittest discover -s tests -v
python evaluation.py --min-correct 10
python evaluation.py --suite priority-v2 --min-correct 10
python app.py
```

The [delivery workflow](.github/workflows/test.yml) runs tests and two offline benchmarks, builds the Compose image and exercises the real browser. Publishing is a separate manual option. The release excludes private run history, downloaded weights and environment files. The screenshots in `docs/` show sample data from an earlier interface.

## Local data and privacy

Use trusted, disposable localhost builds and test data. Local controls require explicit interaction permission. The browser restricts requests to same-origin GET and HEAD. The service has one worker, local file storage and no user authentication. Keep it on loopback. Review exported content before sharing it.

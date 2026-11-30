# Day 15 · My first RPA robot (UiPath) – Lead Entry Robot

**Week 3 starts: RPA with UiPath.**

In weeks 1 and 2, every system I automated had an API.
Real work is full of systems that don't: old tender portals, government sites, legacy ERPs.
That's where RPA comes in. A robot uses the screen like a person does: it clicks, types and reads.

## The task

[RPA Challenge](https://rpachallenge.com): type 10 people from a spreadsheet into a web form.
The catch is that **the fields move to new positions after every submit**, so the robot can't rely on where things are on the screen.

Business version: entering leads into a CRM that has no API.

## Result

**100% – 70 of 70 fields, 10 rounds, in about 67 seconds.**

![result](images/result.png)

## The workflow

![workflow](images/workflow.png)

```
Manual Trigger
├─ Read CSV                      → dtLeads (10 rows)
└─ Use Browser (Chrome): rpachallenge.com
   ├─ Click 'Start'
   └─ For Each Row in dtLeads
      ├─ Type Into × 7           ← one per field, value from CurrentRow("Column")
      └─ Click 'Submit'
```

## How I got to 100%

| Try | Result | What was wrong |
|---|---|---|
| 1 | 14% (10/70) | Only the First Name field was in the loop. Expected for a first test |
| 2 | 66% (46/70) | All 7 fields, but the selectors used a **random `id`** the site changes every round |
| 3 | **100% (70/70)** | **Strict selectors on a stable attribute**: `ng-reflect-name`. Fuzzy selector turned off |

```xml
<webctrl tag='INPUT' ng-reflect-name='labelFirstName' />
<webctrl tag='INPUT' ng-reflect-name='labelEmail' />
```

## What I learned

- **A robot is only as good as its selectors.** Find elements by something that never changes, not by position or by a generated id.
- Anchors (a field's label) help, but a stable attribute is stronger.
- Test one field first, then copy the pattern to the rest.
- UiPath runs on a Mac too: **Studio Web** in Chrome + **UiPath Assistant for macOS** as the local robot.

## Files

| File | What |
|---|---|
| `Lead_Entry_Robot/Main.xaml` | The workflow |
| `Lead_Entry_Robot/project.json` | Project settings and dependencies |
| `Lead_Entry_Robot_Solution.uis` | Full Studio Web solution: import it from **Studio Web → Import** |

## Run it yourself

1. Download the Excel file from rpachallenge.com and save it as `challenge.csv`.
2. Import `Lead_Entry_Robot_Solution.uis` into Studio Web.
3. In **Read CSV**, change the file path to your `challenge.csv`.
4. Choose **Local** (UiPath Assistant), open rpachallenge.com in Chrome and click **Debug**.

## Next

- Read the result message with **Get Text** and log it.
- Faster typing with **Simulate** input mode.
- Retry and error handling with **Try Catch**.

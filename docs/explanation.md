# What a game can show about a patch

A cancellation looks routine until the truck reaches the depot empty. The driver took the right road and the server recognized the request. Why did the order disappear?

## Where the IDs go

The [simulation](../case.ts) separates the inputs to a request into two objects. The caller supplies the parcel IDs in `config.data`. The HTTP shortcut supplies the method and URL in `options`. A merge rule decides what gets sent.

| Step | After the refactor | With forwarding |
| --- | --- | --- |
| Compose | Caller selects 41 and 42 | Caller selects 41 and 42 |
| Merge | Options contain the method and URL | Options also contain the caller’s data |
| Send | The body is empty | The body carries 41 and 42 |
| Receive | The depot gets no IDs | The depot receives both IDs |
| Result | 41, 42 and 43 stay queued | 43 stays queued |

The new helper reads the data field from the second object. The first difference occurs at **Merge**, one step before the missing body appears on the wire. Retrying preserves both inputs and the merge rule, so it produces the same empty body.

The original shortcut is a useful comparison in **Timelines**. Its merge kept the caller’s data. The repair reaches the same result for the modeled inputs by forwarding the data explicitly. The [Axios report and patch](reference.md#the-axios-case) document the real regression. The parcel service, queue and timings are fictional.

## Why the second order matters

A stamp that repeats 43 and 41 can pass a test that asks to cancel exactly those parcels. On a fresh queue, an order for 41 and 42 exposes the mistake. The stamp stops 43 and sends 42 on its way.

**Night Shift** makes the player pick the first pair, then supplies a different pair. This separates two questions. Did the repair pass the first example? Does it preserve the caller’s choice when the input changes? The stamp is a teaching device invented for the game.

## What the arcade abstracts

Each puzzle makes one rule visible. Look for the object that has to stay protected and the choice that enforces the rule.

| Game | What the player can observe | Defensive principle |
| --- | --- | --- |
| Bot Factory | The same word appears on visitor art and crew orders. A crew card can contain a guest insert. | Keep untrusted content separate from trusted instructions, including nested content. |
| Backstage | An extra entrance gives guests another route to the sound desk. | Check identity on every route to a privileged operation. |
| Switchyard | A late crossover changes the train’s destination. | Check where a link ultimately leads before allowing it inside a folder. |
| Flood Control | A safe first pulse can still leave too little capacity for the next one. | Enforce configured limits in both directions. |
| Orbit Lock | An authorized mission can carry the rover beyond its work area. | Limit the resources a workflow can reach while it runs. |

These are hand-authored models. They use fictional input, and the games do not run the affected services or reproduce exploits. The [case index](reference.md#arcade-cases) pairs each model with an advisory and an upstream change.

[Back to Aftermerge](../README.md)

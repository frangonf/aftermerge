# Find the missing parcel IDs

A dispatcher wants to cancel parcels 41 and 42. Parcel 43 should stay in the queue. You will follow the cancellation, find where the IDs disappear and check a repair against the queue.

[Install and start Aftermerge](../README.md#install), then open [The missing payload](http://127.0.0.1:5179/) in **Simulation**. If you already finished the case, select **Restart** and confirm.

## Follow the request

1. At **Request created**, find 41 and 42 in the client request. These are the two IDs you need to track.
2. Select **Next step** in the event panel. At **Settings combined**, select the **HTTP library** building. Look at **Method options**. You can see the method and URL. Can you find the list of IDs?
3. Select **Back to trace**, then **Next step**. The outgoing request still says `DELETE /parcels`. The body, where the list should be, is empty.

![The depot at the Send step. The outgoing request panel shows an empty body.](images/payload-missing.png)

## Repair the request

1. From **Payload missing**, select **Next step**. The server reports **No IDs received**. Without a list, it leaves the queue alone.
2. Select **Decide how to fix it**, then **Retry the same request**. The IDs disappear again. Both attempts used the same merge rule.
3. Select **Forward data in the options**. Watch the replay. This time the body carries both IDs. Wait for **Parcels removed**.
4. Check the queue. Parcels 41 and 42 are crossed out. Only 43 remains. This checks both halves of the order, including the parcel that should stay.

Select **Reveal the real incident** to see the Axios report and repair. Then try [a different order in Night Shift](how-to.md#test-a-repair-with-a-different-order) or read [why retrying gave the same result](explanation.md#where-the-ids-go).

[Back to Aftermerge](../README.md)

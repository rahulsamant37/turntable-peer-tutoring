# Turntable

An offline desk for a peer tutoring drop-in session. A coordinator can assign tutors, explain a wait and see which extra skills would help. The sample is fictional. It demonstrates one possible improvement, not a measured effect at a school.

![The office hours example fills five seats and explains why two students are still waiting.](office-hours.png)

## Try it in a minute

1. Open **index.html** in a current desktop or mobile browser. The full app runs in this file. There is no build, server, account or package installation.
2. Pick **First fit**. Four of seven students get seats. Click **Waiting** beside Omar. Tara took Calculus, but Noor can also cover it.
3. Select **Optimized**. Neha moves to Noor, leaving Tara free for Omar. Dev moves to Jay, freeing Kai for Ira. Ravi arrived after Ira and now waits. Five students get seats.
4. Click **Waiting** beside Ravi. Three students have only two suitable tutors between them. Jia has a different problem. Nobody on duty covers Networks.
5. Use **Add tutor** to add Ari with the topic Networks. Six of seven students now have places.
6. Use **Export CSV** to keep the current assignments and waitlist. After the sessions actually end, choose **Finish round**. Only Ravi remains, so he is first for a place in round two. **Undo** restores the prior roster.

## Run a real session

Choose **New session**. Use aliases. Add tutors with comma-separated topics and students with a single topic, in arrival order. Use the same spelling across the roster. Case and repeated spaces are ignored. Use the three dots to edit or remove an entry. Assignments recalculate as the roster changes, so make any changes before sending people to tutors. The app has no in-progress booking lock. A round uses the selected mode and assumes that each match was served.

One tutor can serve one student per round. The tool treats tutors who cover the same topic as interchangeable. It does not model times, proficiency, group sessions or preferences. The limit is 150 entries per list. Undo retains up to 30 roster changes in memory. Closing or refreshing the tab clears changes and restores the example. No records are sent over the network. Treat downloaded CSVs as private. They are intended as a record and cannot be imported into the app.

## How it decides

The eligibility graph connects each student to all tutors who cover their topic. First fit takes the first eligible unused tutor. The optimized solver processes the same queue and searches for an augmenting path. If a tutor is busy, it looks for another place for their assigned student. Only a chain that reaches a free tutor changes the assignments. No student already placed by this pass loses a seat. Each prefix therefore serves the maximum possible number, with arrival order breaking ties about who gets served. Tutor order can affect which tutor each person receives. The views can serve different people.

For a waiting student, the explanation follows every eligible tutor and each current occupant. A free tutor in this group reveals a possible chain of swaps. If every tutor is busy, the group contains one more student than available tutors. The list shows the people and tutors involved, so the coordinator can check the shortage.

## Verification

Use Node.js 18 or later in this folder and run `node test.mjs`. No dependencies are needed. The test extracts the solver directly from the page and compares every one of the 4,096 possible four-student, three-tutor eligibility graphs with an independent exhaustive search. It checks capacity, eligibility, queue priority and the shortage group for every waiting student, plus empty rosters. The walkthrough above doubles as a manual browser check.

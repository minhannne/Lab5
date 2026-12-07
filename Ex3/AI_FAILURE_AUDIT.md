Project — Lab 5 — Exercise 3 (Ex3), sections 2.1 and 2.2
Failure 1 — The initial Firebase version pulled in vulnerable dependencies
Detection
The initial installation succeeded with firebase@10.14.1, but npm audit reported 11 findings, including five rated high. Updating Firebase reduced the report to four high-severity findings. Updating @grpc/grpc-js without an override left those four findings in place.
Cause
The initial guidance pinned Firebase to major version 10 even though the assignment allowed version 10 or later. That version pulled in affected versions of undici and @grpc/grpc-js. The automatic --force proposal would have installed firebase@9.14.0, below the assignment minimum.
Fix
Upgraded to firebase@13.4.0 and set an npm override for @grpc/grpc-js@1.13.6, the patched version in the 1.13 line for both reported gRPC advisories.
Verification
The user reported found 0 vulnerabilities after reinstalling and rerunning the client audit. The client lockfile lists Firebase 13.4.0 and gRPC 1.13.6.
Lesson
Check dependency versions against the assignment and inspect the changes proposed by npm before applying a forced fix.
Failure 2 — The slide's Pusher listener could retain an outdated callback
Detection
A review of the section 2.1 snippet showed that it binds onMessage directly inside an effect that only depends on roomId. The issue was identified by reading the snippet.
Cause
When React renders with a new callback in the same room, the existing subscription still holds the callback from the render that created it.
Fix
Updated useRealtimeRoom.js to store the latest callback in a ref. The connection effect depends only on [roomId]. Its cleanup unbinds chat-message, unsubscribes from the room and disconnects the Pusher client.
Verification
The user confirmed that a test event from Pusher appeared in general without a reload. After signing out, the Pusher Debug Console showed Disconnection and Vacated. Code review confirmed that the listener reads the callback through the ref.
Lesson
Tie the subscription lifetime to the room and keep the event handler current across React renders.
Failure 3 — Client-supplied sender identity would be untrusted
Detection
During API design, review identified a trust-boundary issue. Accepting senderUid or role from the request body would let the caller choose those values. This was identified before wiring the routes into the running API.
Cause
The browser controls the request body. Firebase ID token verification establishes the sender's identity, and the server is responsible for assigning the message role.
Fix
Added requireAuth.js to verify the bearer token before the message routes run. In routes/messages.js, the route reads the sender UID and name from verified claims and passes validated message text to Mongoose. The schema supplies user as the default role.
Verification
The user confirmed that a request without a token returned 401 Unauthorized and that the signed-in frontend received 200 when requesting chat history. Code review confirmed that the POST route reads text from the body and obtains the sender identity from req.user.
Lesson
Derive identity from verified claims and assign roles on the server.
Other validation
- The user confirmed Google sign-in through Firebase Modular Auth.
- The local MongoDB instance reported Standalone. The backend then started successfully against a MongoDB Atlas Free cluster that supports Change Streams.
- Code review confirmed timestamps: true, an insert-only Message.watch() pipeline and a MongoDB _id in the Pusher payload and React list keys.
- The user sent a message from one tab, saw it arrive in a second tab without refreshing and confirmed it remained visible after reloading the second tab.
Evidence limits
Verification covered the local development setup and one room, general. Callback replacement and sender-field handling were reviewed in code. The reported tests did not exercise a room switch, a forged sender payload, connection recovery or a production deployment.
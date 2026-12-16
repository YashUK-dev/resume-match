# Complete Interview Q&A Guide: Resume Match

This guide contains every possible question an interviewer might ask you about your `resume-match` project, progressing from easy fundamentals to brutal FAANG-level system design and defense questions.

---

## LEVEL 1: Easy / Fundamentals

**Q1: Can you walk me through the overall architecture of your project?**
**Ideal Answer:** My project follows a standard Client-Server architecture. The frontend is a Single Page Application built with React and Vite. It communicates via RESTful APIs to a Node.js/Express backend. The backend handles business logic, interfaces with the Google Gemini API for AI processing, and persists user data and AI reports in a MongoDB database using Mongoose.

**Q2: Why did you choose the MERN stack?**
**Ideal Answer:** I chose the MERN stack because it provides a unified language environment (JavaScript/Node.js) across both the client and server. This increases development velocity and allows easy sharing of JSON data structures from the MongoDB database all the way to the React frontend without needing data transformation layers.

**Q3: How are you managing state in your React application?**
**Ideal Answer:** I am using React's Context API along with the `useContext` hook. I split my state into two logical domains: `AuthProvider` for user session data and `InterviewProvider` for the AI report generation state. 

---

## LEVEL 2: Medium / Implementation Details

**Q4: Why did you use Context API instead of Redux?**
**Ideal Answer:** Redux is great for massive applications with complex, frequently updating state and multiple independent teams. However, for this project, the state is relatively simple (Auth status, and the current fetched interview report). Context API provides the necessary prop-drilling solution without the heavy boilerplate and bundle-size overhead of Redux.

**Q5: How does your authentication flow work?**
**Ideal Answer:** I implemented stateless authentication using JSON Web Tokens (JWT). When a user logs in, the backend verifies the `bcrypt` hashed password and signs a JWT containing the user's ID. This token is sent back and stored in a browser cookie. For protected routes, the frontend includes this cookie in API requests (`credentials: true`), and an Express middleware verifies the token signature before allowing access to the controller.

**Q6: I noticed you have a Logout function. Since JWTs are stateless, how do you actually log a user out before the token expires?**
**Ideal Answer:** I implemented a token blacklisting mechanism. When a user logs out, the backend takes their current JWT and saves it into a `BlackListToken` MongoDB collection. My authentication middleware checks every incoming token against this blacklist. If it exists, access is denied, effectively invalidating the token immediately.

**Q7: How are you handling file uploads for the resume?**
**Ideal Answer:** I use the `multer` middleware on the Express backend. Instead of saving the PDF to disk, I configured multer to store the file in memory as a `Buffer`. I then pass this buffer to the `pdf-parse` library, which extracts the raw text. This text is then injected into the prompt for the Gemini AI.

---

## LEVEL 3: Hard / Architecture & Project Defense

**Q8: Let's talk about MongoDB. Your `InterviewReport` schema contains arrays of objects for technical questions, skill gaps, and prep plans. Why did you embed these instead of referencing them in separate collections?**
**Ideal Answer:** I chose **embedding** because this data is inherently bound to a specific interview report. The technical questions and prep plan are only ever queried *together* with the report. By embedding them, I optimize for read performance—MongoDB can fetch the entire report in a single disk read ($O(1)$). If I referenced them, I would have to perform `$lookup` (Joins) across multiple collections, which degrades performance in MongoDB.

**Q9: Follow-up: What is the maximum document size limit in MongoDB, and what happens if the AI generates a massive report?**
**Ideal Answer:** The BSON document size limit in MongoDB is 16MB. While an AI text report is highly unlikely to exceed 16MB (that would be thousands of pages of text), if a document did exceed it, MongoDB would throw an error and the save would fail. If I anticipated reports growing that large, I would shift to the Outlier Pattern or reference the heavy arrays in a separate collection.

**Q10: Your backend parses PDFs and makes network calls to Gemini. How does Node.js, being single-threaded, handle multiple users uploading resumes at the same time without freezing?**
**Ideal Answer:** Node.js uses an Event Loop architecture. Network calls to the database and Gemini API are asynchronous I/O operations, meaning Node delegates them to the OS and continues handling other HTTP requests. However, parsing a PDF using `pdf-parse` is a CPU-bound task. If multiple users upload heavy PDFs simultaneously, the CPU-bound parsing *will* block the Event Loop. 

**Q11: Follow-up: How would you fix that Event Loop blocking issue for CPU-heavy tasks?**
**Ideal Answer:** To prevent blocking the main thread, I would offload the PDF parsing task to Node.js `Worker Threads`, or better yet, move the entire report generation process to an asynchronous background queue using Redis and a message broker like BullMQ or RabbitMQ.

**Q12: I'm looking at your JWT implementation. You use `res.cookie("token", token)`. What is the security vulnerability here?**
**Ideal Answer:** The vulnerability is Cross-Site Scripting (XSS). Because I did not set the `HttpOnly` flag on the cookie, malicious JavaScript injected into the frontend (XSS) could read `document.cookie` and steal the user's JWT. To fix this, I should configure the cookie with `{ httpOnly: true, secure: true, sameSite: 'strict' }`.

**Q13: How do you force Gemini to return the exact JSON structure your database requires?**
**Ideal Answer:** I used the Structured Output capabilities of the `@google/genai` SDK. I defined a strict JSON Schema using Zod (or raw JSON schema objects) and passed it to the `responseSchema` configuration in the API call. This forces the LLM to output valid JSON that maps perfectly 1-to-1 with my Mongoose schema, preventing parsing errors.

---

## LEVEL 4: Senior / Scalability

**Q14: If this application scales to 10 million users, your backend will crash. Walk me through exactly how you would redesign the architecture to handle scale.**
**Ideal Answer:** 
1. **Horizontal Scaling:** I would containerize the Node application using Docker and deploy it to a Kubernetes cluster. I would place an Application Load Balancer (ALB) in front to distribute traffic across multiple Node instances.
2. **Database:** I would upgrade MongoDB Atlas to use Sharding to distribute the data horizontally across multiple clusters based on `user_id`.
3. **Asynchronous Architecture:** The AI generation takes time. I would completely remove it from the main HTTP request-response cycle. When a user uploads a resume, the API immediately returns `202 Accepted` and pushes a job to a Kafka or RabbitMQ queue. A separate pool of worker microservices would pull jobs, call Gemini, and update the database.
4. **Caching:** I would introduce Redis to cache user profiles and recently generated reports to reduce load on MongoDB.

**Q15: What happens if the Gemini API goes down, or rate limits you?**
**Ideal Answer:** Currently, the server would likely throw an unhandled 500 error, creating a bad user experience. In a production environment, I would implement **Exponential Backoff and Retry logic** for the API call. If the API completely fails, I would implement a Circuit Breaker pattern to fail fast and return a graceful error message to the frontend, like "AI processing is currently delayed, we will email you when your report is ready."

**Q16: A malicious user uploads a 5GB file disguised as a PDF. What happens to your server?**
**Ideal Answer:** Because I am storing the file in memory (`req.file.buffer`) using Multer without a `limits` configuration, a massive file upload would consume all the RAM on the server, causing a Node.js `OutOfMemory` crash (Denial of Service). To fix this, I must enforce a strict `limits: { fileSize: 3 * 1024 * 1024 }` (3MB limit) in the Multer middleware.

---

## LEVEL 5: Behavioral / HR Questions (Project Based)

**Q17: What was the biggest technical challenge you faced while building this project?**
*How to answer:* Talk about integrating the AI. Mention the struggle of getting an LLM to output consistent, predictable data that doesn't break `JSON.parse()`. Explain how you discovered and implemented `responseSchema` to guarantee structured JSON output.

**Q18: If you had 2 more weeks to work on this, what would you add or change?**
*How to answer:* Focus on production-readiness. 
1. "I would move the AI processing to a background job queue (BullMQ/Redis) so the user doesn't have to stare at a loading spinner for 15 seconds."
2. "I would secure the application by adding `HttpOnly` to my cookies, and adding `helmet` and `express-rate-limit` middlewares to prevent brute force attacks."
3. "I would implement Server-Side Pagination for the interview reports history."

**Q19: Tell me about a time something didn't work as expected. How did you debug it?**
*How to answer:* Talk about CORS errors or JWT cookie issues. "Initially, my cookies weren't being saved in the browser. I opened the Chrome DevTools Network tab, analyzed the headers, and realized I was missing `credentials: true` in my Axios requests and my CORS configuration on the backend." 

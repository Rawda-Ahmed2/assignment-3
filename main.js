// Q1
// const fs = require("fs");
// const path = require("path")
// const filePath = path.resolve("./big.txt")
// const readStream = fs.createReadStream(filePath, { encoding: "utf-8" });
// readStream.on("data", (chunk) => {
//     console.log("=================");
//     console.log(chunk);
//     console.log("=================");
// });

// Q2
// const fs = require("fs");
// const src = "./source.txt";
// const dest = "./dest.txt";
// const readStream = fs.createReadStream(src);
// const writeStream = fs.createWriteStream(dest);
// readStream.pipe(writeStream);

// Q3
// const fs = require("fs");
// const zlib = require("zlib");
// const path = require("path");
// const { pipeline } = require("stream");
// const src = path.resolve("./data.txt");     
// const dest = path.resolve("./data.txt.gz");
// pipeline(
//     fs.createReadStream(src),
//     zlib.createGzip(),      
//     fs.createWriteStream(dest), 
// );

// ===========================================================
// part 2
const http = require("http");
const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "users.json");

function readUsers() {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeUsers(data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

const server = http.createServer((req, res) => {
  const url = req.url;
  const method = req.method;

  // =========================
  // 1) POST /user   (Add User)
  // =========================
  if (url === "/user" && method === "POST") {
    let body = "";

    req.on("data", chunk => {
      body += chunk;
    });

    req.on("end", () => {
      const newUser = JSON.parse(body);
      const users = readUsers();

      const exists = users.some(u => u.email === newUser.email);
      if (exists) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ message: "Email already exists" }));
      }

      newUser.id = Date.now();
      users.push(newUser);
      writeUsers(users);

      res.writeHead(201, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "User added", user: newUser }));
    });
  }

  // =========================
  // 2) PATCH /user/:id   (Update User)
  // =========================
  else if (url.startsWith("/user/") && method === "PATCH") {
    const id = url.split("/")[2];
    let body = "";

    req.on("data", chunk => {
      body += chunk;
    });

    req.on("end", () => {
      const updates = JSON.parse(body);
      const users = readUsers();
      const user = users.find(u => u.id == id);

      if (!user) {
        res.writeHead(404, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ message: "User not found" }));
      }

      Object.assign(user, updates);
      writeUsers(users);

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "User updated", user }));
    });
  }

  // =========================
  // 3) DELETE /user/:id
  // =========================
  else if (url.startsWith("/user/") && method === "DELETE") {
    const id = url.split("/")[2];
    let users = readUsers();

    const newUsers = users.filter(u => u.id != id);

    if (newUsers.length === users.length) {
      res.writeHead(404, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ message: "User not found" }));
    }

    writeUsers(newUsers);
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "User deleted" }));
  }

  // =========================
  // 4) GET /user  (Get All Users)
  // =========================
  else if (url === "/user" && method === "GET") {
    const users = readUsers();
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(users));
  }

  // =========================
  // 5) GET /user/:id
  // =========================
  else if (url.startsWith("/user/") && method === "GET") {
    const id = url.split("/")[2];
    const users = readUsers();
    const user = users.find(u => u.id == id);

    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(user || {}));
  }

  // fallback
  else {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: "Route not found" }));
  }
});

server.listen(5000, () => console.log("Server running on port 3000"));

// =================================================================
// part 3
// Q1
// The Node.js Event Loop is a mechanism that allows Node.js to perform non-blocking, asynchronous operations.
// It continuously checks the call stack and the callback queues and decides when functions should be executed,
//  enabling Node.js to handle many tasks efficiently using a single thread.

// Q2
// Libuv is a C-based library that Node.js uses internally. It provides:
// The Event Loop
// A Thread Pool
// Asynchronous I/O handling
// File system operations
// Timers and networking
// Libuv is responsible for managing all low-level asynchronous operations inside Node.js.

// Q3
// Node.js handles asynchronous operations through the following steps:
// The JavaScript code makes an asynchronous request.
// The request is passed to Libuv.
// If the OS can perform the task asynchronously, the OS handles it directly.
// Otherwise, Libuv assigns it to its Thread Pool.
// Once the operation finishes, the callback is pushed to the appropriate queue.
// The Event Loop picks the callback when the call stack is free and executes it.

// Q4
// Call Stack
// Executes synchronous JavaScript code.
// Only one function runs at a time.
// Event Queue (Callback Queue)
// Stores callbacks waiting to run after asynchronous tasks finish.
// The Event Loop checks this queue.
// Event Loop
// The scheduler between the Call Stack and the Event Queue.
// Moves callbacks from the queue to the stack when the stack is empty.

// Q5
// The Node.js Thread Pool is a set of background threads managed by Libuv.
// It is used for operations that cannot be handled directly by the operating system, such as:
// File system operations (fs)
// DNS operations
// Crypto functions
// The default size is 4 threads, and you can change it like this:
// UV_THREADPOOL_SIZE=8

// Q6
// Blocking Code
// Stops the execution of other operations.
// Example: fs.readFileSync()
// The call stack must wait until the operation completes.
// Non-Blocking Code
// Does not stop the execution.
// The operation is sent to Libuv/OS to run in the background.
// The Event Loop executes the callback later when ready.

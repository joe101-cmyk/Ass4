// Ass 3 part 3
// Q1 Event loop : It's what makes Node.js run asynchronously.
// Q2:Libuv:The Node.js library enables it so that heavy tasks can run without interruption.
// Q3:Asynchronous:عن كلام كثير 
// [Libuv, os,Thread pool ]
// Q4:Thread Pool :4 threads libuv uses for heavy work
// Q5:Blocking Code:Code to stop the program
// َNon Blocking: The code and the program work normally.
//-----------------------------------------------------------
// const express = require("express")
// const app = express();
// const port = 3000;
// app.use(express.json());
// app.get("/",(req,res)=>{
//     console.log(req.body);
//     res.send(new Buffer("Hello world"))
// })
// app.listen(port,()=>{
//     console.log("Serrver Running local host");
    
// })
//----------------------------------------
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());

const filePath = path.join(__dirname, "users.json");

function readUsers() {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify([]));
  }
  const data = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(data || "[]");
}

function writeUsers(users) {
  fs.writeFileSync(filePath, JSON.stringify(users, null, 2));
}

app.get("/", (req, res) => {
  res.send("Server is running");
});

app.post("/user", (req, res) => {
  const { name, age, email } = req.body;
  const users = readUsers();

  const emailExists = users.find(u => u.email === email);
  if (emailExists) {
    return res.json({ message: "Email already exists." });
  }

  const newUser = {
    id: users.length ? users[users.length - 1].id + 1 : 1,
    name,
    age,
    email
  };

  users.push(newUser);
  writeUsers(users);

  res.status(201).json({ message: "User added successfully.", user: newUser });
});

app.patch("/user/:id", (req, res) => {
  const { id } = req.params;
  const { name, age, email } = req.body;

  const users = readUsers();
  const user = users.find(u => u.id == id);

  if (!user) {
    return res.json({ message: "User ID not found." });
  }

  if (name) user.name = name;
  if (age) user.age = age;
  if (email) user.email = email;

  writeUsers(users);
  res.json({ message: "User updated successfully.", user });
});

app.delete("/user/:id", (req, res) => {
  const { id } = req.params;
  const users = readUsers();

  const index = users.findIndex(u => u.id == id);
  if (index === -1) {
    return res.json({ message: "User ID not found." });
  }

  const deletedUser = users.splice(index, 1)[0];
  writeUsers(users);

  res.json({ message: "User deleted successfully.", user: deletedUser });
});

app.get("/user/getByName", (req, res) => {
  const { name } = req.query;
  const users = readUsers();

  const user = users.find(u => u.name === name);
  if (!user) {
    return res.json({ message: "User name not found." });
  }

  res.json(user);
});

app.get("/user/filter", (req, res) => {
  const { minAge } = req.query;
  const users = readUsers();

  const result = users.filter(u => u.age >= Number(minAge));
  if (result.length === 0) {
    return res.json({ message: "no user found" });
  }

  res.json(result);
});

app.get("/user/:id", (req, res) => {
  const { id } = req.params;
  const users = readUsers();

  const user = users.find(u => u.id == id);
  if (!user) {
    return res.json({ message: "User ID not found." });
  }

  res.json(user);
});

app.get("/user", (req, res) => {
  res.json(readUsers());
});

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});

